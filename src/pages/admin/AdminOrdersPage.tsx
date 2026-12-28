import { useLayoutEffect, useRef, useState } from 'react'
import { orderStatuses } from '@/features/order/data/orderStatuses'
import AdminCheckIcon from './AdminCheckIcon'
import { adminOrderPreviewDate, adminOrdersPreview, adminOrderSummary } from './adminOrdersPreview'
import type { AdminOrderPreview, AdminOrderStatus, AdminOrderStep } from './adminOrdersPreview'
import AdminPagination from './AdminPagination'
import './AdminOrdersPage.css'

const periods = [
  { value: 'today', label: '오늘', days: 1 },
  { value: 'week', label: '최근 7일', days: 7 },
  { value: 'month', label: '최근 30일', days: 30 },
] as const

const statuses = ['all', ...Object.keys(orderStatuses)] as ('all' | AdminOrderStatus)[]
const pageSize = 8
const previewEnd = Date.parse(adminOrderPreviewDate)
const dayMs = 24 * 60 * 60 * 1_000
const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Seoul',
})

const stepIcons = { complete: <AdminCheckIcon />, failed: '×', waiting: '·' }
const stepStateLabels = { complete: '완료', failed: '실패', waiting: '대기' }
const orderResult: Record<AdminOrderStatus, AdminOrderStep> = {
  pending: { label: '예치금 결제 대기', state: 'waiting' },
  paying: { label: '예치금 결제 진행 중', state: 'waiting' },
  paid: { label: '예치금 결제 완료', state: 'complete' },
  failed: { label: '결제 실패', state: 'failed' },
  expired: { label: '좌석 선점 만료', state: 'failed' },
  cancelled: { label: '주문 취소 완료', state: 'complete' },
  compensation: { label: '예치금 환불 재시도 대기', state: 'waiting' },
}

type OrderFilters = {
  query: string
  period: (typeof periods)[number]['value']
  status: 'all' | AdminOrderStatus
}

function amountLabel(amount: number) {
  return amount.toLocaleString('ko-KR') + '원'
}

function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g, '')
}

function OrderStatus({ status }: { status: AdminOrderStatus }) {
  const { label, tone } = orderStatuses[status]
  return <span className="admin-orders__badge status-colors" data-status-tone={tone}>{label}</span>
}

function OrderTime({ value }: { value: string }) {
  return <time dateTime={value}>{timeFormat.format(new Date(value))}</time>
}

function OrderDetail({ order }: { order: AdminOrderPreview }) {
  const steps = order.steps ?? [
    { label: '주문 생성 · 금액 확정', state: 'complete' as const },
    orderResult[order.status],
  ]

  return (
    <article className="admin-order-detail">
      <header className="admin-order-detail__heading">
        <h2>{order.id}</h2>
        <OrderStatus status={order.status} />
      </header>

      <dl className="admin-order-detail__facts">
        <div><dt>회원</dt><dd>{order.member}{order.memberId && ' (' + order.memberId + ')'}</dd></div>
        <div><dt>공연</dt><dd>{order.performance}{order.session && ' · ' + order.session}</dd></div>
        <div><dt>좌석</dt><dd>{order.seatLabel ?? order.seats + '석'}</dd></div>
        <div><dt>금액</dt><dd>{amountLabel(order.amount)}</dd></div>
      </dl>

      <section className="admin-order-detail__history" aria-label="결제 진행 기록">
        <h3>결제 진행 기록</h3>
        <ol aria-label="결제 진행 단계" key={order.id} tabIndex={0}>
          {steps.map(({ label, state, time }) => (
            <li key={label} data-state={state}>
              <span className="admin-order-detail__step-icon" role="img" aria-label={stepStateLabels[state]}>{stepIcons[state]}</span>
              <strong>{label}</strong>
              {time && <time dateTime={time}>{time}</time>}
            </li>
          ))}
        </ol>
      </section>

      {order.note && <p className="admin-order-detail__note">{order.note}</p>}
    </article>
  )
}

export default function AdminOrdersPage() {
  const [filters, setFilters] = useState<OrderFilters>({ query: '', period: 'week', status: 'all' })
  const [selectedId, setSelectedId] = useState('ORD-20261217-0058')
  const [page, setPage] = useState(1)
  const listRef = useRef<HTMLElement>(null)
  const detailRef = useRef<HTMLElement>(null)
  const query = normalizeSearch(filters.query)
  const period = periods.find(({ value }) => value === filters.period) ?? periods[1]
  const start = previewEnd - period.days * dayMs
  const matchingOrders = adminOrdersPreview.filter((order) => (
    Date.parse(order.orderedAt) >= start
    && [order.id, order.member, order.memberId ?? '', order.performance].some((value) => normalizeSearch(value).includes(query))
  ))
  const orders = matchingOrders.filter((order) => filters.status === 'all' || order.status === filters.status)
  const totalPages = Math.max(1, Math.ceil(orders.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageOrders = orders.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const selected = pageOrders.find(({ id }) => id === selectedId) ?? pageOrders[0]

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '주문·결제 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  function updateFilters(changes: Partial<OrderFilters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setPage(1)
  }

  function selectOrder(id: string) {
    setSelectedId(id)
    const list = listRef.current
    const detail = detailRef.current
    if (list && detail && detail.getBoundingClientRect().top > list.getBoundingClientRect().top) {
      detail.focus({ preventScroll: true })
      detail.scrollIntoView({ behavior: 'instant', block: 'start' })
    }
  }

  return (
    <div className="admin-orders admin-list-page">
      <header className="admin-orders__heading">
        <h1>주문·결제</h1>
        <p>전체 주문과 결제 진행 단계를 조회하고 결제 실패·보상 내역을 확인할 수 있어요.</p>
      </header>

      <div className="admin-orders__content admin-list-page__body">
        <dl className="admin-orders__summary" aria-label="주문·결제 요약">
          {adminOrderSummary.map(({ label, value, note, status }) => (
            <div className="admin-orders__stat" key={label} data-status-tone={status === 'cancelled' ? undefined : orderStatuses[status].tone}>
              <dt>{label}</dt>
              <dd className="admin-orders__stat-value">{value}</dd>
              <dd>{note}</dd>
            </div>
          ))}
        </dl>

        <div className="admin-orders__body">
          <div className="admin-orders__list-column">
            <div className="admin-orders__filters" role="search" aria-label="주문 목록 검색">
              <div className="admin-orders__filter-inputs">
                <div className="admin-orders__search">
                  <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
                  </svg>
                  <input aria-label="주문번호, 회원 검색" placeholder="주문번호, 회원 검색" type="search" value={filters.query} onChange={(event) => updateFilters({ query: event.target.value })} />
                </div>
                <label className="admin-orders__period">
                  기간
                  <select value={filters.period} onChange={(event) => {
                    const period = periods.find(({ value }) => value === event.target.value)
                    if (period) updateFilters({ period: period.value })
                  }}>
                    {periods.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
              </div>

              <div className="admin-orders__statuses" role="group" aria-label="주문 상태">
                {statuses.map((status) => (
                  <button key={status} className="admin-orders__status-filter" type="button" aria-pressed={filters.status === status} onClick={() => updateFilters({ status })}>
                    {status === 'all' ? '전체' : status === 'cancelled' ? '취소' : orderStatuses[status].label}
                    <span className="admin-orders__count">
                      {status === 'all' ? matchingOrders.length : matchingOrders.filter((order) => order.status === status).length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {selected ? (
              <section className="admin-orders__list" aria-label="주문 목록" ref={listRef}>
                <div className="admin-orders__table-panel">
                  <table className="admin-orders__table" aria-label="주문·결제 목록">
                    <thead>
                      <tr>
                        <th scope="col">주문번호</th>
                        <th scope="col">주문 시각</th>
                        <th scope="col">회원</th>
                        <th scope="col">공연 · 좌석</th>
                        <th scope="col" className="admin-orders__amount">금액</th>
                        <th scope="col">상태</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageOrders.map((order) => (
                        <tr key={order.id} data-selected={order.id === selected.id || undefined}>
                          <td>
                            <button className="admin-orders__select-order" type="button" aria-pressed={order.id === selected.id} aria-controls="admin-order-detail" onClick={() => selectOrder(order.id)}>{order.id}</button>
                          </td>
                          <td><OrderTime value={order.orderedAt} /></td>
                          <td>{order.member}</td>
                          <td>{order.performance} · {order.seats}석</td>
                          <td className="admin-orders__amount">{amountLabel(order.amount)}</td>
                          <td><OrderStatus status={order.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="admin-orders__cards" aria-label="주문·결제 목록">
                  {pageOrders.map((order) => (
                    <li key={order.id}>
                      <details className="admin-order-card" name="admin-order-card">
                        <summary>
                          <strong>{order.id}</strong>
                          <OrderStatus status={order.status} />
                          <span className="admin-order-card__meta">{order.member} · {order.performance} · {amountLabel(order.amount)}</span>
                        </summary>
                        <OrderDetail order={order} />
                      </details>
                    </li>
                  ))}
                </ul>

                <AdminPagination
                  className="admin-orders__pagination"
                  label={'주문 목록 페이지'}
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </section>
            ) : (
              <p className="admin-orders__empty" role="status">검색 조건에 맞는 주문이 없어요.</p>
            )}
          </div>

          {selected && (
            <aside className="admin-orders__detail" id="admin-order-detail" ref={detailRef} tabIndex={-1} aria-label="선택한 주문 상세">
              <OrderDetail order={selected} />
            </aside>
          )}
        </div>
      </div>
    </div>
  )
}
