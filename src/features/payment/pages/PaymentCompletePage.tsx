import { useLayoutEffect } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import { getPaymentResultExample } from '../hooks/usePaymentPreview'
import './PaymentPage.css'

export default function PaymentCompletePage() {
  const { account, payment } = useOutletContext<SiteRouteContext>()
  const location = useLocation()
  const { example, search } = getPaymentResultExample(location.search, 'success')
  const receipt = example?.receipt ?? payment.receipt

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  if (!account || !receipt) {
    return (
      <main className="payment-page">
        <div className="payment-page__inner">
          <section className="payment-panel payment-empty">
            <h1>결제 완료</h1>
            <p>확인할 수 있는 결제 내역이 없어요.</p>
            <Link className="payment-button payment-button--primary" to={{ pathname: '/cart', search }}>장바구니로 이동</Link>
          </section>
        </div>
      </main>
    )
  }

  const performances = [...new Map(
    receipt.tickets.map((ticket) => [`${ticket.title}\n${ticket.performanceInfo}`, ticket]),
  ).values()]

  return (
    <main className="payment-page payment-page--complete">
      <div className="payment-page__inner">
        <section className="payment-panel payment-complete" aria-labelledby="payment-complete-title">
          <header className="payment-complete__header">
            <div className="payment-complete__check" aria-hidden="true">
              <svg fill="none" height="28" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24" width="28">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>
            <h1 id="payment-complete-title">예매가 완료되었습니다</h1>
            <p>주문번호 {receipt.orderNumber} · 예치금 {formatCartPrice(receipt.orderAmount)} 결제</p>
            <span className="payment-preview-label">{example ? '결제 결과 미리보기' : '개발 미리보기'}</span>
          </header>
          <ul className="payment-complete__performances">
            {performances.map((performance) => (
              <li key={performance.id}>
                <strong>{performance.title}</strong>
                <span>{performance.performanceInfo}</span>
              </li>
            ))}
          </ul>
          <section className="payment-complete__tickets" aria-labelledby="payment-tickets-title">
            <h2 id="payment-tickets-title">발급된 티켓 {receipt.tickets.length}장</h2>
            <ul>
              {receipt.tickets.map((ticket) => (
                <li key={ticket.ticketNumber}>
                  <span>{ticket.ticketNumber}</span>
                  <strong>{ticket.seatNumber}</strong>
                  {performances.length > 1 && <span>{ticket.title} · {ticket.performanceInfo}</span>}
                  <span>{ticket.grade} · 소유자 김민지</span>
                </li>
              ))}
            </ul>
          </section>
          <div className="payment-complete__exchange">
            <div>
              <strong>일행과 자리가 떨어지셨나요?</strong>
              <p>같은 회차·같은 등급 좌석을 교환해 함께 앉을 수 있어요.</p>
            </div>
            <Link to={{ pathname: '/exchange', search }}>
              교환 게시판 <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="payment-complete__actions">
            <Link className="payment-button payment-button--primary" to={{ pathname: '/my/tickets', search }}>
              내 티켓 보기
            </Link>
            <Link className="payment-button" to={{ pathname: example ? '/cart' : '/', search }}>
              {example ? '장바구니로 돌아가기' : '공연 더 보기'}
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
