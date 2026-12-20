import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import type { CheckoutOrder } from '../hooks/usePaymentPreview'

export default function CheckoutOrderSeats({ seats }: { seats: CheckoutOrder['seats'] }) {
  return (
    <section className="payment-panel" aria-labelledby="checkout-seats-title">
      <h2 id="checkout-seats-title">주문 좌석</h2>
      <table className="payment-seats" aria-labelledby="checkout-seats-title">
        <thead>
          <tr>
            <th scope="col">공연</th>
            <th scope="col">회차</th>
            <th scope="col">좌석</th>
            <th scope="col">등급</th>
            <th scope="col">금액</th>
          </tr>
        </thead>
        <tbody>
          {seats.map((seat) => (
            <tr key={seat.id}>
              <td>{seat.title}</td>
              <td>{seat.performanceInfo}</td>
              <td>{seat.seatNumber}</td>
              <td>{seat.grade}</td>
              <td>{formatCartPrice(seat.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
