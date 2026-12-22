import { Link, useLocation, useNavigate, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { useToast } from '@/components/common/useToast'
import { demoPreviewEnabled } from '@/features/user/hooks/useAccountPreview'
import CartOrderSummary from '../components/CartOrderSummary'
import CartSeatList from '../components/CartSeatList'
import './CartPage.css'

export default function CartPage() {
  const { account, cart, payment, onOpenLogin } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const navigate = useNavigate()
  const { showAlert } = useToast()
  const limitedPerformance = cart.seats.find((seat) => seat.maxSeatsPerSession !== undefined)

  function openCheckout() {
    if (payment.startCheckout()) {
      void navigate({ pathname: '/checkout', search })
      return
    }
    void showAlert({ title: '주문할 좌석의 남은 시간을 확인해 주세요.', status: 'warning' })
  }

  function paymentPreviewTo(outcome: 'success' | 'fail') {
    const params = new URLSearchParams(search)
    if (!params.has('preview')) params.set('preview', account?.isSeller ? 'account-header-seller' : 'account-header')
    params.set('paymentPreview', outcome)
    return { pathname: outcome === 'success' ? '/checkout/complete' : '/checkout/failed', search: params.toString() }
  }

  return (
    <main className="cart-page">
      <div className="cart-page__inner">
        <header className="cart-page__heading">
          <h1>장바구니</h1>
          {account && (
            <p>
              <span aria-live="polite">담은 좌석 {cart.seats.length}석</span>
              {limitedPerformance && (
                <span> · 회차당 {limitedPerformance.maxSeatsPerSession}석까지 예매 가능 ({limitedPerformance.title})</span>
              )}
            </p>
          )}
        </header>
        {account ? (
          <div className="cart-page__layout">
            <CartSeatList cart={cart} homeTo={{ pathname: '/', search }} />
            <CartOrderSummary
              selectedSeats={cart.selectedSeats}
              walletBalance={account.walletBalance ?? 0}
              onOrder={openCheckout}
            />
          </div>
        ) : (
          <section className="cart-panel cart-empty" aria-label="장바구니 이용 안내">
            <p>장바구니를 보려면 로그인해 주세요.</p>
            <button className="cart-button cart-button--primary" type="button" onClick={onOpenLogin}>로그인</button>
          </section>
        )}
        {account && demoPreviewEnabled && (
          <div className="cart-page__payment-preview" role="group" aria-labelledby="cart-payment-preview-label">
            <p id="cart-payment-preview-label">결제 결과 미리보기</p>
            <div className="cart-page__payment-preview-actions">
              <Link className="cart-button" to={paymentPreviewTo('success')}>결제 성공 미리보기</Link>
              <Link className="cart-button" to={paymentPreviewTo('fail')}>결제 실패 미리보기</Link>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
