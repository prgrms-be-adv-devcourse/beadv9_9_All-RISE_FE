import { useLayoutEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { useToast } from '@/components/common/useToast'
import { formatCartPrice, formatSeatHoldTime } from '@/features/order/hooks/useCartPreview'
import CheckoutOrderSeats from '../components/CheckoutOrderSeats'
import CheckoutSummary from '../components/CheckoutSummary'
import { PREVIEW_TOP_UP_LIMIT } from '../hooks/usePaymentPreview'
import './PaymentPage.css'

export default function CheckoutPage() {
  const { account, payment } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const navigate = useNavigate()
  const { showAlert } = useToast()
  const [agreedOrderNumber, setAgreedOrderNumber] = useState<string | null>(null)
  const { order, walletBalance, orderAvailable, remainingSeconds } = payment
  const cartTo = { pathname: '/cart', search }

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  if (!account || !order) {
    return (
      <main className="payment-page">
        <div className="payment-page__inner">
          <section className="payment-panel payment-empty">
            <h1>결제</h1>
            <p>장바구니에서 결제할 좌석을 선택해 주세요.</p>
            <Link className="payment-button payment-button--primary" to={cartTo}>장바구니로 이동</Link>
          </section>
        </div>
      </main>
    )
  }

  const amountNeeded = Math.max(0, order.orderAmount - walletBalance)
  const topUpAmount = Math.min(amountNeeded, PREVIEW_TOP_UP_LIMIT)
  const agreed = agreedOrderNumber === order.orderNumber
  const canPay = orderAvailable && agreed && amountNeeded === 0

  function showOrderUnavailable() {
    void showAlert({ title: '주문 좌석이나 예치금 상태를 확인해 주세요.', status: 'warning' })
  }

  function submitPayment(orderNumber: string) {
    if (!canPay) return

    const nextParams = new URLSearchParams(search)
    const simulateSeatFailure = import.meta.env.DEV && nextParams.get('paymentPreview') === 'fail'
    const result = payment.pay(orderNumber, { simulateSeatFailure })
    if (result === 'unavailable') {
      showOrderUnavailable()
      return
    }

    nextParams.delete('paymentPreview')
    const pathname = result === 'completed' ? '/checkout/complete' : '/checkout/failed'
    void navigate({ pathname, search: nextParams.toString() }, { replace: true })
  }

  return (
    <main className="payment-page">
      <div className="payment-page__inner">
        <header className="payment-page__heading">
          <div>
            <h1>결제</h1>
            <p>주문번호 {order.orderNumber} · 금액 확정됨 <span className="payment-preview-label">개발 미리보기</span></p>
          </div>
          <span className="payment-hold">
            {orderAvailable ? (
              <>먼저 끝나는 좌석 <time dateTime={`PT${remainingSeconds}S`}>{formatSeatHoldTime(remainingSeconds)}</time> 남음</>
            ) : remainingSeconds === 0 ? '좌석 선택 시간이 만료됐어요.' : '장바구니에서 주문 좌석을 확인해 주세요.'}
          </span>
        </header>
        <div className="checkout-layout">
          <div className="checkout-details">
            <CheckoutOrderSeats seats={order.seats} />
            <section className="payment-panel checkout-wallet" aria-labelledby="checkout-wallet-title">
              <h2 id="checkout-wallet-title">결제 수단</h2>
              <div className="checkout-wallet__method">
                <div>
                  <strong>Zari 예치금</strong>
                  <p>계좌이체·체크카드로 충전한 예치금으로 결제할 수 있어요.</p>
                </div>
                <strong>{formatCartPrice(walletBalance)}</strong>
              </div>
              {amountNeeded > 0 ? (
                <div className="checkout-wallet__notice checkout-wallet__notice--warning">
                  <p>
                    예치금이 <strong>{formatCartPrice(amountNeeded)}</strong> 부족해요. 한 번에 최대 {formatCartPrice(PREVIEW_TOP_UP_LIMIT)}까지 충전할 수 있어요.
                    좌석 선택 시간 안에 결제를 완료해 주세요.
                  </p>
                  <button
                    className="payment-button payment-button--top-up"
                    type="button"
                    disabled={!orderAvailable}
                    onClick={() => { if (!payment.topUp(order.orderNumber)) showOrderUnavailable() }}
                  >
                    {formatCartPrice(topUpAmount)} 충전하기
                  </button>
                </div>
              ) : (
                <p className="checkout-wallet__notice" aria-live="polite">
                  예치금으로 결제할 수 있어요. 결제 후 남는 예치금은 <strong>{formatCartPrice(walletBalance - order.orderAmount)}</strong>이에요.
                </p>
              )}
            </section>
            <section className="payment-panel checkout-terms" aria-labelledby="checkout-terms-title">
              <h2 id="checkout-terms-title">취소 안내</h2>
              <p className="payment-help">
                공연 2일 전까지 수수료 없이 주문 전체를 취소할 수 있어요. 교환한 티켓이 있는 주문은 취소가 제한돼요.
              </p>
              <label className="checkout-terms__agreement">
                <input
                  type="checkbox"
                  checked={agreed}
                  disabled={!orderAvailable}
                  onChange={(event) => setAgreedOrderNumber(event.target.checked ? order.orderNumber : null)}
                />
                취소 규정을 확인했습니다
              </label>
            </section>
          </div>
          <CheckoutSummary
            order={order}
            walletBalance={walletBalance}
            canPay={canPay}
            cartTo={cartTo}
            onPay={() => submitPayment(order.orderNumber)}
          />
        </div>
      </div>
    </main>
  )
}
