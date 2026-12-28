import { useLayoutEffect, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { walletTopUpMethods } from '@/features/payment/data/walletPreview'
import {
  adminWalletChargeLabels,
  adminWalletCharges,
  adminWalletPreviewEnd,
  adminWalletSummary,
  adminWalletTransactionLabels,
  adminWalletTransactions,
} from './adminWalletPreview'
import type { AdminWalletCharge, AdminWalletTransaction, AdminWalletTransactionType } from './adminWalletPreview'
import AdminPagination from './AdminPagination'
import './AdminWalletPage.css'

const periods = {
  today: { label: '오늘', days: 1 },
  week: { label: '최근 7일', days: 7 },
  month: { label: '최근 30일', days: 30 },
} as const
const transactionTypes = ['all', ...Object.keys(adminWalletTransactionLabels)] as ('all' | AdminWalletTransactionType)[]
const msPerDay = 24 * 60 * 60 * 1_000
const compactQuery = '(max-width: 760px), (max-height: 790px)'
const shortDesktopQuery = '(min-width: 1100px) and (max-height: 740px)'
const walletPageSizes = {
  regular: { transactions: 4, charges: 3 },
  compact: { transactions: 3, charges: 2 },
  shortDesktop: { transactions: 2, charges: 2 },
} as const
const numberFormat = new Intl.NumberFormat('ko-KR')
const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Seoul',
})

type WalletFilters = {
  query: string
  period: keyof typeof periods
  type: 'all' | AdminWalletTransactionType
}

type WalletColumn<Row> = {
  label: string
  numeric?: boolean
  render: (row: Row) => ReactNode
}

function subscribeToWalletViewport(listener: () => void) {
  const queries = [window.matchMedia(compactQuery), window.matchMedia(shortDesktopQuery)]
  queries.forEach((query) => query.addEventListener('change', listener))
  return () => queries.forEach((query) => query.removeEventListener('change', listener))
}

function getWalletPageSizes() {
  if (window.matchMedia(shortDesktopQuery).matches) return walletPageSizes.shortDesktop
  return window.matchMedia(compactQuery).matches ? walletPageSizes.compact : walletPageSizes.regular
}

function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g, '')
}

function amountLabel(amount: number) {
  return numberFormat.format(amount) + '원'
}

function WalletTime({ timestamp }: { timestamp: number }) {
  const date = new Date(timestamp)
  return <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
}

const transactionColumns: readonly WalletColumn<AdminWalletTransaction>[] = [
  { label: '시각', render: ({ occurredAt }) => <WalletTime timestamp={occurredAt} /> },
  { label: '회원', render: ({ member }) => member },
  {
    label: '유형',
    render: ({ type }) => <span className="admin-wallet__badge" data-tone={type}>{adminWalletTransactionLabels[type]}</span>,
  },
  {
    label: '금액',
    numeric: true,
    render: ({ amount }) => (
      <strong data-positive={amount > 0 || undefined}>
        {amount < 0 ? '−' : amount > 0 ? '+' : ''}{amountLabel(Math.abs(amount))}
      </strong>
    ),
  },
  { label: '거래 후 잔액', numeric: true, render: ({ balance }) => amountLabel(balance) },
  { label: '원인', render: ({ reason }) => reason },
]

const chargeColumns: readonly WalletColumn<AdminWalletCharge>[] = [
  { label: '회원', render: ({ member }) => member },
  { label: '금액', numeric: true, render: ({ amount }) => amountLabel(amount) },
  { label: '수단', render: ({ method }) => walletTopUpMethods[method] },
  {
    label: '상태',
    render: ({ status, detail }) => (
      <span className="admin-wallet__badge" data-tone={status}>
        {adminWalletChargeLabels[status]}{detail && ' · ' + detail}
      </span>
    ),
  },
  { label: '요청 시각', render: ({ requestedAt }) => <WalletTime timestamp={requestedAt} /> },
]

function WalletTable<Row extends { id: string }>({ title, identifier, columns, rows, page, pageSize, onPageChange, note }: {
  title: string
  identifier: string
  columns: readonly WalletColumn<Row>[]
  rows: readonly Row[]
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  note?: string
}) {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <section className="admin-wallet__panel" aria-label={title}>
      <h2>{title}</h2>
      {visibleRows.length ? (
        <table className="admin-wallet__table" aria-label={title} role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">{identifier}</th>
              {columns.map(({ label, numeric }) => (
                <th scope="col" role="columnheader" data-numeric={numeric} key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {visibleRows.map((row) => (
              <tr role="row" key={row.id}>
                <th scope="row" role="rowheader">{row.id}</th>
                {columns.map(({ label, numeric, render }) => (
                  <td role="cell" data-numeric={numeric} key={label}>
                    <span className="admin-wallet__cell-label" aria-hidden="true">{label}</span>
                    <span>{render(row)}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="admin-wallet__empty" role="status">표시할 {title}이 없어요.</p>}
      <footer className="admin-wallet__panel-footer">
        {note && <p className="admin-wallet__note">{note}</p>}
        <AdminPagination
          label={title + ' 페이지'}
          page={currentPage}
          totalPages={pageCount}
          onPageChange={onPageChange}
        />
      </footer>
    </section>
  )
}

export default function AdminWalletPage() {
  const [filters, setFilters] = useState<WalletFilters>({ query: '', period: 'today', type: 'all' })
  const [transactionPage, setTransactionPage] = useState(1)
  const [chargePage, setChargePage] = useState(1)
  const pageSizes = useSyncExternalStore(subscribeToWalletViewport, getWalletPageSizes, () => walletPageSizes.regular)
  const periodStart = adminWalletPreviewEnd - periods[filters.period].days * msPerDay
  const term = normalizeSearch(filters.query)
  const matching = adminWalletTransactions.filter(({ id, member, reason, reference, occurredAt }) => (
    occurredAt >= periodStart
    && occurredAt < adminWalletPreviewEnd
    && [id, member, reason, reference ?? ''].some((value) => normalizeSearch(value).includes(term))
  ))
  const transactions = filters.type === 'all' ? matching : matching.filter(({ type }) => type === filters.type)

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '예치금 거래 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  function updateFilters(changes: Partial<WalletFilters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setTransactionPage(1)
  }

  return (
    <div className="admin-wallet admin-list-page">
      <header className="admin-wallet__heading">
        <h1>예치금 거래</h1>
        <p>회원의 예치금 변동과 충전 요청 내역을 확인할 수 있어요.</p>
      </header>

      <div className="admin-wallet__content admin-list-page__body admin-list-page__body--tables">
        <dl className="admin-wallet__summary" aria-label="예치금 거래 현황">
          {adminWalletSummary.map(({ label, value, note, tone }) => (
            <div className="admin-wallet__stat" key={label}>
              <dt>{label}</dt>
              <dd className="admin-wallet__stat-value" data-tone={tone}>{value}</dd>
              <dd>{note}</dd>
            </div>
          ))}
        </dl>

        <div className="admin-wallet__filters" role="search" aria-label="거래 이력 검색">
          <div className="admin-wallet__search">
            <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              aria-label="거래번호, 회원, 주문번호 검색"
              placeholder="거래번호, 회원, 주문번호 검색"
              type="search"
              value={filters.query}
              onChange={(event) => updateFilters({ query: event.target.value })}
            />
          </div>

          <label className="admin-wallet__period">
            기간
            <select value={filters.period} onChange={(event) => updateFilters({ period: event.target.value as keyof typeof periods })}>
              {Object.entries(periods).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>

          <div className="admin-wallet__types" role="group" aria-label="거래 유형">
            {transactionTypes.map((type) => (
              <button
                className="admin-wallet__type-filter"
                key={type}
                type="button"
                aria-pressed={filters.type === type}
                onClick={() => updateFilters({ type })}
              >
                {type === 'all' ? '전체' : adminWalletTransactionLabels[type]}
                <span className="admin-wallet__count">
                  {type === 'all' ? matching.length : matching.filter((transaction) => transaction.type === type).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <WalletTable
          title="거래 이력"
          identifier="거래번호"
          columns={transactionColumns}
          rows={transactions}
          page={transactionPage}
          pageSize={pageSizes.transactions}
          onPageChange={setTransactionPage}
        />

        <WalletTable
          title="충전 요청"
          identifier="충전번호"
          columns={chargeColumns}
          rows={adminWalletCharges}
          page={chargePage}
          pageSize={pageSizes.charges}
          onPageChange={setChargePage}
          note="오래 남은 요청은 충전 복구 스케줄러(PAY-12, 선택)가 토스에 조회해 승인 또는 실패 상태를 반영해요."
        />
      </div>
    </div>
  )
}
