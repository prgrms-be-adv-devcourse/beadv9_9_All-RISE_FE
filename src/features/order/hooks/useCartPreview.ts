import { useEffect, useRef, useState } from 'react'
import winterLivePoster from '@/features/performance/assets/winter-live.svg'
import tinyUniversePoster from '@/features/performance/assets/tiny-universe.svg'
import { getPerformanceSeatId } from '@/features/performance/data/performanceSeats'

type CartSeat = {
  id: string
  performanceId: string
  sessionId: string
  title: string
  performanceInfo: string
  startsAt: number
  seatNumber: string
  grade: string
  price: number
  poster: string
  expiresAt: number
  maxSeatsPerSession?: number
  selected: boolean
}

export type CartSeatView = CartSeat & { remainingSeconds: number }
export type CartSeatSelection = Omit<CartSeat, 'selected'>
type AddSeatsResult = 'added' | 'expired' | 'unavailable' | 'limit'

export const CART_EXPIRY_WARNING_SECONDS = 180

export function formatCartPrice(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`
}

export function formatSeatHoldTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function getCartAmounts(seats: readonly { price: number }[]) {
  const ticketAmount = seats.reduce((total, seat) => total + seat.price, 0)
  const bookingFee = 0
  return { ticketAmount, bookingFee, orderAmount: ticketAmount + bookingFee }
}

function createPreviewSeats(now = Date.now()): CartSeat[] {
  const winterLive = {
    performanceId: 'winter-live',
    sessionId: '1',
    title: '윈터 라이브 2026',
    performanceInfo: '1회차 · 1월 20일 (수) 19:30 · 블루스퀘어 홀',
    startsAt: Date.parse('2027-01-20T19:30:00+09:00'),
    grade: 'R석',
    price: 132_000,
    poster: winterLivePoster,
    maxSeatsPerSession: 4,
    selected: true,
  }

  const firstHeld = 'C구역 E열 5번'
  const secondHeld = 'C구역 E열 6번'
  return [
    { ...winterLive, id: getPerformanceSeatId('winter-live', '1', firstHeld), seatNumber: firstHeld, expiresAt: now + 462_000 },
    { ...winterLive, id: getPerformanceSeatId('winter-live', '1', secondHeld), seatNumber: secondHeld, expiresAt: now + 135_000 },
    {
      id: 'universe-b8',
      performanceId: 'tiny-universe',
      sessionId: '1',
      title: '작은 우주',
      performanceInfo: '2월 3일 (수) 20:00 · 드림 아트센터',
      startsAt: Date.parse('2027-02-03T20:00:00+09:00'),
      seatNumber: '1층 B구역 3열 8번',
      grade: 'S석',
      price: 88_000,
      poster: tinyUniversePoster,
      expiresAt: now - 1,
      selected: false,
    },
  ]
}

export function useCartPreview(active: boolean) {
  const [seats, setSeats] = useState(createPreviewSeats)
  const latestSeats = useRef(seats)
  const [now, setNow] = useState(Date.now)

  const cartSeats = seats.map((seat) => ({
    ...seat,
    remainingSeconds: Math.max(0, Math.ceil((seat.expiresAt - now) / 1_000)),
  }))
  const activeSeats = cartSeats.filter((seat) => seat.remainingSeconds > 0)
  const hasActiveSeats = activeSeats.length > 0
  const selectedSeats = activeSeats.filter((seat) => seat.selected)

  useEffect(() => {
    if (!active || !hasActiveSeats) return

    const interval = window.setInterval(() => setNow(Date.now()), 1_000)
    return () => window.clearInterval(interval)
  }, [active, hasActiveSeats])

  function updateSeats(next: CartSeat[]) {
    latestSeats.current = next
    setSeats(next)
  }

  function addSeats(additions: readonly CartSeatSelection[], purchasedCount: number): AddSeatsResult {
    const [first] = additions
    if (!active || !first) return 'unavailable'

    const timestamp = Date.now()
    setNow(timestamp)
    if (additions.some((seat) => seat.expiresAt <= timestamp)) return 'expired'

    const sameSession = (seat: CartSeatSelection) => (
      seat.performanceId === first.performanceId && seat.sessionId === first.sessionId
    )
    const newIds = new Set(additions.map((seat) => seat.id))
    if (newIds.size !== additions.length || !additions.every(sameSession)) return 'unavailable'

    const current = latestSeats.current
    const currentHolds = current.filter((seat) => seat.expiresAt > timestamp)
    if (currentHolds.some((seat) => newIds.has(seat.id))) return 'unavailable'

    const sessionCount = currentHolds.filter(sameSession).length + purchasedCount + additions.length
    if (first.maxSeatsPerSession !== undefined && sessionCount > first.maxSeatsPerSession) return 'limit'

    updateSeats([
      ...current.filter((seat) => !newIds.has(seat.id)),
      ...additions.map((seat) => ({ ...seat, selected: true })),
    ])
    return 'added'
  }

  function toggleSeat(id: string) {
    const timestamp = Date.now()
    setNow(timestamp)
    updateSeats(latestSeats.current.map((seat) => (
      seat.id === id && seat.expiresAt > timestamp ? { ...seat, selected: !seat.selected } : seat
    )))
  }

  function toggleAllSeats() {
    const timestamp = Date.now()
    setNow(timestamp)
    const current = latestSeats.current
    const selected = current.some((seat) => seat.expiresAt > timestamp && !seat.selected)
    updateSeats(current.map((seat) => seat.expiresAt > timestamp ? { ...seat, selected } : seat))
  }

  function removeSeats(ids: readonly string[]) {
    const seatIds = new Set(ids)
    updateSeats(latestSeats.current.filter((seat) => !seatIds.has(seat.id)))
  }

  function removeSeat(id: string) {
    removeSeats([id])
  }

  function removeExpiredSeats() {
    const timestamp = Date.now()
    setNow(timestamp)
    updateSeats(latestSeats.current.filter((seat) => seat.expiresAt > timestamp))
  }

  function reset() {
    const timestamp = Date.now()
    updateSeats(createPreviewSeats(timestamp))
    setNow(timestamp)
  }

  return {
    seats: cartSeats,
    now,
    activeSeatCount: activeSeats.length,
    selectedSeats,
    addSeats,
    toggleSeat,
    toggleAllSeats,
    removeSeat,
    removeSeats,
    removeExpiredSeats,
    reset,
  }
}

export type CartPreview = ReturnType<typeof useCartPreview>
