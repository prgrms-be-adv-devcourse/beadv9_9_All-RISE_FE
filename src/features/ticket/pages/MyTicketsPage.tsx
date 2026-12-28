import { useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import MyPageLayout from '@/components/layout/MyPageLayout'
import { exchangeStatuses } from '../data/exchangeStatuses'
import { getMyTicketGroups } from '../data/myTickets'
import type { MyTicket } from '../data/myTickets'
import './MyTicketsPage.css'

const statusLabels: Record<MyTicket['status'], string> = {
  available: '유효',
  offered: exchangeStatuses.open.label + ' · 제안 중',
  listed: exchangeStatuses.open.label,
  exchanged: '교환으로 받음',
}

function getTicketAction(ticket: MyTicket, search: string) {
  const exchange = { pathname: '/my/exchange', search }
  switch (ticket.status) {
    case 'offered':
      return { label: '보낸 제안 보기', to: { ...exchange, hash: '#my-exchange-sent-title' } }
    case 'listed':
      return { label: '받은 제안 보기', to: { ...exchange, hash: '#my-exchange-posts' } }
    case 'exchanged':
      return { label: '교환 이력', to: { ...exchange, hash: '#my-exchange-history-title' } }
    case 'available': {
      if (!ticket.exchangeSessionId) return
      const params = new URLSearchParams(search)
      params.set('session', ticket.exchangeSessionId)
      params.set('ticket', ticket.ticketNumber)
      params.delete('proposal')
      return {
        label: '교환 글 올리기',
        to: { pathname: '/exchange', search: params.toString(), hash: '#exchange-form-title' },
      }
    }
  }
}

export default function MyTicketsPage() {
  const { exchange, payment, profile } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const [period, setPeriod] = useState<'upcoming' | 'past'>('upcoming')
  const [openedAt] = useState(Date.now)
  const tickets = getMyTicketGroups(exchange, payment.receipt, openedAt)
  const visibleTickets = tickets[period]

  return (
    <MyPageLayout
      title="내 티켓"
      guestMessage="내 티켓을 보려면 로그인해 주세요."
      description="지금 내가 가진 티켓 · 교환으로 받은 티켓 포함"
      actions={
        <div className="my-tickets__filters" role="group" aria-label="관람 상태">
          <button type="button" aria-pressed={period === 'upcoming'} onClick={() => setPeriod('upcoming')}>
            관람 예정 {tickets.upcoming.length}
          </button>
          <button type="button" aria-pressed={period === 'past'} onClick={() => setPeriod('past')}>지난 공연</button>
        </div>
      }
    >
      {visibleTickets.length === 0 ? (
        <p className="my-profile__panel my-tickets__empty">
          {period === 'upcoming' ? '관람 예정 티켓이 없어요.' : '지난 공연 티켓이 없어요.'}
        </p>
      ) : (
        <div className="my-tickets__list">
          {visibleTickets.map((ticket) => {
            const action = period === 'upcoming' || ticket.status === 'exchanged' ? getTicketAction(ticket, search) : undefined
            const status = period === 'past' ? 'past' : ticket.status
            return (
              <article className="my-ticket" key={ticket.ticketNumber} aria-labelledby={`my-ticket-${ticket.ticketNumber}`}>
                <div className="my-ticket__stub" data-status={ticket.status}>
                  <span>{ticket.ticketNumber}</span>
                  <h2 id={`my-ticket-${ticket.ticketNumber}`}>{ticket.title}</h2>
                </div>
                <div className="my-ticket__details">
                  <span className="my-ticket__badge" data-status={status}>
                    {period === 'past' ? '지난 공연' : statusLabels[ticket.status]}
                  </span>
                  <strong className="my-ticket__seat">{ticket.seat} · {ticket.grade}</strong>
                  {ticket.previousTicketNumber && (
                    <p className="my-ticket__metadata">이전 티켓 {ticket.previousTicketNumber} 무효 처리됨</p>
                  )}
                  {ticket.performanceInfo && <p>{ticket.performanceInfo}</p>}
                  <p className="my-ticket__metadata">
                    소유자 {profile.details.name}
                    {ticket.orderNumber && ` · 주문 ${ticket.orderNumber}`}
                    {ticket.note && ` · ${ticket.note}`}
                  </p>
                  {action && <Link className="my-ticket__action" to={action.to}>{action.label}</Link>}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <p className="my-tickets__note">
        교환 대기 중인 티켓은 글을 내리거나 제안을 철회한 뒤 예매를 취소할 수 있어요.
        교환으로 받은 티켓은 예매를 취소할 수 없어요.
      </p>
    </MyPageLayout>
  )
}
