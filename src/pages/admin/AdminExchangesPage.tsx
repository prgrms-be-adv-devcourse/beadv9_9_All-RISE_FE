import { useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { formatExchangeDate } from '@/features/ticket/data/exchangePreview'
import { exchangeStatuses } from '@/features/ticket/data/exchangeStatuses'
import AdminCheckIcon from './AdminCheckIcon'
import { adminExchangeFilterLabels, adminExchangeRecords, adminExchangeSummary } from './adminExchangesPreview'
import type { AdminExchangeFilter, AdminExchangeParty, AdminExchangeRecord, AdminExchangeStatus, AdminExchangeStep } from './adminExchangesPreview'
import AdminPagination from './AdminPagination'
import './AdminExchangesPage.css'

const filtersByStatus = Object.keys(adminExchangeFilterLabels) as AdminExchangeFilter[]
const performances = [...new Set(adminExchangeRecords.map((record) => record.performance))]
const shortDesktopQuery = '(min-width: 1100px) and (max-height: 740px)'

function subscribeToShortDesktop(listener: () => void) {
  const media = window.matchMedia(shortDesktopQuery)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

function getPageSize() {
  return window.matchMedia(shortDesktopQuery).matches ? 3 : 4
}

type ExchangeFilters = {
  query: string
  performance: string
  status: AdminExchangeFilter
}

function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g, '')
}

function ExchangeTime({ at }: { at: number }) {
  return <time dateTime={new Date(at).toISOString()}>{formatExchangeDate(at)}</time>
}

function ExchangeBadge({ status }: { status: AdminExchangeStatus }) {
  const { label, tone } = exchangeStatuses[status]
  return <span className="admin-exchanges__badge status-colors" data-status-tone={tone}>{label}</span>
}

function TicketChange({ party }: { party: AdminExchangeParty }) {
  return (
    <div className="admin-exchanges__party">
      <span className="admin-exchanges__tickets">
        <strong>{party.member}</strong>
        <span>{party.before}</span>
        {party.after && <><span>→</span><span>{party.after}</span></>}
      </span>
      {party.beforeSeat && (
        <span className="admin-exchanges__seat">
          {party.beforeSeat}{party.afterSeat && ' → ' + party.afterSeat}
        </span>
      )}
    </div>
  )
}

function exchangeHistory(record: AdminExchangeRecord): readonly AdminExchangeStep[] {
  if (record.history) return record.history

  const { before, after } = record.poster
  const { at, status } = record

  if (after) {
    return [
      { label: '교환 수락 · ' + before + ' 무효', at, status },
      { label: '새 티켓 ' + after + ' 발급', at, status },
    ]
  }

  return [{ label: exchangeStatuses[status].label + ' · ' + before + ' 유지', at, status }]
}

function ExchangeHistory({ record, id }: { record: AdminExchangeRecord; id?: string }) {
  const ticketNumber = record.poster.after ?? record.poster.before
  const steps = exchangeHistory(record)

  return (
    <section className="admin-exchange-history" id={id} tabIndex={id ? 0 : undefined} aria-label={'티켓 이력 ' + ticketNumber}>
      <h2>티켓 이력 <span>· {ticketNumber}</span></h2>
      <ol>
        {steps.map(({ label, at, status }) => (
          <li key={label}>
            <span className="admin-exchange-history__icon status-colors" data-status-tone={exchangeStatuses[status].tone} aria-hidden="true">
              {status === 'completed' ? <AdminCheckIcon /> : status === 'failed' ? '×' : '·'}
            </span>
            <div>
              <strong>{label}</strong>
              <ExchangeTime at={at} />
            </div>
          </li>
        ))}
      </ol>
      {record.status === 'completed' && (
        <p>새 티켓에서 이전 티켓 번호(<code>previous_ticket_id</code>)를 확인할 수 있어요.</p>
      )}
    </section>
  )
}

function ExchangeCard({ record }: { record: AdminExchangeRecord }) {
  return (
    <details className="admin-exchange-card" name="admin-exchange-cards">
      <summary>
        <strong>{record.performance}</strong>
        <ExchangeBadge status={record.status} />
        <span className="admin-exchange-card__meta">
          {record.session} · {record.grade} · <ExchangeTime at={record.at} />
        </span>
      </summary>
      <dl>
        <div><dt>글 등록자</dt><dd><TicketChange party={record.poster} /></dd></div>
        <div>
          <dt>{record.proposer ? '제안자' : '교환 상태'}</dt>
          <dd>{record.proposer ? <TicketChange party={record.proposer} /> : record.note}</dd>
        </div>
      </dl>
      <ExchangeHistory record={record} />
    </details>
  )
}

export default function AdminExchangesPage() {
  const [filters, setFilters] = useState<ExchangeFilters>({ query: '', performance: '', status: 'all' })
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const pageSize = useSyncExternalStore(subscribeToShortDesktop, getPageSize, () => 4)
  const query = normalizeSearch(filters.query)
  const matching = adminExchangeRecords.filter(({ performance, poster, proposer }) => (
    (!filters.performance || performance === filters.performance)
    && [performance, poster.before, poster.after ?? '', proposer?.before ?? '', proposer?.after ?? '']
      .some((value) => normalizeSearch(value).includes(query))
  ))
  const filtered = filters.status === 'all' ? matching : matching.filter((record) => record.status === filters.status)
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const pageRecords = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const selected = pageRecords.find((record) => record.id === selectedId) ?? pageRecords[0]

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '교환 내역 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  function updateFilters(changes: Partial<ExchangeFilters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setPage(1)
  }

  return (
    <div className="admin-exchanges admin-list-page">
      <header className="admin-exchanges__heading">
        <h1>교환 내역</h1>
        <p>좌석 교환 기록과 기존 티켓 무효, 새 티켓 발급을 함께 확인할 수 있어요.</p>
      </header>

      <div className="admin-exchanges__content admin-list-page__body">
        <dl className="admin-exchanges__summary" aria-label="교환 현황">
          {adminExchangeSummary.map(({ title, value, note }) => (
            <div className="admin-exchanges__stat" key={title}>
              <dt>{title}</dt>
              <dd className="admin-exchanges__stat-value">{value}</dd>
              <dd>{note}</dd>
            </div>
          ))}
        </dl>

        <div className="admin-exchanges__filters" role="search" aria-label="교환 내역 검색">
          <div className="admin-exchanges__search">
            <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              aria-label="티켓번호, 공연 검색"
              placeholder="티켓번호, 공연 검색"
              type="search"
              value={filters.query}
              onChange={(event) => updateFilters({ query: event.target.value })}
            />
          </div>
          <label className="admin-exchanges__performance">
            공연
            <select value={filters.performance} onChange={(event) => updateFilters({ performance: event.target.value })}>
              <option value="">전체</option>
              {performances.map((performance) => <option key={performance} value={performance}>{performance}</option>)}
            </select>
          </label>
          <div className="admin-exchanges__statuses" role="group" aria-label="교환 상태">
            {filtersByStatus.map((status) => (
              <button
                className="admin-exchanges__status-filter"
                key={status}
                type="button"
                aria-pressed={filters.status === status}
                onClick={() => updateFilters({ status })}
              >
                {adminExchangeFilterLabels[status]}
                <span className="admin-exchanges__count">
                  {status === 'all' ? matching.length : matching.filter((record) => record.status === status).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <section className="admin-exchanges__list" aria-label="교환 내역 목록">
          {pageRecords.length ? (
            <>
              <table className="admin-exchanges__table" aria-label="교환 내역">
                <thead>
                  <tr>
                    <th scope="col">교환 시각</th>
                    <th scope="col">공연 · 회차</th>
                    <th scope="col">등급</th>
                    <th scope="col">글 등록자 (기존 → 새 티켓)</th>
                    <th scope="col">제안자 (기존 → 새 티켓)</th>
                    <th scope="col">결과</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRecords.map((record) => (
                    <tr key={record.id} data-selected={record.id === selected?.id || undefined}>
                      <td><ExchangeTime at={record.at} /></td>
                      <td>
                        <button
                          className="admin-exchanges__select"
                          type="button"
                          aria-pressed={record.id === selected?.id}
                          aria-controls="admin-exchange-history"
                          onClick={() => setSelectedId(record.id)}
                        >
                          <strong>{record.performance}</strong> · {record.session}
                        </button>
                      </td>
                      <td>{record.grade}</td>
                      <td><TicketChange party={record.poster} /></td>
                      <td>{record.proposer ? <TicketChange party={record.proposer} /> : <span className="admin-exchanges__seat">{record.note}</span>}</td>
                      <td><ExchangeBadge status={record.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <ul className="admin-exchanges__cards" aria-label="교환 내역">
                {pageRecords.map((record) => <li key={record.id}><ExchangeCard record={record} /></li>)}
              </ul>
            </>
          ) : <p className="admin-exchanges__empty" role="status">검색 조건에 맞는 교환 내역이 없어요.</p>}

          <AdminPagination
            label={'교환 내역 페이지'}
            page={currentPage}
            totalPages={pageCount}
            onPageChange={setPage}
          />
        </section>

        {selected && <ExchangeHistory id="admin-exchange-history" key={selected.id} record={selected} />}
      </div>
    </div>
  )
}
