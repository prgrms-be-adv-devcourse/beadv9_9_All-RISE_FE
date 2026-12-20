import type { PaymentPreview } from '@/features/payment/hooks/usePaymentPreview'
import { getExchangeSession } from './exchangePreview'
import type { ExchangePreview } from '../hooks/useExchangePreview'

type TicketPerformance = {
  title: string
  venue: string
  startsAt: number
  sessionNumber?: number
}

const tinyUniversePerformance: TicketPerformance = {
  title: '작은 우주',
  venue: '드림 아트센터',
  startsAt: Date.parse('2027-02-03T20:00:00+09:00'),
}

const ticketDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export type MyTicket = {
  ticketNumber: string
  title: string
  seat: string
  grade: string
  startsAt: number | null
  performanceInfo?: string
  status: 'available' | 'offered' | 'listed' | 'exchanged'
  exchangeSessionId?: string
  note?: string
  previousTicketNumber?: string
  orderNumber?: string
}

function formatPerformanceInfo(performance: TicketPerformance) {
  const dateAndVenue = `${ticketDateFormatter.format(performance.startsAt)} · ${performance.venue}`
  return performance.sessionNumber ? `${performance.sessionNumber}회차 · ${dateAndVenue}` : dateAndVenue
}

export function getMyTicketGroups(exchange: ExchangePreview, receipt: PaymentPreview['receipt'], now: number) {
  const receivedTickets = new Map(exchange.history.map((entry) => [entry.receivedTicket.ticketNumber, entry]))
  const pendingProposals = new Map(
    exchange.sentProposals.filter((proposal) => proposal.status === 'pending')
      .map((proposal) => [proposal.ticket.ticketNumber, proposal]),
  )
  const posts = new Map(exchange.posts.map((post) => [post.ticket.ticketNumber, post]))
  const exchangeTickets = exchange.tickets.map<MyTicket>((ticket) => {
    const performance = getExchangeSession(ticket.sessionId)
      ?? (ticket.sessionId === 'tiny-universe-1' ? tinyUniversePerformance : undefined)
    const received = receivedTickets.get(ticket.ticketNumber)
    const post = posts.get(ticket.ticketNumber)
    const proposal = pendingProposals.get(ticket.ticketNumber)
    const status = ticket.status === 'available' && received ? 'exchanged' : ticket.status

    let note: string | undefined
    if (status === 'listed' && post) note = `교환 글 등록됨 · 받은 제안 ${post.receivedProposals.length}건`
    if (status === 'offered' && proposal) note = `${proposal.listingSeat} 글에 제안함 · 응답 대기`

    return {
      ticketNumber: ticket.ticketNumber,
      title: performance?.title ?? received?.sessionLabel ?? '공연 정보 확인 중',
      seat: ticket.seat,
      grade: ticket.grade,
      startsAt: performance?.startsAt ?? null,
      performanceInfo: performance && formatPerformanceInfo(performance),
      status,
      exchangeSessionId: exchange.isClosed(ticket.sessionId) ? undefined : ticket.sessionId,
      note,
      previousTicketNumber: received?.sentTicket.ticketNumber,
    }
  })
  const receiptTickets = receipt?.tickets.map<MyTicket>((ticket) => ({
    ticketNumber: ticket.ticketNumber,
    title: ticket.title,
    seat: ticket.seatNumber,
    grade: ticket.grade,
    startsAt: ticket.startsAt,
    performanceInfo: ticket.performanceInfo,
    orderNumber: receipt.orderNumber,
    status: 'available',
  })) ?? []
  const tickets = [...receiptTickets, ...exchangeTickets]

  return {
    upcoming: tickets.filter((ticket) => ticket.startsAt === null || ticket.startsAt > now),
    past: tickets.filter((ticket) => ticket.startsAt !== null && ticket.startsAt <= now),
  }
}
