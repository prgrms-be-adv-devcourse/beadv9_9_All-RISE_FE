import { Link } from 'react-router'
import type { To } from 'react-router'
import { CART_EXPIRY_WARNING_SECONDS, formatCartPrice, formatSeatHoldTime } from '../hooks/useCartPreview'
import type { CartPreview } from '../hooks/useCartPreview'

type CartSeatListProps = {
  cart: CartPreview
  homeTo: To
}

export default function CartSeatList({ cart, homeTo }: CartSeatListProps) {
  const { seats, selectedSeats, activeSeatCount, toggleSeat, toggleAllSeats, removeSeat, removeExpiredSeats } = cart
  const allSelected = activeSeatCount > 0 && selectedSeats.length === activeSeatCount
  const someSelected = selectedSeats.length > 0 && !allSelected
  const expiringSeats = selectedSeats.filter((seat) => seat.remainingSeconds <= CART_EXPIRY_WARNING_SECONDS)

  return (
    <section className="cart-panel cart-list" aria-label="담은 좌석">
      {seats.length === 0 ? (
        <div className="cart-empty">
          <p>담은 좌석이 없어요.</p>
          <Link className="cart-button cart-button--primary" to={homeTo}>공연 둘러보기</Link>
        </div>
      ) : (
        <>
          <div className="cart-list__toolbar">
            <label className="cart-list__select-all">
              <input
                className="cart-checkbox"
                type="checkbox"
                checked={allSelected}
                disabled={activeSeatCount === 0}
                ref={(input) => { if (input) input.indeterminate = someSelected }}
                onChange={toggleAllSeats}
              />
              유효한 좌석 전체 선택
            </label>
            <button
              className="cart-button"
              type="button"
              disabled={activeSeatCount === seats.length}
              onClick={removeExpiredSeats}
            >
              만료된 좌석 삭제
            </button>
          </div>
          <ul className="cart-list__seats">
            {seats.map((seat) => {
              const expired = seat.remainingSeconds === 0
              const expiring = seat.remainingSeconds <= CART_EXPIRY_WARNING_SECONDS
              return (
                <li className="cart-seat" key={seat.id} data-expired={expired || undefined}>
                  <input
                    className="cart-checkbox"
                    type="checkbox"
                    aria-label={`${seat.seatNumber} 선택`}
                    checked={seat.selected && !expired}
                    disabled={expired}
                    onChange={() => toggleSeat(seat.id)}
                  />
                  <img className="cart-seat__poster" src={seat.poster} alt="" width="56" height="74" />
                  <div className="cart-seat__info">
                    <h3>{seat.title}</h3>
                    <p className="cart-seat__session">{seat.performanceInfo}</p>
                    <p>{seat.seatNumber} · {seat.grade}</p>
                  </div>
                  <div className="cart-seat__details">
                    <span
                      className="cart-seat__timer"
                      data-status={expired ? 'expired' : expiring ? 'warning' : 'active'}
                    >
                      {expired ? '만료됨' : <>남은 시간 <time dateTime={`PT${seat.remainingSeconds}S`}>{formatSeatHoldTime(seat.remainingSeconds)}</time></>}
                    </span>
                    <strong className="cart-seat__price">{formatCartPrice(seat.price)}</strong>
                    <button
                      className="cart-button"
                      type="button"
                      aria-label={`${seat.seatNumber} 삭제`}
                      onClick={() => removeSeat(seat.id)}
                    >
                      삭제
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
          {expiringSeats.length > 0 && (
            <p className="cart-list__expiry-note">
              {expiringSeats.map((seat) => seat.seatNumber).join(', ')} 좌석의 남은 시간이 3분 이내예요.
            </p>
          )}
        </>
      )}
    </section>
  )
}
