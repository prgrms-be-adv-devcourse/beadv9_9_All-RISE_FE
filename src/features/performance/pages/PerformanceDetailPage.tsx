import { useLayoutEffect } from 'react'
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router'
import type { SiteRouteContext } from '@/App'
import PerformanceBookingPanel from '../components/PerformanceBookingPanel'
import { homePerformances, performanceCategories } from '../data/homePerformances'
import { performanceDetails } from '../data/performanceDetails'
import { getPerformanceDisplayStatus, performanceStatuses } from '../data/performanceStatuses'
import './PerformanceDetailPage.css'

export default function PerformanceDetailPage() {
  const { performanceId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { account, onOpenLogin } = useOutletContext<SiteRouteContext>()
  const navigate = useNavigate()
  const performance = homePerformances.find((entry) => entry.id === performanceId)

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = performance ? `${performance.title} | Zari` : '공연 정보 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [performance])

  if (!performance) {
    const preview = searchParams.get('preview')
    const search = preview ? new URLSearchParams({ preview }).toString() : ''

    return (
      <main className="performance-detail">
        <div className="performance-detail__empty performance-detail__panel">
          <h1>공연 정보를 찾을 수 없어요.</h1>
          <Link to={{ pathname: '/', search }}>공연 목록으로 이동</Link>
        </div>
      </main>
    )
  }

  const details = performanceDetails[performance.id]
  const upcomingPreview = import.meta.env.DEV && performance.id === 'winter-live' && searchParams.get('previewStatus') === 'upcoming'
  const status = upcomingPreview ? 'upcoming' : performance.status
  const displayStatus = performanceStatuses[getPerformanceDisplayStatus(status, performance.seatSales)]
  const category = performanceCategories.find((entry) => entry.id === performance.category)?.label
  const sessionId = searchParams.get('session')
  const selectedSession = details?.sessions.find((session) => session.id === sessionId) ?? details?.sessions[0]
  const information = [
    ['공연장', performance.venue],
    ['공연 기간', details ? `${performance.date} (${details.sessions.length}회)` : performance.date],
    ['관람 시간', details?.runtime],
    ['관람 등급', details?.ageRating],
    ['출연', details?.cast],
    ['주최·주관', details?.organizer],
  ]
  const seller = details?.seller
  const seatSelectionPath = `/performances/${performance.id}/seats`

  function selectSession(id: string) {
    const next = new URLSearchParams(searchParams)
    next.set('session', id)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  function chooseSeats() {
    if (!account) {
      onOpenLogin()
      return
    }
    if (!selectedSession) return

    const next = new URLSearchParams(searchParams)
    next.set('session', selectedSession.id)
    void navigate({ pathname: seatSelectionPath, search: next.toString() })
  }

  return (
    <main className="performance-detail">
      <div className="performance-detail__layout">
        <section className="performance-detail__overview" aria-labelledby="performance-title">
          <img
            className="performance-detail__poster"
            src={performance.poster}
            alt={`${performance.title} 포스터`}
            width={300}
            height={400}
          />
          <div className="performance-detail__information">
            <span className="performance-detail__status status-colors" data-status-tone={displayStatus.tone}>
              {displayStatus.label} · {category}
            </span>
            <h1 id="performance-title">{performance.title}</h1>
            <dl className="performance-detail__facts">
              {information.map(([label, value]) => value && (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {details?.exchangeAvailable && (
              <p className="performance-detail__exchange">
                <strong>좌석 교환 가능</strong>
                <span>예매 후 같은 회차·같은 등급 좌석과 교환할 수 있어요.</span>
              </p>
            )}
          </div>
        </section>

        <PerformanceBookingPanel
          status={status}
          startingPrice={performance.startingPrice}
          details={details}
          selectedSession={selectedSession}
          onSelectSession={selectSession}
          onChooseSeats={chooseSeats}
        />

        <div className="performance-detail__sections">
          <section className="performance-detail__panel performance-detail__description" aria-labelledby="performance-description-title">
            <h2 id="performance-description-title">공연 소개</h2>
            <p>{details?.description ?? '공연 소개를 준비 중이에요.'}</p>
            {details && (
              <>
                <h3>관람 유의사항</h3>
                <p>공연 시작 2일 전까지 예매를 취소할 수 있어요. 교환한 티켓의 예매 취소는 제한돼요.</p>
              </>
            )}
          </section>
          {seller && (
            <section className="performance-detail__panel performance-detail__seller" aria-labelledby="performance-seller-title">
              <h2 id="performance-seller-title">판매자 정보</h2>
              <dl className="performance-detail__facts">
                <div><dt>상호</dt><dd>{seller.name}</dd></div>
                <div><dt>대표자</dt><dd>{seller.representative}</dd></div>
                <div><dt>사업자번호</dt><dd>{seller.businessNumber}</dd></div>
                <div><dt>통신판매업</dt><dd>{seller.commerceNumber}</dd></div>
                <div><dt>주소</dt><dd>{seller.address}</dd></div>
                <div><dt>연락처</dt><dd>{seller.contact}</dd></div>
              </dl>
            </section>
          )}
        </div>
      </div>
    </main>
  )
}
