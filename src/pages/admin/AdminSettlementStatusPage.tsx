import { useId, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import type { PropsWithChildren } from 'react'
import { Link, useOutletContext } from 'react-router'
import { payoutStatuses, settlementStatuses } from '@/features/settlement/data/settlementStatuses'
import AdminPagination from './AdminPagination'
import { archivedSettlementStatements, summarizeSettlementsBySeller } from './adminSettlementStatusPreview'
import type { AdminSettlementRunPreview, SettlementStatement } from './useAdminSettlementRunPreview'
import './AdminSettlementStatusPage.css'

const statementColumns = [
  { label: '정산 월' }, { label: '판매자' }, { label: '공연' },
  { label: '판매 금액', numeric: true }, { label: '수수료', numeric: true }, { label: '지급 금액', numeric: true },
  { label: '정산' }, { label: '지급' }, { label: '지급일' },
]
const sellerColumns = [
  { label: '판매자' }, { label: '정산서', numeric: true }, { label: '지급 금액', numeric: true }, { label: '미지급', numeric: true },
]
const statusFilters = [
  { value: 'all', label: '전체' },
  { value: 'pending', label: settlementStatuses.pending.label },
  { value: 'settled', label: settlementStatuses.settled.label },
  { value: 'failed', label: payoutStatuses.failed.label },
] as const
const compactQuery = '(max-width: 760px), (min-width: 1100px) and (max-height: 790px)'
const regularStatementPageSize = 5
const sellerPageSize = 3
const numberFormat = new Intl.NumberFormat('ko-KR')
const dateFormat = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul',
})

type StatusFilter = typeof statusFilters[number]['value']
type Filters = { month: string; seller: string; status: StatusFilter }
type TableColumn = { label: string; numeric?: boolean }

function subscribeToStatusViewport(listener: () => void) {
  const query = window.matchMedia(compactQuery)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

function getStatementPageSize() {
  return window.matchMedia(compactQuery).matches ? 3 : regularStatementPageSize
}

function amountLabel(value: number) {
  return numberFormat.format(value) + '원'
}

function monthLabel(value: string) {
  const [year, month] = value.split('-')
  return year + '년 ' + Number(month) + '월'
}

function dateLabel(value: string) {
  return dateFormat.format(new Date(value)).replaceAll('-', '.')
}

function matchesStatus({ payout }: SettlementStatement, status: StatusFilter) {
  if (status === 'all') return true
  if (status === 'settled') return payout !== 'pending'
  return payout === status
}

function sumPayouts(statements: readonly SettlementStatement[]) {
  return statements.reduce((total, { amount }) => total + amount, 0)
}

function SettlementTable({ title, columns, children }: PropsWithChildren<{ title: string; columns: readonly TableColumn[] }>) {
  return (
    <table className="admin-settlement-status__table" role="table" aria-label={title}>
      <thead role="rowgroup">
        <tr role="row">
          {columns.map(({ label, numeric }) => (
            <th key={label} scope="col" data-numeric={numeric || undefined} role="columnheader">{label}</th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">{children}</tbody>
    </table>
  )
}

function SettlementCell({ label, numeric, children }: PropsWithChildren<{ label: string; numeric?: boolean }>) {
  return (
    <td data-numeric={numeric || undefined} role="cell">
      <span className="admin-settlement-status__mobile-label" aria-hidden="true">{label}</span>
      <div className="admin-settlement-status__cell-value">{children}</div>
    </td>
  )
}

function SettlementFailureReason({ performance, reason }: { performance: string; reason?: string }) {
  const popoverId = useId()
  const titleId = popoverId + '-title'
  const badgeAnchor = '--settlement-failure-' + popoverId.replace(/[^a-zA-Z0-9_-]/g, '-')

  return (
    <>
      <button
        className="admin-settlement-status__reason-trigger"
        type="button"
        popoverTarget={popoverId}
      >
        <span className="admin-settlement-status__badge status-colors" data-status-tone={payoutStatuses.failed.tone} style={{ anchorName: badgeAnchor }}>
          {payoutStatuses.failed.label}
        </span>
        <span className="admin-settlement-status__reason-hint">사유 보기</span>
      </button>
      <div
        className="admin-settlement-status__reason-popover"
        id={popoverId}
        popover="auto"
        role="group"
        aria-labelledby={titleId}
        style={{ positionAnchor: badgeAnchor }}
      >
        <div className="admin-settlement-status__reason-heading">
          <strong id={titleId}>{performance} 지급 실패</strong>
          <button type="button" popoverTarget={popoverId} popoverTargetAction="hide" aria-label="실패 사유 닫기">×</button>
        </div>
        <p className="admin-settlement-status__failure-message">{reason || '등록된 실패 사유가 없어요.'}</p>
        <p className="admin-settlement-status__retry-guide">
          <Link to="/admin/settlements/run">정산 실행 화면</Link>에서 실패 건만 같은 지급 번호로 재실행할 수 있어요(STL-14).
        </p>
      </div>
    </>
  )
}

export default function AdminSettlementStatusPage() {
  const { settlementRun } = useOutletContext<{ settlementRun: AdminSettlementRunPreview }>()
  const [filters, setFilters] = useState<Filters>({ month: 'all', seller: 'all', status: 'all' })
  const [statementPage, setStatementPage] = useState(1)
  const [sellerPage, setSellerPage] = useState(1)
  const statementPageSize = useSyncExternalStore(subscribeToStatusViewport, getStatementPageSize, () => regularStatementPageSize)
  const statements = [...settlementRun.statements, ...archivedSettlementStatements]
    .sort((left, right) => right.month.localeCompare(left.month))
  const months = [...new Set(statements.map(({ month }) => month))]
  const sellers = [...new Set(statements.map(({ seller }) => seller))]
  const withinScope = statements.filter(({ month, seller }) => (
    (filters.month === 'all' || filters.month === month) && (filters.seller === 'all' || filters.seller === seller)
  ))
  const matchingStatements = withinScope.filter((statement) => matchesStatus(statement, filters.status))
  const sellerTotals = summarizeSettlementsBySeller(matchingStatements)
  const statementPageCount = Math.max(1, Math.ceil(matchingStatements.length / statementPageSize))
  const sellerPageCount = Math.max(1, Math.ceil(sellerTotals.length / sellerPageSize))
  const currentStatementPage = Math.min(statementPage, statementPageCount)
  const currentSellerPage = Math.min(sellerPage, sellerPageCount)
  const visibleStatements = matchingStatements.slice((currentStatementPage - 1) * statementPageSize, currentStatementPage * statementPageSize)
  const visibleSellers = sellerTotals.slice((currentSellerPage - 1) * sellerPageSize, currentSellerPage * sellerPageSize)

  const paid = statements.filter(({ payout }) => payout === 'paid')
  const pending = statements.filter(({ payout }) => payout === 'pending')
  const failed = statements.filter(({ payout }) => payout === 'failed')
  const nextPayout = pending.map(({ payoutDate }) => payoutDate).sort()[0]
  const metrics = [
    { label: '누적 지급 완료', amount: sumPayouts(paid), detail: '정산서 ' + paid.length + '건', tone: 'paid' },
    { label: '지급 대기', amount: sumPayouts(pending), detail: nextPayout ? dateLabel(nextPayout) + ' 지급' : '0건', tone: 'pending' },
    { label: '지급 실패', amount: sumPayouts(failed), detail: failed.length ? failed.length + '건 · 재실행 필요' : '0건', tone: 'failed' },
    { label: '누적 수수료', amount: statements.reduce((total, { fee }) => total + fee, 0), detail: '플랫폼 수익' },
  ]

  function changeFilters(changes: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setStatementPage(1)
    setSellerPage(1)
  }

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '정산 현황 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  return (
    <div className="admin-settlement-status admin-list-page">
      <header className="admin-settlement-status__heading">
        <div>
          <h1>정산 현황</h1>
          <p>월별·판매자별 정산서와 지급 상태를 확인할 수 있어요.</p>
        </div>
        <Link className="admin-settlement-status__run-link" to="/admin/settlements/run">정산 실행으로</Link>
      </header>

      <div className="admin-settlement-status__content admin-list-page__body">
        <dl className="admin-settlement-status__metrics" aria-label="전체 정산 현황">
          {metrics.map(({ label, amount, detail, tone }) => (
            <div className="admin-settlement-status__metric" key={label}>
              <dt>{label}</dt>
              <dd data-tone={tone}>{amountLabel(amount)}</dd>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>

        <div className="admin-settlement-status__filters" role="group" aria-label="정산 조건">
          <label className="admin-settlement-status__select">
            <span>정산 월</span>
            <select value={filters.month} onChange={(event) => changeFilters({ month: event.target.value })}>
              <option value="all">전체</option>
              {months.map((month) => <option key={month} value={month}>{monthLabel(month)}</option>)}
            </select>
          </label>
          <label className="admin-settlement-status__select">
            <span>판매자</span>
            <select value={filters.seller} onChange={(event) => changeFilters({ seller: event.target.value })}>
              <option value="all">전체</option>
              {sellers.map((seller) => <option key={seller} value={seller}>{seller}</option>)}
            </select>
          </label>
          <div className="admin-settlement-status__states" role="group" aria-label="정산 상태">
            {statusFilters.map(({ value, label }) => (
              <button
                type="button"
                className="admin-settlement-status__status-filter"
                key={value}
                aria-pressed={filters.status === value}
                onClick={() => changeFilters({ status: value })}
              >
                {label}
                <span>{withinScope.filter((statement) => matchesStatus(statement, value)).length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="admin-settlement-status__panels">
          <section className="admin-settlement-status__panel" aria-labelledby="admin-settlement-status-statements">
            <h2 id="admin-settlement-status-statements">정산서</h2>
            <div className="admin-settlement-status__table-body">
              {visibleStatements.length ? (
                <SettlementTable title="정산서" columns={statementColumns}>
                  {visibleStatements.map(({ id, month, seller, performance, sales, fee, amount, payout, payoutDate, failureReason }) => (
                    <tr key={id} role="row">
                      <th scope="row" role="rowheader">{monthLabel(month)}</th>
                      <SettlementCell label="판매자">{seller}</SettlementCell>
                      <SettlementCell label="공연"><strong>{performance}</strong></SettlementCell>
                      <SettlementCell label="판매 금액" numeric>{amountLabel(sales)}</SettlementCell>
                      <SettlementCell label="수수료" numeric>{amountLabel(fee)}</SettlementCell>
                      <SettlementCell label="지급 금액" numeric>{amountLabel(amount)}</SettlementCell>
                      <SettlementCell label="정산">
                        <span className="admin-settlement-status__badge status-colors" data-status-tone={payoutStatuses[payout].settlement.tone}>
                          {payoutStatuses[payout].settlement.label}
                        </span>
                      </SettlementCell>
                      <SettlementCell label="지급">
                        {payout === 'failed' ? (
                          <SettlementFailureReason performance={performance} reason={failureReason} />
                        ) : (
                          <span className="admin-settlement-status__badge status-colors" data-status-tone={payoutStatuses[payout].tone}>
                            {payoutStatuses[payout].label}
                          </span>
                        )}
                      </SettlementCell>
                      <SettlementCell label="지급일"><time dateTime={payoutDate}>{dateLabel(payoutDate)}</time></SettlementCell>
                    </tr>
                  ))}
                </SettlementTable>
              ) : <p className="admin-settlement-status__empty" role="status">조건에 맞는 정산서가 없어요.</p>}
            </div>
            <AdminPagination
              label="정산서 페이지"
              page={currentStatementPage}
              totalPages={statementPageCount}
              onPageChange={setStatementPage}
            />
          </section>

          <section className="admin-settlement-status__panel" aria-labelledby="admin-settlement-status-sellers">
            <h2 id="admin-settlement-status-sellers">판매자별</h2>
            <div className="admin-settlement-status__table-body">
              {visibleSellers.length ? (
                <SettlementTable title="판매자별 정산" columns={sellerColumns}>
                  {visibleSellers.map(({ seller, count, amount, unpaid }) => (
                    <tr key={seller} role="row">
                      <th scope="row" role="rowheader">{seller}</th>
                      <SettlementCell label="정산서" numeric>{count}</SettlementCell>
                      <SettlementCell label="지급 금액" numeric>{amountLabel(amount)}</SettlementCell>
                      <SettlementCell label="미지급" numeric>{amountLabel(unpaid)}</SettlementCell>
                    </tr>
                  ))}
                </SettlementTable>
              ) : <p className="admin-settlement-status__empty" role="status">조건에 맞는 판매자가 없어요.</p>}
            </div>
            <AdminPagination
              label="판매자별 정산 페이지"
              page={currentSellerPage}
              totalPages={sellerPageCount}
              onPageChange={setSellerPage}
            />
          </section>
        </div>
      </div>
    </div>
  )
}
