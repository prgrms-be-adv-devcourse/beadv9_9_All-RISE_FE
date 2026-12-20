import type { HomePerformance } from '../data/homePerformances'
import type { PerformanceDetailInfo, PerformanceSession } from '../data/performanceDetails'

type BookingState = 'upcoming' | 'available' | 'sold-out' | 'pending'

type PerformanceBookingPanelProps = {
  status: HomePerformance['status']
  startingPrice: number
  details: PerformanceDetailInfo | undefined
  selectedSession: PerformanceSession | undefined
  onSelectSession: (sessionId: string) => void
  onChooseSeats: () => void
}

const priceFormatter = new Intl.NumberFormat('ko-KR')

function getRemainingSeats(session: PerformanceSession) {
  return Object.values(session.remainingByGrade).reduce((total, remaining) => total + remaining, 0)
}

function getBookingState(
  status: HomePerformance['status'],
  remainingSeats: number | undefined,
): BookingState {
  if (status === 'upcoming') return 'upcoming'
  if (status === 'sold-out' || remainingSeats === 0) return 'sold-out'
  return remainingSeats === undefined ? 'pending' : 'available'
}

const bookingLabels = {
  upcoming: '예매 오픈 전입니다',
  available: '좌석 선택하기',
  'sold-out': '이 회차는 매진되었습니다',
  pending: '회차 정보를 준비 중이에요',
}

export default function PerformanceBookingPanel({
  status,
  startingPrice,
  details,
  selectedSession,
  onSelectSession,
  onChooseSeats,
}: PerformanceBookingPanelProps) {
  const sessions = details?.sessions ?? []
  const upcoming = status === 'upcoming'
  const soldOut = status === 'sold-out'
  const bookingState = getBookingState(status, selectedSession && getRemainingSeats(selectedSession))
  const buttonLabel = soldOut ? '이 공연은 매진되었습니다' : bookingLabels[bookingState]
  const hasAvailableSession = sessions.some((session) => getRemainingSeats(session) > 0)

  return (
    <aside className="performance-detail__panel performance-booking" aria-labelledby="performance-booking-title">
      <h2 id="performance-booking-title">회차 선택</h2>
      {sessions.length > 0 && (
        <div className="performance-booking__sessions" role="group" aria-label="공연 회차">
          {sessions.map((session) => {
            const remaining = getRemainingSeats(session)
            const selected = session.id === selectedSession?.id
            const availability = upcoming ? '오픈 전' : soldOut || remaining === 0 ? '매진' : `잔여 ${remaining}석`

            return (
              <button
                className="performance-booking__session"
                type="button"
                key={session.id}
                aria-pressed={selected}
                onClick={() => onSelectSession(session.id)}
              >
                <span className="performance-booking__session-info">
                  <span className="performance-booking__session-number">{session.number}회차</span>
                  <span><strong>{session.dateLabel}</strong> {session.time}</span>
                </span>
                <span className="performance-booking__availability" data-sold-out={availability === '매진' || undefined}>
                  {availability}
                </span>
              </button>
            )
          })}
        </div>
      )}

      <section className="performance-booking__prices" aria-labelledby="performance-seat-prices-title">
        {details && selectedSession ? (
          <>
            <h3 id="performance-seat-prices-title">등급별 가격 · 잔여석</h3>
            <p className="performance-booking__help" aria-live="polite">
              {selectedSession.number}회차 ({selectedSession.dateLabel} {selectedSession.time}) 기준
            </p>
            <table aria-labelledby="performance-seat-prices-title">
              <tbody>
                {details.grades.map((grade) => (
                  <tr key={grade.id}>
                    <th scope="row">{grade.label}</th>
                    <td>{priceFormatter.format(grade.price)}원</td>
                    <td>{upcoming ? '오픈 전' : `${soldOut ? 0 : selectedSession.remainingByGrade[grade.id] ?? 0}석`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <>
            <h3 id="performance-seat-prices-title">예매가</h3>
            <p>{priceFormatter.format(startingPrice)}원부터</p>
          </>
        )}
      </section>

      {upcoming && (
        <div className="performance-booking__opening">
          <span>예매 오픈</span>
          {details ? <time dateTime={details.opensAt.value}>{details.opensAt.label}</time> : <strong>일정 안내 예정</strong>}
        </div>
      )}

      <button
        className="performance-booking__choose"
        type="button"
        disabled={bookingState !== 'available'}
        onClick={onChooseSeats}
      >
        {buttonLabel}
      </button>
      {bookingState === 'sold-out' && (
        <p className="performance-booking__help">
          {hasAvailableSession && !soldOut
            ? '잔여석이 있는 다른 회차를 선택해 주세요.'
            : '취소되거나 선택 시간이 끝난 좌석은 다시 예매할 수 있어요.'}
        </p>
      )}
      {details && (
        <p className="performance-booking__help">
          회차당 1인 {details.sessionSeatLimit}석까지 예매할 수 있어요. 선택한 좌석의 결제 시간은 {details.holdMinutes}분이에요.
        </p>
      )}
    </aside>
  )
}
