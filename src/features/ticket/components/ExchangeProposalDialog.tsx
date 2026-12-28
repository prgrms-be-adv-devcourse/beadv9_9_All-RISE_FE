import { useLayoutEffect, useRef, useState } from 'react'
import type { ExchangeListing, ExchangeSession } from '../data/exchangePreview'
import { exchangeStatuses } from '../data/exchangeStatuses'
import type { ExchangeTicketOption } from '../hooks/useExchangePreview'

type ExchangeProposalDialogProps = {
  listing: ExchangeListing
  session: ExchangeSession
  tickets: ExchangeTicketOption[]
  onClose: () => void
  onSend: (ticketNumber: string) => void
}

const ticketStatusLabels: Record<ExchangeTicketOption['status'], string> = {
  available: '유효',
  listed: exchangeStatuses.open.label,
  offered: '제안 중',
}

export default function ExchangeProposalDialog({ listing, session, tickets, onClose, onSend }: ExchangeProposalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selectedNumber, setSelectedNumber] = useState('')
  const [agreed, setAgreed] = useState(false)
  const matchingTickets = tickets.filter((ticket) => ticket.grade === listing.grade)
  const availableTickets = matchingTickets.filter((ticket) => ticket.status === 'available')
  const ticket = availableTickets.find((entry) => entry.ticketNumber === selectedNumber) ?? availableTickets[0]

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="exchange-proposal"
      aria-labelledby="exchange-proposal-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <form onSubmit={(event) => {
        event.preventDefault()
        if (agreed && ticket) onSend(ticket.ticketNumber)
      }}>
        <header className="exchange-proposal__header">
          <h2 id="exchange-proposal-title">교환 제안하기</h2>
          <button type="button" aria-label="닫기" onClick={onClose}>×</button>
        </header>

        <div className="exchange-proposal__target">
          <p className="exchange-help">받고 싶은 좌석</p>
          <div className="exchange-inset">
            <p className="exchange-seat"><strong>{listing.seat}</strong><span className="exchange-badge">{listing.grade}</span></p>
            <p className="exchange-help">{session.label} · {session.venue}</p>
          </div>
        </div>

        <fieldset className="exchange-proposal__tickets">
          <legend>내놓을 티켓 · 같은 회차와 등급</legend>
          {matchingTickets.length === 0 && <p className="exchange-help">같은 등급의 티켓이 없어요.</p>}
          {matchingTickets.length > 0 && !ticket && (
            <p className="exchange-help">내 교환에서 교환 글을 내리거나 제안을 철회하면 티켓을 다시 선택할 수 있어요.</p>
          )}
          {matchingTickets.map((entry) => (
            <label className="exchange-proposal__ticket" key={entry.ticketNumber} data-selected={ticket?.ticketNumber === entry.ticketNumber || undefined}>
              <input
                type="radio"
                name="exchange-ticket"
                checked={ticket?.ticketNumber === entry.ticketNumber}
                disabled={entry.status !== 'available'}
                onChange={() => setSelectedNumber(entry.ticketNumber)}
              />
              <span>
                <strong>{entry.seat} · {entry.grade}</strong>
                <small>{entry.ticketNumber}</small>
              </span>
              <span className="exchange-badge" data-status-tone={entry.status === 'available' ? 'success' : exchangeStatuses.open.tone}>
                {ticketStatusLabels[entry.status]}
              </span>
            </label>
          ))}
        </fieldset>

        <ul className="exchange-rules">
          <li>상대가 수락하면 기존 티켓이 무효 처리되고 새 티켓이 발급돼요.</li>
          <li>상대가 수락하기 전까지 제안을 철회할 수 있어요.</li>
          <li>교환 마감은 {session.deadlineLabel}이에요.</li>
        </ul>
        <label className="exchange-agreement">
          <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
          <span>교환받은 티켓의 예매 취소가 제한된다는 점을 확인했어요.</span>
        </label>
        <div className="exchange-actions">
          <button className="exchange-button" type="button" onClick={onClose}>취소</button>
          <button className="exchange-button exchange-button--primary" type="submit" disabled={!agreed || !ticket}>제안 보내기</button>
        </div>
      </form>
    </dialog>
  )
}
