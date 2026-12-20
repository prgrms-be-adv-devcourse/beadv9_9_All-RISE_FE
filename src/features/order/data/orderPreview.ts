import type { ExchangePreview } from '@/features/ticket/hooks/useExchangePreview'

type BookedPerformance = {
  title: string
  performanceInfo: string
  startsAt: number
}

type OrderTicket = BookedPerformance & {
  ticketNumber: string
  seatNumber: string
  grade: string
}

type OrderRefund = {
  refundedAt: number
  amount: number
}

export type OrderPreview = {
  orderNumber: string
  orderAmount: number
  tickets: OrderTicket[]
  refund?: OrderRefund
}

export type OrderCancellation =
  | { status: 'cancelled'; refund: OrderRefund }
  | { status: 'available' | 'expired' | 'exchanged'; deadline: number }
  | { status: 'pending'; deadline: number; listed: number; offered: number }

const CANCELLATION_CUTOFF_MS = 2 * 24 * 60 * 60 * 1_000

const orderDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function formatOrderDate(timestamp: number) {
  return orderDateFormatter.format(timestamp)
}

function orderTickets(
  title: string,
  startsAt: string,
  venue: string,
  seats: [ticketNumber: string, seatNumber: string, grade: string][],
  sessionNumber?: number,
): OrderTicket[] {
  const startTime = Date.parse(startsAt)
  const dateAndVenue = `${formatOrderDate(startTime)} · ${venue}`
  const performanceInfo = sessionNumber ? `${sessionNumber}회차 · ${dateAndVenue}` : dateAndVenue

  return seats.map(([ticketNumber, seatNumber, grade]) => ({
    title, performanceInfo, startsAt: startTime, ticketNumber, seatNumber, grade,
  }))
}

const previewOrders: OrderPreview[] = [
  {
    orderNumber: 'ORD-20261215-0043',
    orderAmount: 50_000,
    tickets: orderTickets('신년 오케스트라', '2027-01-08T19:30:00+09:00', '예술의 홀', [
      ['TK-6A32-0107', 'A구역 3열 7번', 'A석'],
    ]),
  },
  {
    orderNumber: 'ORD-20261214-0042',
    orderAmount: 264_000,
    tickets: orderTickets('윈터 라이브 2026', '2027-01-20T19:30:00+09:00', '블루스퀘어 홀', [
      ['TK-7F3A-0915', 'C구역 E열 5번', 'R석'],
      ['TK-7F3A-0916', 'C구역 E열 6번', 'R석'],
    ], 1),
  },
  {
    orderNumber: 'ORD-20261212-0039',
    orderAmount: 132_000,
    tickets: orderTickets('작은 우주', '2027-02-03T20:00:00+09:00', '드림 아트센터', [
      ['TK-2C81-0391', 'B구역 9열 4번', 'S석'],
    ]),
  },
  {
    orderNumber: 'ORD-20261205-0024',
    orderAmount: 90_000,
    tickets: orderTickets('오후 네 시의 편지', '2026-12-15T15:00:00+09:00', '대학로 소극장 1관', [
      ['TK-0024-0001', 'A구역 3열 5번', '일반석'],
      ['TK-0024-0002', 'A구역 3열 6번', '일반석'],
    ]),
  },
  {
    orderNumber: 'ORD-20261201-0031',
    orderAmount: 66_000,
    tickets: orderTickets('빛의 정원', '2026-12-28T19:00:00+09:00', '드림 아트센터', [
      ['TK-0031-0001', 'A구역 4열 6번', 'S석'],
    ]),
    refund: { refundedAt: Date.parse('2026-12-10T14:00:00+09:00'), amount: 66_000 },
  },
]

export function getPreviewOrders(receipts: readonly OrderPreview[]) {
  const paidOrderNumbers = new Set(receipts.map((receipt) => receipt.orderNumber))
  return [...receipts, ...previewOrders.filter((order) => !paidOrderNumbers.has(order.orderNumber))]
}

export function getOrderCancellation(order: OrderPreview, exchange: ExchangePreview, now: number): OrderCancellation {
  if (order.refund) return { status: 'cancelled', refund: order.refund }

  const deadline = Math.min(...order.tickets.map((ticket) => ticket.startsAt)) - CANCELLATION_CUTOFF_MS
  if (now >= deadline) return { status: 'expired', deadline }

  const numbers = new Set(order.tickets.map((ticket) => ticket.ticketNumber))
  if (exchange.history.some(({ sentTicket, receivedTicket }) => (
    numbers.has(sentTicket.ticketNumber) || numbers.has(receivedTicket.ticketNumber)
  ))) {
    return { status: 'exchanged', deadline }
  }

  let listed = 0
  let offered = 0
  for (const ticket of exchange.tickets) {
    if (!numbers.has(ticket.ticketNumber) || exchange.isClosed(ticket.sessionId, now)) continue
    if (ticket.status === 'listed') listed += 1
    if (ticket.status === 'offered') offered += 1
  }

  if (listed || offered) return { status: 'pending', deadline, listed, offered }
  return { status: 'available', deadline }
}
