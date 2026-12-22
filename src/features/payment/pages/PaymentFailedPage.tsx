import { useLayoutEffect } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { CART_EXPIRY_WARNING_SECONDS, formatCartPrice, formatSeatHoldTime } from '@/features/order/hooks/useCartPreview'
import { getPaymentResultExample } from '../hooks/usePaymentPreview'
import type { PaymentFailure } from '../hooks/usePaymentPreview'
import './PaymentPage.css'

const failureMessages: Record<PaymentFailure['reason'], string> = {
  'seat-confirmation': '좌석을 확정하는 중에 문제가 생겼습니다.',
  'seats-unavailable': '일부 좌석을 더 이상 결제할 수 없어요.',
  'insufficient-balance': '결제에 필요한 예치금이 부족해요.',
}

export default function PaymentFailedPage() {
  const { account, cart, payment } = useOutletContext<SiteRouteContext>()
  const location = useLocation()
  const { example, search } = getPaymentResultExample(location.search, 'fail')
  const failure = example?.failure ?? payment.failure
  const cartTo = { pathname: '/cart', search }

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  if (!account || !failure) {
    return (
      <main className="payment-page payment-page--failed">
        <div className="payment-page__inner">
          <section className="payment-panel payment-empty">
            <h1>결제 실패</h1>
            <p>확인할 수 있는 결제 실패 내역이 없어요.</p>
            <Link className="payment-button payment-button--primary" to={cartTo}>장바구니로 이동</Link>
          </section>
        </div>
      </main>
    )
  }

  const { order, reason, refundedAmount } = failure
  const heldSeats = example?.heldSeats ?? order.seats.flatMap((seat) => {
    const held = cart.seats.find((current) => (
      current.id === seat.id && current.expiresAt === seat.expiresAt && current.remainingSeconds > 0
    ))
    return held ? [held] : []
  })
  const canRetry = !example && payment.orderAvailable && payment.order?.orderNumber === order.orderNumber
  const hasRefund = refundedAmount > 0
  const showWalletHistory = hasRefund && !example

  return (
    <main className="payment-page payment-page--failed">
      <div className="payment-page__inner">
        <section className="payment-panel payment-failed" aria-labelledby="payment-failed-title">
          <header className="payment-failed__header">
            <div className="payment-failed__icon" aria-hidden="true">
              <svg fill="none" height="26" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" viewBox="0 0 24 24" width="26">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </div>
            <h1 id="payment-failed-title">결제가 완료되지 않았습니다</h1>
            <p>주문번호 {order.orderNumber} · {failureMessages[reason]}</p>
            <span className="payment-preview-label">{example ? '결제 결과 미리보기' : '개발 미리보기'}</span>
          </header>
          <div className="payment-failed__notice">
            <strong>
              {hasRefund
                ? `빠져나간 예치금 ${formatCartPrice(refundedAmount)}은 바로 돌려드렸습니다.`
                : '예치금에서 차감된 금액은 없어요.'}
            </strong>
            <p>티켓은 발급되지 않았어요.</p>
          </div>
          <section className="payment-failed__seats" aria-labelledby="payment-failed-seats-title">
            <h2 id="payment-failed-seats-title">
              {heldSeats.length === order.seats.length ? '좌석은 장바구니에 남아 있습니다' : '장바구니에 남아 있는 좌석'}
            </h2>
            {heldSeats.length > 0 ? (
              <>
                <ul className="payment-failed__seat-list" role="list">
                  {heldSeats.map((seat) => (
                    <li key={seat.id}>
                      <span><strong>{seat.seatNumber}</strong> · {seat.grade}</span>
                      <span className="payment-failed__time" data-warning={seat.remainingSeconds <= CART_EXPIRY_WARNING_SECONDS || undefined}>
                        남은 시간 <time dateTime={`PT${seat.remainingSeconds}S`}>{formatSeatHoldTime(seat.remainingSeconds)}</time>
                      </span>
                    </li>
                  ))}
                </ul>
                {!example && <p className="payment-help">남은 시간이 지나면 좌석은 자동으로 풀려요.</p>}
              </>
            ) : (
              <p className="payment-help">남아 있는 좌석이 없어요. 장바구니에서 좌석을 확인해 주세요.</p>
            )}
          </section>
          <div className="payment-failed__actions">
            <Link className="payment-button payment-button--primary" to={canRetry ? { pathname: '/checkout', search } : cartTo}>
              {canRetry ? '다시 결제하기' : '장바구니로 돌아가기'}
            </Link>
            {showWalletHistory ? (
              <Link className="payment-button" to={{ pathname: '/my/wallet', search, hash: '#wallet-history' }}>
                예치금 내역
              </Link>
            ) : canRetry && (
              <Link className="payment-button" to={cartTo}>장바구니로 돌아가기</Link>
            )}
          </div>
          {showWalletHistory && canRetry && <Link className="payment-back-link" to={cartTo}>장바구니로 돌아가기</Link>}
        </section>
      </div>
    </main>
  )
}
