import { useRef, useState } from 'react'
import { createPreviewSeats, getCartAmounts } from '@/features/order/hooks/useCartPreview'
import type { CartPreview, CartSeatView } from '@/features/order/hooks/useCartPreview'
import { demoPreviewEnabled } from '@/features/user/hooks/useAccountPreview'

import {
  initialWalletTransactions,
  isValidWalletTopUp,
  PREVIEW_TOP_UP_LIMIT,
  PREVIEW_WALLET_LIMIT,
  recordWalletTransactions,
  walletTopUpMethods,
} from '../data/walletPreview'
import type { WalletTopUpMethod, WalletTransaction } from '../data/walletPreview'

export { PREVIEW_TOP_UP_LIMIT } from '../data/walletPreview'

type CheckoutSeat = Pick<CartSeatView, 'id' | 'performanceId' | 'sessionId' | 'title' | 'performanceInfo' | 'startsAt' | 'seatNumber' | 'grade' | 'price' | 'expiresAt'>

export type CheckoutOrder = {
  orderNumber: string
  seats: CheckoutSeat[]
  expiresAt: number
  ticketAmount: number
  bookingFee: number
  orderAmount: number
}

type PaymentReceipt = {
  orderNumber: string
  orderAmount: number
  tickets: (CheckoutSeat & { ticketNumber: string })[]
}

export type PaymentFailure = {
  order: CheckoutOrder
  reason: 'seat-confirmation' | 'seats-unavailable' | 'insufficient-balance'
  refundedAmount: number
}

type PaymentResult = 'completed' | 'failed' | 'unavailable'

type PreviewPaymentState = {
  walletTransactions: WalletTransaction[]
  orderSequence: number
  order: CheckoutOrder | null
  receipts: PaymentReceipt[]
  failure: PaymentFailure | null
}

const initialPayment: PreviewPaymentState = {
  walletTransactions: initialWalletTransactions,
  orderSequence: 42,
  order: null,
  receipts: [],
  failure: null,
}

function createCheckoutOrder(orderNumber: string, selectedSeats: readonly CheckoutSeat[]): CheckoutOrder {
  const seats = selectedSeats.map(({ id, performanceId, sessionId, title, performanceInfo, startsAt, seatNumber, grade, price, expiresAt }) => ({
    id, performanceId, sessionId, title, performanceInfo, startsAt, seatNumber, grade, price, expiresAt,
  }))

  return {
    orderNumber,
    seats,
    expiresAt: Math.min(...seats.map((seat) => seat.expiresAt)),
    ...getCartAmounts(seats),
  }
}

function createPaymentReceipt(order: CheckoutOrder): PaymentReceipt {
  return {
    orderNumber: order.orderNumber,
    orderAmount: order.orderAmount,
    tickets: order.seats.map((seat, index) => ({
      ...seat,
      ticketNumber: `TK-${order.orderNumber.slice(-4)}-${String(index + 1).padStart(4, '0')}`,
    })),
  }
}

export function getPaymentResultExample(search: string, outcome: 'success' | 'fail') {
  const params = new URLSearchParams(search)
  if (!demoPreviewEnabled || params.get('paymentPreview') !== outcome) {
    return { example: null, search }
  }

  params.delete('paymentPreview')
  const now = Date.now()
  const heldSeats = createPreviewSeats(now).filter((seat) => seat.selected).map((seat) => ({
    ...seat,
    remainingSeconds: Math.ceil((seat.expiresAt - now) / 1_000),
  }))
  const order = createCheckoutOrder('ORD-20261214-0042', heldSeats)
  const failure: PaymentFailure = { order, reason: 'seat-confirmation', refundedAmount: order.orderAmount }

  return {
    example: { receipt: createPaymentReceipt(order), failure, heldSeats },
    search: params.toString(),
  }
}

export function usePaymentPreview(active: boolean, cart: CartPreview) {
  const [state, setState] = useState(initialPayment)
  const latestState = useRef(state)

  function updatePayment(next: PreviewPaymentState) {
    latestState.current = next
    setState(next)
  }

  function isOrderAvailable(order: CheckoutOrder, timestamp: number) {
    return active && order.expiresAt > timestamp && order.seats.every((seat) => (
      cart.seats.some((currentSeat) => currentSeat.id === seat.id && currentSeat.expiresAt === seat.expiresAt)
    ))
  }

  function startCheckout() {
    const timestamp = Date.now()
    const selectedSeats = cart.selectedSeats
    if (!active || selectedSeats.length === 0 || selectedSeats.some((seat) => seat.expiresAt <= timestamp)) {
      return false
    }

    const current = latestState.current
    const orderNumber = `ORD-20261214-${String(current.orderSequence).padStart(4, '0')}`
    const order = createCheckoutOrder(orderNumber, selectedSeats)

    updatePayment({ ...current, order, orderSequence: current.orderSequence + 1, failure: null })
    return true
  }

  function topUp(orderNumber: string) {
    const current = latestState.current
    const order = current.order
    if (!order || order.orderNumber !== orderNumber || !isOrderAvailable(order, Date.now())) return false

    const balance = current.walletTransactions[0].balance
    const needed = order.orderAmount - balance
    if (needed <= 0) return true

    const amount = Math.min(PREVIEW_TOP_UP_LIMIT, needed, PREVIEW_WALLET_LIMIT - balance)
    if (amount <= 0) return false

    updatePayment({
      ...current,
      walletTransactions: recordWalletTransactions(current.walletTransactions, {
        kind: 'charge', description: '결제 중 충전', amount,
      }),
    })
    return true
  }

  function chargeWallet(amount: number, method: WalletTopUpMethod) {
    const current = latestState.current
    if (!active || !isValidWalletTopUp(amount) || current.walletTransactions[0].balance + amount > PREVIEW_WALLET_LIMIT) return false

    updatePayment({
      ...current,
      walletTransactions: recordWalletTransactions(current.walletTransactions, {
        kind: 'charge', description: walletTopUpMethods[method], amount,
      }),
    })
    return true
  }

  function pay(orderNumber: string, { simulateSeatFailure = false } = {}): PaymentResult {
    const current = latestState.current
    if (active && current.receipts[0]?.orderNumber === orderNumber) return 'completed'

    const order = current.order
    if (!active || !order || order.orderNumber !== orderNumber) return 'unavailable'

    const fail = (reason: PaymentFailure['reason']): PaymentResult => {
      updatePayment({ ...current, failure: { order, reason, refundedAmount: 0 } })
      return 'failed'
    }

    if (!isOrderAvailable(order, Date.now())) return fail('seats-unavailable')
    if (current.walletTransactions[0].balance < order.orderAmount) return fail('insufficient-balance')

    const debit = { kind: 'payment' as const, description: `주문 ${orderNumber}`, amount: -order.orderAmount }
    if (simulateSeatFailure) {
      if (current.failure?.reason === 'seat-confirmation' && current.failure.order.orderNumber === orderNumber) return 'failed'

      updatePayment({
        ...current,
        walletTransactions: recordWalletTransactions(current.walletTransactions, debit, {
          kind: 'refund', description: `주문 ${orderNumber} 좌석 확정 실패`, amount: order.orderAmount,
        }),
        failure: { order, reason: 'seat-confirmation', refundedAmount: order.orderAmount },
      })
      return 'failed'
    }

    updatePayment({
      ...current,
      walletTransactions: recordWalletTransactions(current.walletTransactions, debit),
      order: null,
      receipts: [createPaymentReceipt(order), ...current.receipts],
      failure: null,
    })
    cart.removeSeats(order.seats.map((seat) => seat.id))
    return 'completed'
  }

  function reset() {
    updatePayment(initialPayment)
  }

  return {
    ...state,
    walletBalance: state.walletTransactions[0].balance,
    receipt: state.receipts[0] ?? null,
    orderAvailable: state.order !== null && isOrderAvailable(state.order, cart.now),
    remainingSeconds: state.order ? Math.max(0, Math.ceil((state.order.expiresAt - cart.now) / 1_000)) : 0,
    startCheckout,
    topUp,
    chargeWallet,
    pay,
    reset,
  }
}

export type PaymentPreview = ReturnType<typeof usePaymentPreview>
