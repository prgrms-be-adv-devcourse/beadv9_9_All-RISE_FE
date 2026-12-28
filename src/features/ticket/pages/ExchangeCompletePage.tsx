import { useLayoutEffect } from 'react'
import { Link, useLocation, useOutletContext, useParams } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { formatExchangeDate } from '../data/exchangePreview'
import { exchangeStatuses } from '../data/exchangeStatuses'
import './ExchangePage.css'

export default function ExchangeCompletePage() {
  const { account, exchange } = useOutletContext<SiteRouteContext>()
  const { receiptId } = useParams()
  const { search } = useLocation()
  const receipt = exchange.history.find((entry) => entry.id === receiptId)
  const myExchangeTo = { pathname: '/my/exchange', search }

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  return (
    <main className="exchange-page exchange-page--complete">
      <div className="exchange-page__inner">
        {account && receipt ? (
          <section className="exchange-panel exchange-complete" aria-labelledby="exchange-complete-title">
            <header className="exchange-complete__header">
              <span className="exchange-complete__check status-colors" data-status-tone={exchangeStatuses.completed.tone} aria-hidden="true">
                <svg fill="none" height="28" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24" width="28">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              <h1 id="exchange-complete-title">교환이 완료되었습니다</h1>
              <p className="exchange-help">{receipt.sessionLabel} · {formatExchangeDate(receipt.completedAt)} 교환</p>
            </header>

            <div className="exchange-complete__tickets">
              <div className="exchange-inset exchange-complete__old-ticket">
                <span>보낸 티켓 · 무효 처리됨</span>
                <small><del>{receipt.sentTicket.ticketNumber}</del></small>
                <strong><del>{receipt.sentTicket.seat}</del></strong>
                <span>{receipt.sentTicket.grade}</span>
              </div>
              <span className="exchange-complete__arrow" aria-hidden="true">→</span>
              <div className="exchange-inset exchange-complete__new-ticket">
                <span>받은 티켓 · 새로 발급</span>
                <small>{receipt.receivedTicket.ticketNumber}</small>
                <strong>{receipt.receivedTicket.seat}</strong>
                <span>{receipt.receivedTicket.grade} · 소유자 김민지</span>
              </div>
            </div>

            <p className="exchange-notice" data-tone="warning">
              교환으로 받은 티켓의 예매 취소는 제한돼요.
              {receipt.rejectedProposalCount > 0 && ` 이 글에 온 다른 제안 ${receipt.rejectedProposalCount}건은 자동으로 거절됐어요.`}
            </p>

            <div className="exchange-actions">
              <Link className="exchange-button exchange-button--primary" to={{ pathname: '/my/tickets', search }}>
                내 티켓 보기
              </Link>
              <Link className="exchange-button" to={myExchangeTo}>내 교환으로</Link>
            </div>
          </section>
        ) : (
          <section className="exchange-panel exchange-empty">
            <h1>{exchangeStatuses.completed.label}</h1>
            <p>확인할 수 있는 교환 내역이 없어요.</p>
            <Link className="exchange-button exchange-button--primary" to={myExchangeTo}>내 교환으로</Link>
          </section>
        )}
      </div>
    </main>
  )
}
