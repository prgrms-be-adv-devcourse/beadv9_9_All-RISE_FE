export const PREVIEW_WALLET_LIMIT = 1_000_000
export const PREVIEW_TOP_UP_MINIMUM = 10_000
export const PREVIEW_TOP_UP_LIMIT = 50_000
export const PREVIEW_TOP_UP_STEP = 1_000

export const walletTopUpMethods = {
  'bank-transfer': '계좌이체',
  'debit-card': '체크카드',
} as const

export type WalletTopUpMethod = keyof typeof walletTopUpMethods

type WalletMovement = {
  kind: 'charge' | 'payment' | 'refund'
  description: string
  amount: number
  cancellable?: boolean
}

export type WalletTransaction = WalletMovement & {
  id: number
  occurredAt: number
  balance: number
}

export const initialWalletTransactions: WalletTransaction[] = [
  {
    id: 4, occurredAt: Date.parse('2026-12-13T09:10:00+09:00'), kind: 'charge',
    description: '계좌이체', amount: 50_000, balance: 184_000, cancellable: true,
  },
  {
    id: 3, occurredAt: Date.parse('2026-12-12T21:03:00+09:00'), kind: 'payment',
    description: '주문 ORD-20261212-0039', amount: -132_000, balance: 134_000,
  },
  {
    id: 2, occurredAt: Date.parse('2026-12-10T14:00:00+09:00'), kind: 'refund',
    description: '주문 ORD-20261201-0031 취소', amount: 66_000, balance: 266_000,
  },
  {
    id: 1, occurredAt: Date.parse('2026-12-08T12:15:00+09:00'), kind: 'charge',
    description: '체크카드', amount: 50_000, balance: 200_000,
  },
]

export function isValidWalletTopUp(amount: number) {
  return amount >= PREVIEW_TOP_UP_MINIMUM && amount <= PREVIEW_TOP_UP_LIMIT && amount % PREVIEW_TOP_UP_STEP === 0
}

export function recordWalletTransactions(history: WalletTransaction[], ...movements: WalletMovement[]) {
  const occurredAt = Date.now()

  return movements.reduce((transactions, movement) => {
    const previous = transactions[0]
    const transaction = { ...movement, occurredAt, id: previous.id + 1, balance: previous.balance + movement.amount }
    return [transaction, ...transactions]
  }, history)
}
