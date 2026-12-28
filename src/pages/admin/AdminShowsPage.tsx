import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/components/common/useToast'
import { adminShowCategories, adminShowStatusLabels, adminShowsPreview } from '@/features/performance/data/adminShowsPreview'
import type { AdminShowCategory, AdminShowPreview, AdminShowStatus } from '@/features/performance/data/adminShowsPreview'
import { homePerformances } from '@/features/performance/data/homePerformances'
import { performanceDetails } from '@/features/performance/data/performanceDetails'
import AdminPagination from './AdminPagination'
import './AdminShowsPage.css'

const statuses = ['all', 'upcoming', 'available', 'sold-out', 'booking-closed', 'ended'] as const
const showsPerPage = 8
const publicShowIds = new Set(homePerformances.map(({ id }) => id))

type ShowFilters = {
  query: string
  category: AdminShowCategory
  status: (typeof statuses)[number]
}

function seatCount(soldSeats: number, totalSeats: number) {
  return `${soldSeats.toLocaleString('ko-KR')} / ${totalSeats.toLocaleString('ko-KR')}`
}

function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g, '')
}

function ShowStatus({ status, nearlySoldOut = false }: {
  status: AdminShowStatus
  nearlySoldOut?: boolean
}) {
  return (
    <span className="admin-shows__badge" data-status={nearlySoldOut ? 'nearly-sold-out' : status}>
      {nearlySoldOut ? '매진 임박' : adminShowStatusLabels[status]}
    </span>
  )
}

function ShowStatusBadge({ show }: { show: AdminShowPreview }) {
  const nearlySoldOut = show.status === 'available' && show.totalSeats > 0 && show.soldSeats / show.totalSeats >= 0.9
  return <ShowStatus status={show.status} nearlySoldOut={nearlySoldOut} />
}

function AdminShowDetail({ show }: { show: AdminShowPreview }) {
  const { showAlert } = useToast()
  const info = performanceDetails[show.id]
  const category = adminShowCategories.find(({ id }) => id === show.category)?.label
  const venue = show.venueSectionCount ? `${show.venue} · ${show.venueSectionCount}구역` : show.venue
  const facts = [
    ['판매자', info ? `${info.seller.name} (${info.seller.representative})` : show.seller],
    ['카테고리', [category, info?.ageRating, info?.runtime].filter(Boolean).join(' · ')],
    ['공연장', venue],
    ['1인 한도', info ? `회차당 ${info.sessionSeatLimit}석` : '—'],
    ['수수료율', `${show.feePercent}% (등록 시점 저장)`],
    ['등록', show.registeredAt ? <time dateTime={show.registeredAt}>{show.registeredAt.replaceAll('-', '.')}</time> : '—'],
  ] as const

  return (
    <article className="admin-show-detail">
      <header className="admin-show-detail__heading">
        <h2>{show.title}</h2>
        <ShowStatusBadge show={show} />
      </header>

      <dl className="admin-show-detail__facts">
        {facts.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>

      <section className="admin-show-detail__section" aria-label="회차별 현황">
        <h3>회차별 현황</h3>
        {show.sessions?.length ? (
          <ul className="admin-show-detail__sessions">
            {show.sessions.map((session) => (
              <li key={session.id}>
                <div className="admin-show-detail__session-heading">
                  <strong>{session.label}</strong>
                  <ShowStatus status={session.status} />
                </div>
                <div className="admin-show-detail__session-info">
                  {session.bookingPeriod && <span>예매 {session.bookingPeriod}</span>}
                  <span>판매 {seatCount(session.soldSeats, session.totalSeats)}석</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>총 {show.sessionCount}회 · 판매 {seatCount(show.soldSeats, show.totalSeats)}석</p>
        )}
      </section>

      {show.exchange && (
        <section className="admin-show-detail__section" aria-label="교환 현황">
          <h3>교환</h3>
          <p>진행 중 글 {show.exchange.open}개 · 교환 완료 {show.exchange.completed}건</p>
        </section>
      )}

      <div className="admin-show-detail__actions">
        {publicShowIds.has(show.id) && (
          <Link to={`/performances/${show.id}`}>서비스 화면에서 보기</Link>
        )}
        <button
          className="admin-show-detail__cancel"
          type="button"
          onClick={() => void showAlert({ title: '공연 취소 기능을 준비 중이에요.' })}
        >
          공연 취소
        </button>
      </div>
    </article>
  )
}

export default function AdminShowsPage() {
  const [filters, setFilters] = useState<ShowFilters>({ query: '', category: 'all', status: 'all' })
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string>()
  const listRef = useRef<HTMLElement>(null)
  const detailRef = useRef<HTMLElement>(null)
  const query = normalizeSearch(filters.query)
  const matchingShows = adminShowsPreview.filter((show) => (
    (filters.category === 'all' || show.category === filters.category)
    && [show.title, show.seller, show.venue, performanceDetails[show.id]?.seller.name ?? '']
      .some((value) => normalizeSearch(value).includes(query))
  ))
  const shows = filters.status === 'all' ? matchingShows : matchingShows.filter((show) => show.status === filters.status)
  const totalPages = Math.max(1, Math.ceil(shows.length / showsPerPage))
  const pageShows = shows.slice((page - 1) * showsPerPage, page * showsPerPage)
  const selected = pageShows.find((show) => show.id === selectedId) ?? pageShows[0]

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '공연 목록 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  function updateFilters(changes: Partial<ShowFilters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setPage(1)
  }

  function changePage(nextPage: number) {
    setPage(nextPage)
    setSelectedId(undefined)
    listRef.current?.scrollIntoView({ behavior: 'instant', block: 'nearest' })
  }

  function selectShow(id: string) {
    setSelectedId(id)
    const list = listRef.current
    const detail = detailRef.current
    if (list && detail && detail.getBoundingClientRect().top > list.getBoundingClientRect().top) {
      detail.focus({ preventScroll: true })
      detail.scrollIntoView({ behavior: 'instant', block: 'start' })
    }
  }

  return (
    <div className="admin-shows admin-list-page">
      <header className="admin-shows__heading">
        <h1>공연 목록</h1>
        <p>등록된 공연과 회차별 판매 현황을 확인할 수 있어요.</p>
      </header>

      <div className="admin-shows__body admin-list-page__body">
        <div className="admin-shows__list-column">
          <div className="admin-shows__filters" role="search" aria-label="공연 목록 검색">
            <p className="admin-shows__filter-results" role="status">총 {shows.length.toLocaleString('ko-KR')}건</p>
            <div className="admin-shows__search-input">
              <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                aria-label="공연 검색"
                placeholder="공연명, 판매자, 공연장 검색"
                type="search"
                value={filters.query}
                onChange={(event) => updateFilters({ query: event.target.value })}
              />
            </div>
            <label className="admin-shows__category">
              카테고리
              <select
                value={filters.category}
                onChange={(event) => {
                  const category = adminShowCategories.find(({ id }) => id === event.target.value)
                  if (category) updateFilters({ category: category.id })
                }}
              >
                {adminShowCategories.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
              </select>
            </label>
            <div className="admin-shows__status-options" role="group" aria-label="판매 상태">
              {statuses.map((status) => (
                <button
                  className="admin-shows__status-filter"
                  key={status}
                  type="button"
                  aria-pressed={filters.status === status}
                  onClick={() => updateFilters({ status })}
                >
                  {status === 'all' ? '전체' : adminShowStatusLabels[status]}
                  <span>{status === 'all' ? matchingShows.length : matchingShows.filter((show) => show.status === status).length}</span>
                </button>
              ))}
            </div>
          </div>

          {selected ? (
            <section className="admin-shows__list-panel" aria-label="공연 목록" ref={listRef}>
              <div className="admin-shows__table-panel">
                <table className="admin-shows__table" aria-label="공연 목록">
                  <thead>
                    <tr>
                      <th scope="col">공연</th>
                      <th scope="col">판매자</th>
                      <th scope="col">공연장</th>
                      <th scope="col">회차</th>
                      <th scope="col">판매 좌석</th>
                      <th scope="col">판매 금액</th>
                      <th scope="col">상태</th>
                      <th scope="col">수수료율</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageShows.map((show) => (
                      <tr key={show.id} data-selected={show.id === selected.id || undefined}>
                        <th scope="row">
                          <button
                            className="admin-shows__select-show"
                            type="button"
                            aria-pressed={show.id === selected.id}
                            aria-controls="admin-show-detail"
                            onClick={() => selectShow(show.id)}
                          >
                            {show.title}
                          </button>
                        </th>
                        <td>{show.seller}</td>
                        <td>{show.venue}</td>
                        <td>{show.sessionCount}</td>
                        <td>{seatCount(show.soldSeats, show.totalSeats)}</td>
                        <td>{show.salesAmount.toLocaleString('ko-KR')}원</td>
                        <td><ShowStatusBadge show={show} /></td>
                        <td>{show.feePercent}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="admin-shows__cards">
                {pageShows.map((show) => (
                  <li key={show.id}>
                    <details className="admin-show-card" name="admin-show-card">
                      <summary>
                        <strong>{show.title}</strong>
                        <ShowStatusBadge show={show} />
                        <span className="admin-show-card__meta">{show.seller} · {show.venue} · {show.sessionCount}회</span>
                      </summary>
                      <AdminShowDetail show={show} />
                    </details>
                  </li>
                ))}
              </ul>

              <AdminPagination
                className="admin-shows__pagination"
                label={'공연 목록 페이지'}
                page={page}
                totalPages={totalPages}
                onPageChange={changePage}
              />
            </section>
          ) : (
            <p className="admin-shows__empty">검색 조건에 맞는 공연이 없어요.</p>
          )}
        </div>

        {selected && (
          <aside
            className="admin-shows__detail-panel"
            id="admin-show-detail"
            aria-label="선택한 공연 상세"
            tabIndex={-1}
            ref={detailRef}
          >
            <AdminShowDetail show={selected} />
          </aside>
        )}
      </div>
    </div>
  )
}
