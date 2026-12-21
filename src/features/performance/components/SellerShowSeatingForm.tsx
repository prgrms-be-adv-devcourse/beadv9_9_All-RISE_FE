import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { findOverlappingSellerSession, sellerSeatGrades, sellerShowFeeRate, sellerShowVenues } from '../data/sellerShowRegistration'
import type { SellerSeatGrade, SellerSeatingDraft, SellerShowDraft, SellerShowRegistration, SellerZoneInput } from '../data/sellerShowRegistration'
import type { SellerPerformance } from '../data/sellerPerformancePreview'

type SellerShowSeatingFormProps = {
  details: SellerShowDraft
  seating: SellerSeatingDraft
  performances: SellerPerformance[]
  onChange: (seating: SellerSeatingDraft) => void
  onBack: () => void
  onRegister: (registration: SellerShowRegistration) => void
}

function validPrice(price: string) {
  return Number.isSafeInteger(Number(price)) && Number(price) > 0
}

export default function SellerShowSeatingForm({
  details, seating, performances, onChange, onBack, onRegister,
}: SellerShowSeatingFormProps) {
  const [selectedZone, setSelectedZone] = useState('')
  const priceInputs = useRef<(HTMLInputElement | null)[]>([])
  const venue = sellerShowVenues.find(({ id }) => id === seating.venueId) ?? sellerShowVenues[0]
  const pricing = seating.pricing[venue.id] ?? venue.zones.map(({ suggestedGrade }) => ({ grade: suggestedGrade, price: '' }))
  const completed = pricing.filter(({ price }) => validPrice(price)).length
  const existing = performances
    .filter((performance) => performance.venue === venue.name)
    .flatMap(({ schedule, registration }) => registration?.sessions ?? schedule ?? [])
  const overlap = findOverlappingSellerSession(details.sessions, existing)
  const conflict = overlap === -1
    ? ''
    : (overlap + 1) + '회차가 ' + venue.name + '의 다른 회차와 겹쳐요. 회차 시간을 수정하거나 다른 공연장을 선택해 주세요.'

  function changeZone(index: number, change: Partial<SellerZoneInput>) {
    onChange({
      ...seating,
      pricing: {
        ...seating.pricing,
        [venue.id]: pricing.map((zone, zoneIndex) => zoneIndex === index ? { ...zone, ...change } : zone),
      },
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (conflict || completed !== venue.zones.length) return

    onRegister({
      ...details,
      venue: venue.name,
      feeRate: sellerShowFeeRate,
      zones: venue.zones.map(({ name, seats }, index) => ({
        name,
        seats,
        grade: pricing[index].grade,
        price: Number(pricing[index].price),
      })),
    })
  }

  return (
    <form className="seller-registration__form" onSubmit={handleSubmit}>
      <section className="seller-panel seller-registration__panel" aria-labelledby="seller-show-venues-title">
        <h2 id="seller-show-venues-title" className="seller-panel__heading">공연장 선택</h2>
        <div className="seller-registration__venues">
          {sellerShowVenues.map(({ id, name, totalSeats, zones }) => (
            <button
              className="seller-registration__venue"
              type="button"
              key={id}
              aria-pressed={id === venue.id}
              onClick={() => {
                setSelectedZone('')
                onChange({ ...seating, venueId: id })
              }}
            >
              <strong>{name}</strong>
              <span>{totalSeats.toLocaleString('ko-KR')}석 · {zones.length}개 구역</span>
            </button>
          ))}
        </div>
      </section>

      {conflict && <p className="seller-registration__error" role="alert">{conflict}</p>}
      <div className="seller-registration__seating">
        <section className="seller-panel seller-registration__panel" aria-labelledby="seller-show-map-title">
          <div className="seller-registration__heading">
            <h2 id="seller-show-map-title" className="seller-panel__heading">좌석 배치도</h2>
            <p>구역을 선택하면 해당 구역의 가격 입력칸으로 이동해요.</p>
          </div>
          <p className="seller-registration__stage">무대</p>
          <div className="seller-registration__zones">
            {venue.zones.map(({ name, seats }, index) => (
              <button
                className="seller-registration__zone"
                type="button"
                key={name}
                data-grade={pricing[index].grade}
                aria-pressed={selectedZone === name}
                onClick={() => {
                  setSelectedZone(name)
                  priceInputs.current[index]?.focus()
                }}
              >
                <strong>{name}</strong>
                <span>{pricing[index].grade}석 · {seats.toLocaleString('ko-KR')}석</span>
              </button>
            ))}
          </div>
          <ul className="seller-registration__legend" aria-label="등급별 좌석 수">
            {sellerSeatGrades.map((grade) => {
              const total = venue.zones.reduce((seats, zone, index) =>
                pricing[index].grade === grade ? seats + zone.seats : seats, 0)
              return total > 0 && <li key={grade} data-grade={grade}>{grade}석 {total.toLocaleString('ko-KR')}석</li>
            })}
          </ul>
        </section>

        <section className="seller-panel seller-registration__panel" aria-labelledby="seller-show-prices-title">
          <div className="seller-registration__heading">
            <h2 id="seller-show-prices-title" className="seller-panel__heading">구역별 등급·가격</h2>
            <p>모든 구역의 등급과 가격을 정해 주세요.</p>
          </div>
          <table className="seller-registration__pricing" aria-labelledby="seller-show-prices-title">
            <thead>
              <tr><th scope="col">구역</th><th scope="col">좌석</th><th scope="col">등급</th><th scope="col">가격 (원)</th></tr>
            </thead>
            <tbody>
              {venue.zones.map(({ name, seats }, index) => (
                <tr key={name} data-selected={selectedZone === name}>
                  <th scope="row">{name}</th>
                  <td>{seats.toLocaleString('ko-KR')}석</td>
                  <td>
                    <select
                      value={pricing[index].grade}
                      aria-label={name + ' 등급'}
                      onFocus={() => setSelectedZone(name)}
                      onChange={(event) => changeZone(index, { grade: event.currentTarget.value as SellerSeatGrade })}
                    >
                      {sellerSeatGrades.map((grade) => <option key={grade}>{grade}</option>)}
                    </select>
                  </td>
                  <td>
                    <input
                      ref={(input) => { priceInputs.current[index] = input }}
                      aria-label={name + ' 가격'}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={Number.MAX_SAFE_INTEGER}
                      step={1}
                      value={pricing[index].price}
                      onFocus={() => setSelectedZone(name)}
                      onChange={(event) => changeZone(index, { price: event.currentTarget.value })}
                      required
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="seller-registration__totals">
            <strong>총 {venue.totalSeats.toLocaleString('ko-KR')}석</strong>
            <span>{completed} / {venue.zones.length}개 구역 입력 완료</span>
          </p>
        </section>
      </div>

      <div className="seller-registration__actions">
        <button className="seller-registration__secondary" type="button" onClick={onBack}>이전 · 공연 정보</button>
        <p>등록 시 적용되는 판매 수수료율 <strong>{sellerShowFeeRate * 100}%</strong></p>
        <button className="seller-primary" type="submit" disabled={Boolean(conflict)}>공연 등록하기</button>
      </div>
    </form>
  )
}
