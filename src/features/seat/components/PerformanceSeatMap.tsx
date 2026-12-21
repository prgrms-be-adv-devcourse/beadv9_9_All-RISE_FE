import { useState } from 'react'
import type { CSSProperties } from 'react'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import type { PerformanceDetailInfo } from '@/features/performance/data/performanceDetails'
import type { PerformanceSeat, PerformanceSeatSection } from '../data/performanceSeats'

type PerformanceSeatMapProps = {
  venue: string
  grades: PerformanceDetailInfo['grades']
  sections: PerformanceSeatSection[]
  cartIds: ReadonlySet<string>
  purchasedIds: ReadonlySet<string>
  selectedIds: ReadonlySet<string>
  onToggle: (seat: PerformanceSeat) => void
}

const legend = [
  { state: 'available', label: '예매 가능' },
  { state: 'selected', label: '내 선택' },
  { state: 'cart', label: '장바구니' },
  { state: 'unavailable', label: '선택 불가' },
]

const minZoom = 75
const maxZoom = 150
const zoomStep = 25

export default function PerformanceSeatMap({ venue, grades, sections, cartIds, purchasedIds, selectedIds, onToggle }: PerformanceSeatMapProps) {
  const [zoom, setZoom] = useState(100)

  function getSeatState(seat: PerformanceSeat) {
    if (cartIds.has(seat.id)) return 'cart'
    if (!seat.available || purchasedIds.has(seat.id)) return 'unavailable'
    return selectedIds.has(seat.id) ? 'selected' : 'available'
  }

  return (
    <section className="seat-panel seat-map" aria-labelledby="seat-map-title">
      <div className="seat-map__heading">
        <h2 id="seat-map-title">좌석 선택 · {venue}</h2>
        <div className="seat-map__zoom" role="group" aria-label="배치도 확대·축소">
          <button type="button" aria-label="축소" disabled={zoom === minZoom} onClick={() => setZoom(zoom - zoomStep)}>−</button>
          <span aria-live="polite">{zoom}%</span>
          <button type="button" aria-label="확대" disabled={zoom === maxZoom} onClick={() => setZoom(zoom + zoomStep)}>+</button>
        </div>
      </div>
      <ul className="seat-map__grades" role="list" aria-label="좌석 등급과 가격">
        {grades.map((grade) => (
          <li key={grade.id} data-grade={grade.id}>
            <span className="seat-map__grade-mark" aria-hidden="true" />
            <strong>{grade.label}</strong>
            <span>{formatCartPrice(grade.price)}</span>
          </li>
        ))}
      </ul>
      <div className="seat-map__viewport" tabIndex={0} role="region" aria-label="좌석 배치도">
        <div className="seat-map__chart" style={{ '--seat-zoom': zoom / 100 } as CSSProperties}>
          <p className="seat-map__stage">STAGE</p>
          <div className="seat-map__sections">
            {sections.map((section) => {
              const price = formatCartPrice(section.grade.price)
              const available = section.rows.reduce((sum, row) => sum + row.seats.filter((seat) => getSeatState(seat) === 'available').length, 0)

              return (
                <section className="seat-map__section" key={section.id} data-grade={section.grade.id} aria-label={`${section.id}구역 ${section.grade.label}`}>
                  <h3><strong>{section.id}구역 · {section.grade.label}</strong><span>잔여 {available}석</span></h3>
                  {section.rows.map((row) => (
                    <div className="seat-map__row" key={row.label}>
                      <span aria-hidden="true">{row.label}</span>
                      {row.seats.map((seat) => {
                        const state = getSeatState(seat)
                        const disabled = state === 'unavailable' || state === 'cart'
                        const seatDetails = `${seat.label} · ${seat.grade} · ${price}`
                        const label = state === 'cart' ? `${seatDetails} · 장바구니에 담긴 좌석` : disabled ? `${seatDetails} · 선택 불가` : seatDetails

                        return (
                          <button
                            className="seat-map__seat"
                            type="button"
                            key={seat.id}
                            data-state={state}
                            disabled={disabled}
                            aria-label={label}
                            aria-pressed={disabled ? undefined : state === 'selected'}
                            title={label}
                            onClick={() => onToggle(seat)}
                          >
                            {seat.number}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </section>
              )
            })}
          </div>
          <p className="seat-map__entrance">입구</p>
        </div>
      </div>
      <ul className="seat-map__legend" role="list" aria-label="좌석 상태">
        {legend.map(({ state, label }) => (
          <li key={state}>
            <span className="seat-map__seat" data-state={state} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}
