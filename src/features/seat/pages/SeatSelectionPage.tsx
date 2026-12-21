import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { useToast } from '@/components/common/useToast'
import { CART_EXPIRY_WARNING_SECONDS, formatCartPrice, formatSeatHoldTime, getCartAmounts } from '@/features/order/hooks/useCartPreview'
import PerformanceSeatMap from '../components/PerformanceSeatMap'
import { homePerformances } from '@/features/performance/data/homePerformances'
import type { HomePerformance } from '@/features/performance/data/homePerformances'
import { performanceDetails } from '@/features/performance/data/performanceDetails'
import type { PerformanceDetailInfo, PerformanceSession } from '@/features/performance/data/performanceDetails'
import { getPerformanceSeatSections } from '../data/performanceSeats'
import type { PerformanceSeat } from '../data/performanceSeats'
import './SeatSelectionPage.css'

type HeldSelection = {
  seat: PerformanceSeat
  expiresAt: number
}

const cartErrors = {
  expired: '선택 시간이 지난 좌석이 있어요. 좌석을 다시 선택해 주세요.',
  unavailable: '장바구니에 담긴 좌석을 확인한 뒤 다시 선택해 주세요.',
  limit: '회차당 예매할 수 있는 좌석 수를 초과했어요.',
}

type SeatPickerProps = {
  performance: HomePerformance
  details: PerformanceDetailInfo
  session: PerformanceSession
}

function SeatPicker({ performance, details, session }: SeatPickerProps) {
  const { cart, payment } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const navigate = useNavigate()
  const { showAlert } = useToast()
  const [selections, setSelections] = useState<HeldSelection[]>([])
  const [selectionClock, setSelectionClock] = useState(Date.now)
  const now = Math.max(selectionClock, cart.now)
  const activeSelections = selections.filter(({ expiresAt }) => expiresAt > now)
  const needsCountdown = activeSelections.length > 0 && cart.activeSeatCount === 0

  const sections = useMemo(
    () => getPerformanceSeatSections(performance.id, session, details.grades),
    [performance.id, session, details.grades],
  )

  useEffect(() => {
    if (!needsCountdown) return

    const timer = window.setInterval(() => setSelectionClock(Date.now()), 1_000)
    return () => window.clearInterval(timer)
  }, [needsCountdown])

  function isCurrentSession(seat: { performanceId: string; sessionId: string }) {
    return seat.performanceId === performance.id && seat.sessionId === session.id
  }

  const cartSeats = cart.seats.filter(isCurrentSession)
  const cartIds = new Set(cartSeats.filter((seat) => seat.expiresAt > now).map((seat) => seat.id))
  const purchasedIds = new Set(payment.receipts.flatMap((receipt) => receipt.tickets.filter(isCurrentSession).map((seat) => seat.id)))
  const selectedIds = new Set(activeSelections.map(({ seat }) => seat.id))
  const occupied = cartIds.size + purchasedIds.size
  const { orderAmount } = getCartAmounts(activeSelections.map(({ seat }) => seat))

  function toggleSeat(seat: PerformanceSeat) {
    if (!seat.available || purchasedIds.has(seat.id)) return

    const timestamp = Date.now()
    const validCartSeats = cartSeats.filter((cartSeat) => cartSeat.expiresAt > timestamp)
    if (validCartSeats.some((cartSeat) => cartSeat.id === seat.id)) return

    const active = selections.filter(({ expiresAt }) => expiresAt > timestamp)
    const alreadySelected = active.some((selection) => selection.seat.id === seat.id)
    const capacity = details.sessionSeatLimit - validCartSeats.length - purchasedIds.size
    setSelectionClock(timestamp)

    if (!alreadySelected && active.length >= capacity) {
      void showAlert({ title: `회차당 ${details.sessionSeatLimit}석까지 예매할 수 있어요.`, status: 'warning' })
      return
    }

    setSelections((current) => {
      const valid = current.filter(({ expiresAt }) => expiresAt > timestamp)
      if (valid.some((selection) => selection.seat.id === seat.id)) {
        return valid.filter((selection) => selection.seat.id !== seat.id)
      }
      if (valid.length >= capacity) return valid

      return [...valid, { seat, expiresAt: timestamp + details.holdMinutes * 60_000 }]
    })
  }

  function addToCart() {
    if (activeSelections.length === 0) return

    const result = cart.addSeats(activeSelections.map(({ seat, expiresAt }) => ({
      id: seat.id,
      performanceId: performance.id,
      sessionId: session.id,
      title: performance.title,
      performanceInfo: `${session.number}회차 · ${session.dateLabel} ${session.time} · ${performance.venue}`,
      startsAt: session.startsAt,
      seatNumber: seat.label,
      grade: seat.grade,
      price: seat.price,
      poster: performance.poster,
      expiresAt,
      maxSeatsPerSession: details.sessionSeatLimit,
    })), purchasedIds.size)

    if (result !== 'added') {
      void showAlert({ title: cartErrors[result], status: 'warning' })
      return
    }

    const next = new URLSearchParams(search)
    next.delete('session')
    void navigate({ pathname: '/cart', search: next.toString() })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <div className="seat-selection__layout">
      <PerformanceSeatMap
        venue={performance.venue}
        grades={details.grades}
        sections={sections}
        cartIds={cartIds}
        purchasedIds={purchasedIds}
        selectedIds={selectedIds}
        onToggle={toggleSeat}
      />
      <aside className="seat-panel seat-selection__summary" aria-labelledby="seat-summary-title">
        <div>
          <h2 id="seat-summary-title">선택한 좌석</h2>
          <p className="seat-selection__help">
            회차당 최대 {details.sessionSeatLimit}석{occupied > 0 && ` · 이미 담거나 예매한 좌석 ${occupied}석`}
          </p>
        </div>
        {activeSelections.length === 0 ? (
          <p className="seat-selection__empty-selection">배치도에서 예매할 좌석을 눌러 주세요.</p>
        ) : (
          <ul className="seat-selection__picks" role="list">
            {activeSelections.map(({ seat, expiresAt }) => {
              const remaining = Math.ceil((expiresAt - now) / 1_000)
              return (
                <li key={seat.id}>
                  <div>
                    <strong>{seat.label}</strong>
                    <p className="seat-selection__help">{seat.grade} · {formatCartPrice(seat.price)}</p>
                  </div>
                  <time dateTime={`PT${remaining}S`} data-warning={remaining <= CART_EXPIRY_WARNING_SECONDS || undefined}>
                    {formatSeatHoldTime(remaining)}
                  </time>
                  <button type="button" aria-label={`${seat.label} 선택 해제`} onClick={() => toggleSeat(seat)}>×</button>
                </li>
              )
            })}
          </ul>
        )}
        <p className="seat-selection__help">좌석마다 선택한 순간부터 {details.holdMinutes}분 동안 유지돼요.</p>
        <div className="seat-selection__actions">
          <p aria-live="polite">
            <span>{activeSelections.length}석 선택</span>
            <strong>{formatCartPrice(orderAmount)}</strong>
          </p>
          <button className="seat-selection__primary" type="button" disabled={activeSelections.length === 0} onClick={addToCart}>
            장바구니 담기
          </button>
        </div>
      </aside>
    </div>
  )
}

export default function SeatSelectionPage() {
  const { performanceId } = useParams()
  const { search } = useLocation()
  const { account, onOpenLogin } = useOutletContext<SiteRouteContext>()
  const performance = homePerformances.find((entry) => entry.id === performanceId)
  const details = performance && performanceDetails[performance.id]
  const params = new URLSearchParams(search)
  const sessionId = params.get('session')
  const session = sessionId ? details?.sessions.find((entry) => entry.id === sessionId) : details?.sessions[0]
  const upcomingPreview = import.meta.env.DEV && performanceId === 'winter-live' && params.get('previewStatus') === 'upcoming'
  const hasSeats = session && Object.values(session.remainingByGrade).some((remaining) => remaining > 0)
  const canBook = performance?.status !== 'upcoming' && performance?.status !== 'sold-out' && !upcomingPreview && hasSeats
  const detailTo = { pathname: performance ? `/performances/${performance.id}` : '/', search }

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '좌석 선택 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [performanceId, sessionId])

  return (
    <main className="seat-selection">
      <div className="seat-selection__inner">
        <header className="seat-selection__header">
          <Link to={detailTo}>← {performance ? '공연 상세' : '공연 목록'}</Link>
          <h1>{performance?.title ?? '좌석 선택'}</h1>
          {session && <p>{session.number}회차 · {session.dateLabel} {session.time}</p>}
        </header>
        {performance && details && session && canBook ? (
          account ? (
            <SeatPicker key={`${performance.id}:${session.id}`} performance={performance} details={details} session={session} />
          ) : (
            <section className="seat-panel seat-selection__empty">
              <p>좌석을 선택하려면 로그인해 주세요.</p>
              <button className="seat-selection__primary" type="button" onClick={onOpenLogin}>로그인</button>
            </section>
          )
        ) : (
          <section className="seat-panel seat-selection__empty">
            <p>좌석을 선택할 수 있는 회차가 없어요.</p>
            <Link className="seat-selection__primary" to={detailTo}>{performance ? '다른 회차 확인하기' : '공연 목록으로 이동'}</Link>
          </section>
        )}
      </div>
    </main>
  )
}
