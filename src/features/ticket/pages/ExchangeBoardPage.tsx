import { useLayoutEffect, useState } from 'react'
import { useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { useToast } from '@/components/common/useToast'
import ExchangeListingForm from '../components/ExchangeListingForm'
import ExchangeProposalDialog from '../components/ExchangeProposalDialog'
import { exchangeListings, exchangeSessions, getExchangeSession } from '../data/exchangePreview'
import { exchangeStatuses } from '../data/exchangeStatuses'
import './ExchangePage.css'

export default function ExchangeBoardPage() {
  const { account, exchange, onOpenLogin } = useOutletContext<SiteRouteContext>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { hash } = useLocation()
  const [sameGradeOnly, setSameGradeOnly] = useState(false)
  const navigate = useNavigate()
  const { showAlert } = useToast()
  const { sentProposals } = exchange
  const session = getExchangeSession(searchParams.get('session')) ?? exchangeSessions[0]
  const closed = exchange.isClosed(session.id)
  const tickets = exchange.tickets.filter((ticket) => ticket.sessionId === session.id)
  const availableTickets = tickets.filter((ticket) => ticket.status === 'available')
  const ownedGrades = new Set(tickets.map((ticket) => ticket.grade))
  const sessionListings = exchangeListings.filter((listing) => listing.sessionId === session.id)
  const listings = account && sameGradeOnly ? sessionListings.filter((listing) => ownedGrades.has(listing.grade)) : sessionListings
  const proposalListing = sessionListings.find((listing) => listing.id === searchParams.get('proposal'))

  useLayoutEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash])

  function selectSession(sessionId: string) {
    const next = new URLSearchParams(searchParams)
    next.set('session', sessionId)
    next.delete('ticket')
    next.delete('proposal')
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  function openProposal(id: string) {
    if (!account) {
      onOpenLogin()
      return
    }
    const next = new URLSearchParams(searchParams)
    next.set('proposal', id)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  function closeProposal() {
    const next = new URLSearchParams(searchParams)
    next.delete('proposal')
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  function openMyExchange() {
    const next = new URLSearchParams(searchParams)
    next.delete('proposal')
    next.delete('ticket')
    void navigate({ pathname: '/my/exchange', search: next.toString() })
  }

  function registerPost(ticketNumber: string, memo: string) {
    if (exchange.registerPost(ticketNumber, memo)) {
      openMyExchange()
    } else {
      void showAlert({ title: '등록할 티켓과 교환 마감 시간을 확인해 주세요.', status: 'warning' })
    }
  }

  function sendProposal(listingId: string, ticketNumber: string) {
    if (exchange.sendProposal(listingId, ticketNumber)) {
      openMyExchange()
    } else {
      void showAlert({ title: '제안할 티켓과 교환 마감 시간을 확인해 주세요.', status: 'warning' })
    }
  }

  return (
    <main className="exchange-page">
      <div className="exchange-page__inner">
        <header className="exchange-heading">
          <h1>교환 게시판</h1>
          <p>같은 회차·같은 등급의 좌석을 무료로 1:1 교환할 수 있어요. 교환이 확정되면 바뀐 좌석으로 새 티켓을 발급해요.</p>
        </header>

        {closed && (
          <p className="exchange-notice" data-tone="danger">
            <strong>이 회차는 교환이 마감되었어요.</strong> 진행 중이던 글과 제안은 만료되고, 대기 중이던 티켓은 다시 유효 상태가 돼요.
          </p>
        )}

        <div className="exchange-panel exchange-toolbar">
          <label className="exchange-field">
            <span>공연 · 회차</span>
            <select value={session.id} onChange={(event) => selectSession(event.target.value)}>
              {exchangeSessions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}{exchange.isClosed(option.id) ? ' · 교환 마감' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="exchange-toolbar__filter">
            <input
              type="checkbox"
              checked={sameGradeOnly}
              disabled={!account}
              onChange={(event) => setSameGradeOnly(event.target.checked)}
            />
            내 티켓과 같은 등급만 {account && ownedGrades.size > 0 && `(${[...ownedGrades].join(', ')})`}
          </label>
          <div className="exchange-toolbar__summary">
            <span className="exchange-badge" data-status-tone={closed ? exchangeStatuses.expired.tone : 'warning'} role="status">
              {closed ? '교환 마감됨' : '교환 마감'} · {session.deadlineLabel}
            </span>
            <span className="exchange-help">교환 글 {listings.length}개</span>

          </div>
        </div>

        <div className="exchange-columns">
          <section className="exchange-panel exchange-listings" aria-label="교환 글 목록">
            {listings.length === 0 && <p className="exchange-help exchange-empty-list">조건에 맞는 교환 글이 없어요.</p>}
            <ul>
              {listings.map((listing) => {
                const matchingGrade = ownedGrades.has(listing.grade)
                const proposalCount = listing.otherProposalCount + sentProposals.filter((proposal) => (
                  proposal.listingId === listing.id && proposal.status === 'pending'
                )).length
                return (
                  <li className="exchange-listing" key={listing.id}>
                    <div>
                      <p className="exchange-seat"><strong>{listing.seat}</strong><span className="exchange-badge">{listing.grade}</span></p>
                      <p className="exchange-listing__memo">“{listing.memo}”</p>
                      <p className="exchange-help">{listing.postedLabel} · 제안 {proposalCount}</p>
                    </div>
                    {closed ? (
                      <span className="exchange-badge" data-status-tone={exchangeStatuses.expired.tone}>
                        {exchangeStatuses.expired.label}
                      </span>
                    ) : !account || matchingGrade ? (
                      <button className="exchange-button exchange-button--primary" type="button" onClick={() => openProposal(listing.id)}>
                        내 티켓으로 제안
                      </button>
                    ) : (
                      <span className="exchange-help">같은 등급 티켓이 필요해요</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>

          <aside className="exchange-column">
            <ExchangeListingForm
              tickets={account ? availableTickets : []}
              initialTicketNumber={searchParams.get('ticket') ?? ''}
              signedIn={Boolean(account)}
              closed={closed}
              onRegister={registerPost}
              onOpenLogin={onOpenLogin}
            />
            <section className="exchange-rule-panel" aria-labelledby="exchange-rules-title">
              <h2 id="exchange-rules-title">교환 규칙</h2>
              <ul className="exchange-rules">
                <li>같은 공연·회차·등급의 티켓끼리 1:1로 교환해요.</li>
                <li>회차 시작 24시간 전까지 교환할 수 있어요.</li>
                <li>티켓 한 장에 교환 글이나 제안 하나를 진행할 수 있어요.</li>
                <li>교환 대기 중인 티켓과 교환으로 받은 티켓의 예매 취소는 제한돼요.</li>
                <li>교환이 확정되면 기존 티켓은 무효 처리되고 새 번호로 발급돼요.</li>
                <li>게시판에는 좌석 정보만 공개돼요.</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
      {account && proposalListing && !closed && (
        <ExchangeProposalDialog
          key={proposalListing.id}
          listing={proposalListing}
          session={session}
          tickets={tickets}
          onClose={closeProposal}
          onSend={(ticketNumber) => sendProposal(proposalListing.id, ticketNumber)}
        />
      )}
    </main>
  )
}
