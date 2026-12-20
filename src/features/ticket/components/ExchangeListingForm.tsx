import { useState } from 'react'
import type { ExchangeTicket } from '../data/exchangePreview'

type ExchangeListingFormProps = {
  tickets: ExchangeTicket[]
  initialTicketNumber: string
  signedIn: boolean
  closed: boolean
  onRegister: (ticketNumber: string, memo: string) => void
  onOpenLogin: () => void
}

export default function ExchangeListingForm({
  tickets,
  initialTicketNumber,
  signedIn,
  closed,
  onRegister,
  onOpenLogin,
}: ExchangeListingFormProps) {
  const [selectedNumber, setSelectedNumber] = useState(initialTicketNumber)
  const [memo, setMemo] = useState('')
  const ticket = tickets.find((entry) => entry.ticketNumber === selectedNumber) ?? tickets[0]
  const canRegister = signedIn && !closed && Boolean(ticket)

  return (
    <section className="exchange-panel exchange-listing-form" aria-labelledby="exchange-form-title">
      <h2 id="exchange-form-title">교환 글 올리기</h2>
      {!signedIn && !closed ? (
        <>
          <p className="exchange-help">로그인하면 내 티켓으로 교환 글을 올릴 수 있어요.</p>
          <button className="exchange-button exchange-button--primary" type="button" onClick={onOpenLogin}>로그인</button>
        </>
      ) : (
        <form onSubmit={(event) => {
          event.preventDefault()
          if (canRegister && ticket && memo.trim()) onRegister(ticket.ticketNumber, memo)
        }}>
          <label className="exchange-field">
            <span>내놓을 티켓</span>
            <select value={ticket?.ticketNumber ?? ''} disabled={!canRegister} onChange={(event) => setSelectedNumber(event.target.value)}>
              {tickets.length === 0 && <option value="">사용 가능한 티켓이 없어요</option>}
              {tickets.map((entry) => (
                <option value={entry.ticketNumber} key={entry.ticketNumber}>
                  {entry.seat} · {entry.grade} ({entry.ticketNumber})
                </option>
              ))}
            </select>
          </label>
          <label className="exchange-field">
            <span>원하는 위치</span>
            <textarea
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              placeholder="D구역 E열 9번 근처 R석"
              disabled={!canRegister}
              required
              rows={3}
            />
          </label>
          <p className="exchange-help">한 티켓에 교환 글 하나를 등록할 수 있어요. 글을 내리면 해당 티켓을 다시 이용할 수 있어요.</p>
          <button className="exchange-button exchange-button--primary" type="submit" disabled={!canRegister || !memo.trim()}>
            {closed ? '교환 마감됨' : '교환 글 등록'}
          </button>
        </form>
      )}
    </section>
  )
}
