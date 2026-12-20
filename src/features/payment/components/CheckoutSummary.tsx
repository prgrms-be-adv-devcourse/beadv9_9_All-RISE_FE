import { Link } from 'react-router'
import type { To } from 'react-router'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import type { CheckoutOrder } from '../hooks/usePaymentPreview'

type CheckoutSummaryProps = {
  order: CheckoutOrder
  walletBalance: number
  canPay: boolean
  cartTo: To
  onPay: () => void
}

export default function CheckoutSummary({ order, walletBalance, canPay, cartTo, onPay }: CheckoutSummaryProps) {
  const balanceAfterPayment = walletBalance - order.orderAmount

  return (
    <aside className="payment-panel checkout-summary" aria-labelledby="checkout-summary-title">
      <h2 id="checkout-summary-title">결제 요약</h2>
      <dl className="checkout-summary__amounts">
        <div><dt>티켓 {order.seats.length}석</dt><dd>{formatCartPrice(order.ticketAmount)}</dd></div>
        <div><dt>예매 수수료</dt><dd>{formatCartPrice(order.bookingFee)}</dd></div>
        <div className="checkout-summary__total"><dt>최종 결제 금액</dt><dd>{formatCartPrice(order.orderAmount)}</dd></div>
        <div>
          <dt>결제 후 예치금</dt>
          <dd data-warning={balanceAfterPayment < 0 || undefined}>
            {balanceAfterPayment < 0 ? '충전 필요' : formatCartPrice(balanceAfterPayment)}
          </dd>
        </div>
      </dl>
      <button className="payment-button payment-button--primary" type="button" disabled={!canPay} onClick={onPay}>
        {formatCartPrice(order.orderAmount)} 결제하기
      </button>
      <p className="payment-help">결제에 실패해도 좌석 선택 시간 안에 장바구니에서 다시 시도할 수 있어요.</p>
      <Link className="payment-back-link" to={cartTo}>장바구니로 돌아가기</Link>
    </aside>
  )
}
