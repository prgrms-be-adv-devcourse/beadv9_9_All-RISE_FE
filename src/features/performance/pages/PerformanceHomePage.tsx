import { useRef, useState } from 'react'
import PerformanceCard from '../components/PerformanceCard'
import PerformanceHero from '../components/PerformanceHero'
import {
  homePerformances,
  partnerVenues,
  performanceCategories,
} from '../data/homePerformances'
import type { CategoryId, HomePerformance } from '../data/homePerformances'
import { getPerformanceDisplayStatus, performanceStatuses } from '../data/performanceStatuses'
import './PerformanceHomePage.css'

type PerformanceSectionProps = {
  id: string
  title: string
  performances: HomePerformance[]
}

function PerformanceSection({ id, title, performances }: PerformanceSectionProps) {
  const headingId = id + '-title'

  return (
    <section className="performance-section" id={id} aria-labelledby={headingId}>
      <div className="performance-section__header">
        <h2 id={headingId}>{title}</h2>
        <span>총 {performances.length}개</span>
      </div>
      {performances.length > 0 ? (
        <div className="performance-grid">
          {performances.map((performance) => (
            <PerformanceCard key={performance.id} performance={performance} />
          ))}
        </div>
      ) : (
        <p className="performance-section__empty">해당 조건에 맞는 공연이 없습니다.</p>
      )}
    </section>
  )
}

export default function PerformanceHomePage() {
  const [category, setCategory] = useState<CategoryId>('all')
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const searchedText = query.trim().toLocaleLowerCase('ko-KR')
  const categoryLabel = performanceCategories.find((item) => item.id === category)?.label

  const performances = homePerformances.filter((performance) => {
    if (category !== 'all' && performance.category !== category) return false

    const label = performanceCategories.find((item) => item.id === performance.category)?.label
    const searchText = [
      performance.title,
      performance.venue,
      performance.date,
      performanceStatuses[performance.status].label,
      performanceStatuses[getPerformanceDisplayStatus(performance.status, performance.seatSales)].label,
      label,
      performance.keywords,
    ].join(' ').toLocaleLowerCase('ko-KR')

    return searchText.includes(searchedText)
  })

  function searchVenue(venue: string) {
    setCategory('all')
    setQuery(venue)
    searchRef.current?.scrollIntoView({ block: 'center' })
    searchRef.current?.focus({ preventScroll: true })
  }

  return (
    <main className="performance-home">
      <PerformanceHero />
      <div className="performance-catalog" id="catalog">
        <div className="performance-categories" role="group" aria-label="공연 카테고리">
          {performanceCategories.map((item) => (
            <button
              className="performance-categories__button"
              type="button"
              key={item.id}
              data-category={item.id}
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              <span className="performance-categories__tile" aria-hidden="true">
                <span className="performance-categories__icon" />
              </span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="performance-search">
          <p className="performance-search__summary" aria-live="polite">
            <strong>{categoryLabel}</strong> · 총 {performances.length}개 공연
          </p>
          <label className="performance-search__box">
            <span className="performance-search__icon" aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              aria-label="공연 검색"
              placeholder="공연명, 팀 이름"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>

        <PerformanceSection
          id="upcoming"
          title="오픈 예정"
          performances={performances.filter((performance) => performance.status === 'upcoming')}
        />
        <PerformanceSection
          id="available"
          title="공연 목록"
          performances={performances.filter((performance) => performance.status !== 'upcoming')}
        />

        <section className="performance-partners" aria-labelledby="performance-partners-title">
          <h2 id="performance-partners-title">파트너 공연장</h2>
          <ul className="performance-partners__list">
            {partnerVenues.map((venue) => (
              <li key={venue.id}>
                <button type="button" data-venue={venue.id} onClick={() => searchVenue(venue.name)}>
                  <strong aria-hidden="true">{venue.mark}</strong>
                  {venue.name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
