import { formatCartPrice, getCartAmounts } from '../hooks/useCartPreview'
import type { CartSeatView } from '../hooks/useCartPreview'

type CartOrderSummaryProps = {
  selectedSeats: CartSeatView[]
  walletBalance: number
  onOrder: () => void
}

export default function CartOrderSummary({ selectedSeats, walletBalance, onOrder }: CartOrderSummaryProps) {
  const { ticketAmount, bookingFee, orderAmount } = getCartAmounts(selectedSeats)
  const amountNeeded = Math.max(0, orderAmount - walletBalance)

  return (
    <aside className="cart-panel cart-summary" aria-labelledby="cart-summary-title">
      <h2 id="cart-summary-title" aria-live="polite">선택한 좌석 {selectedSeats.length}석</h2>
      <dl className="cart-summary__amounts">
        <div><dt>티켓 금액</dt><dd>{formatCartPrice(ticketAmount)}</dd></div>
        <div><dt>예매 수수료</dt><dd>{formatCartPrice(bookingFee)}</dd></div>
        <div className="cart-summary__total"><dt>결제 금액</dt><dd>{formatCartPrice(orderAmount)}</dd></div>
      </dl>
      <dl className="cart-summary__balance">
        <div><dt>내 예치금</dt><dd>{formatCartPrice(walletBalance)}</dd></div>
        <div><dt>부족한 금액</dt><dd data-needed={amountNeeded > 0 || undefined}>{formatCartPrice(amountNeeded)}</dd></div>
      </dl>
      <button
        className="cart-button cart-button--primary cart-summary__checkout"
        type="button"
        disabled={selectedSeats.length === 0}
        onClick={onOrder}
      >
        주문하기
      </button>
      <p className="cart-summary__help">선택하지 않은 좌석은 남은 시간 동안 장바구니에 보관돼요.</p>
    </aside>
  )
}
