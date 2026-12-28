import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { PropsWithChildren } from 'react'
import { useOutletContext } from 'react-router'
import AdminPagination from './AdminPagination'
import { requiresManualCompensation } from './useAdminCompensationPreview'
import type { AdminCompensationPreview, PendingCompensationOrder } from './useAdminCompensationPreview'
import './AdminCompensationPage.css'

const pendingColumns = ['주문번호', '회원', '환불할 금액', '실패 단계', '재시도', '다음 시도', '마지막 오류', '처리']
const resolvedColumns = ['주문번호', '회원', '금액', '발생', '해결', '상태']
const shortDesktopQuery = '(min-width: 1100px) and (max-height: 800px)'
const regularPageSize = 2
const dateOptions = { month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul' } as const
const dateFormat = new Intl.DateTimeFormat('ko-KR', dateOptions)
const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  ...dateOptions,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const numberFormat = new Intl.NumberFormat('ko-KR')

function subscribeToCompensationViewport(listener: () => void) {
  const query = window.matchMedia(shortDesktopQuery)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

function getCompensationPageSize() {
  return window.matchMedia(shortDesktopQuery).matches ? 1 : regularPageSize
}

function amountLabel(amount: number) {
  return numberFormat.format(amount) + '원'
}

function CompensationTime({ value }: { value: string }) {
  const formatter = value.length === 10 ? dateFormat : timeFormat
  return <time dateTime={value}>{formatter.format(new Date(value))}</time>
}

function CompensationTable({ label, columns, children }: PropsWithChildren<{ label: string; columns: string[] }>) {
  return (
    <table className="admin-compensation__table" role="table" aria-label={label}>
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((column) => <th key={column} scope="col" role="columnheader">{column}</th>)}
        </tr>
      </thead>
      <tbody role="rowgroup">{children}</tbody>
    </table>
  )
}

function CompensationCell({ label, children }: PropsWithChildren<{ label: string }>) {
  return (
    <td role="cell">
      <span className="admin-compensation__mobile-label" aria-hidden="true">{label}</span>
      <span className="admin-compensation__cell-value">{children}</span>
    </td>
  )
}

function PendingOrderRow({ order, onAction }: { order: PendingCompensationOrder; onAction: () => void }) {
  const manual = requiresManualCompensation(order)
  const action = manual ? '수동 처리' : '지금 재시도'

  return (
    <tr role="row">
      <th scope="row" role="rowheader">{order.id}</th>
      <CompensationCell label="회원">{order.member}</CompensationCell>
      <CompensationCell label="환불할 금액"><strong>{amountLabel(order.amount)}</strong></CompensationCell>
      <CompensationCell label="실패 단계">{order.failure}</CompensationCell>
      <CompensationCell label="재시도">{order.attempts} / {order.limit}</CompensationCell>
      <CompensationCell label="다음 시도">
        {manual ? <span className="admin-compensation__badge" data-tone="danger">재시도 한도 초과</span>
          : order.nextAttemptAt ? <CompensationTime value={order.nextAttemptAt} /> : '—'}
      </CompensationCell>
      <CompensationCell label="마지막 오류"><span className="admin-compensation__muted">{order.lastError}</span></CompensationCell>
      <td className="admin-compensation__action-cell" role="cell">
        <button className="admin-compensation__button" data-primary={!manual} type="button" onClick={onAction}>
          {action}
        </button>
      </td>
    </tr>
  )
}

function CompensationDialog({ order, onClose, onConfirm }: {
  order: PendingCompensationOrder
  onClose: () => void
  onConfirm: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const manual = requiresManualCompensation(order)
  const title = manual ? '수동 처리 미리보기' : '재시도 미리보기'

  useLayoutEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog
      className="admin-compensation__dialog"
      ref={dialog}
      onClose={onClose}
      aria-labelledby="admin-compensation-dialog-title"
      aria-describedby="admin-compensation-dialog-description"
    >
      <div className="admin-compensation__dialog-content">
        <h2 id="admin-compensation-dialog-title">{title}</h2>
        <p id="admin-compensation-dialog-description">
          예시 주문의 처리 결과를 최근 해결 목록에 반영해요.
        </p>
        <dl>
          <div><dt>주문번호</dt><dd>{order.id}</dd></div>
          <div><dt>회원</dt><dd>{order.member}</dd></div>
          <div><dt>환불할 금액</dt><dd>{amountLabel(order.amount)}</dd></div>
          <div><dt>마지막 오류</dt><dd>{order.lastError}</dd></div>
        </dl>
        <div className="admin-compensation__dialog-actions">
          <button className="admin-compensation__button" type="button" onClick={() => dialog.current?.close()}>취소</button>
          <button
            className="admin-compensation__button"
            data-primary="true"
            type="button"
            onClick={() => {
              dialog.current?.close()
              onConfirm()
            }}
          >
            {manual ? '수동 처리 결과 보기' : '재시도 결과 보기'}
          </button>
        </div>
      </div>
    </dialog>
  )
}

export default function AdminCompensationPage() {
  const { compensation } = useOutletContext<{ compensation: AdminCompensationPreview }>()
  const { pending, resolved, resolvedThisMonth, resolve } = compensation
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pendingPage, setPendingPage] = useState(1)
  const [resolvedPage, setResolvedPage] = useState(1)
  const pageSize = useSyncExternalStore(subscribeToCompensationViewport, getCompensationPageSize, () => regularPageSize)
  const pendingHeading = useRef<HTMLHeadingElement>(null)
  const selectedOrder = pending.find((order) => order.id === selectedId)
  const pendingAmount = pending.reduce((total, order) => total + order.amount, 0)
  const manualCount = pending.filter(requiresManualCompensation).length
  const pendingPageCount = Math.max(1, Math.ceil(pending.length / pageSize))
  const currentPendingPage = Math.min(pendingPage, pendingPageCount)
  const visiblePending = pending.slice((currentPendingPage - 1) * pageSize, currentPendingPage * pageSize)
  const resolvedPageCount = Math.max(1, Math.ceil(resolved.length / pageSize))
  const currentResolvedPage = Math.min(resolvedPage, resolvedPageCount)
  const visibleResolved = resolved.slice((currentResolvedPage - 1) * pageSize, currentResolvedPage * pageSize)

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '보상 필요 주문 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  return (
    <div className="admin-compensation admin-list-page">
      <header className="admin-compensation__heading">
        <h1>보상 필요 주문</h1>
        <p>결제 실패 후 예치금 환불까지 실패해 보상이 필요한 주문을 확인할 수 있어요.</p>
      </header>

      <div className="admin-compensation__content admin-list-page__body admin-list-page__body--tables">
        <div className="admin-compensation__notice">
          <p><strong>세미 (PAY-09)</strong> 즉시 재시도에도 실패하면 주문을 보상 필요로 남기고 로그를 기록해요.</p>
          <p><strong>선택 (PAY-13)</strong> 스케줄러가 재시도 횟수와 다음 시각을 기록해요. 한도를 넘긴 주문은 관리자가 확인해요.</p>
        </div>

        <dl className="admin-compensation__summary" aria-label="보상 주문 현황">
          <div className="admin-compensation__stat">
            <dt>처리 대기</dt>
            <dd className="admin-compensation__stat-value" data-tone="warning">{pending.length}건</dd>
            <dd>묶인 금액 {amountLabel(pendingAmount)}</dd>
          </div>
          <div className="admin-compensation__stat">
            <dt>재시도 한도 초과</dt>
            <dd className="admin-compensation__stat-value" data-tone="danger">{manualCount}건</dd>
            <dd>관리자 확인 필요</dd>
          </div>
          <div className="admin-compensation__stat">
            <dt>이번 달 해결</dt>
            <dd className="admin-compensation__stat-value">{resolvedThisMonth}건</dd>
            <dd>평균 4분</dd>
          </div>
        </dl>

        <section className="admin-compensation__panel" aria-labelledby="admin-compensation-pending">
          <header className="admin-compensation__panel-heading">
            <h2 id="admin-compensation-pending" ref={pendingHeading} tabIndex={-1}>처리 대기</h2>
            <p role="status">{pending.length}건</p>
          </header>
          {pending.length ? (
            <CompensationTable label="처리 대기 주문" columns={pendingColumns}>
              {visiblePending.map((order) => (
                <PendingOrderRow key={order.id} order={order} onAction={() => setSelectedId(order.id)} />
              ))}
            </CompensationTable>
          ) : <p className="admin-compensation__empty">처리할 주문이 없어요.</p>}
          <footer className="admin-compensation__panel-footer">
            <AdminPagination
              label="처리 대기 주문 페이지"
              page={currentPendingPage}
              totalPages={pendingPageCount}
              onPageChange={setPendingPage}
            />
          </footer>
        </section>

        <section className="admin-compensation__panel" aria-labelledby="admin-compensation-resolved">
          <header className="admin-compensation__panel-heading">
            <h2 id="admin-compensation-resolved">최근 해결</h2>
          </header>
          <CompensationTable label="최근 해결 주문" columns={resolvedColumns}>
            {visibleResolved.map((order) => (
              <tr key={order.id} role="row">
                <th scope="row" role="rowheader">{order.id}</th>
                <CompensationCell label="회원">{order.member}</CompensationCell>
                <CompensationCell label="금액">{amountLabel(order.amount)}</CompensationCell>
                <CompensationCell label="발생"><CompensationTime value={order.occurredAt} /></CompensationCell>
                <CompensationCell label="해결"><CompensationTime value={order.resolvedAt} /> · {order.resolution}</CompensationCell>
                <CompensationCell label="상태"><span className="admin-compensation__badge" data-tone="success">해결</span></CompensationCell>
              </tr>
            ))}
          </CompensationTable>
          <footer className="admin-compensation__panel-footer">
            <p className="admin-compensation__note">
              환불 연동 시에는 같은 멱등 키 <code>{'REFUND:{주문ID}:COMPENSATION'}</code>로 재시도해 중복 환불을 막아요.
            </p>
            <AdminPagination
              label="최근 해결 주문 페이지"
              page={currentResolvedPage}
              totalPages={resolvedPageCount}
              onPageChange={setResolvedPage}
            />
          </footer>
        </section>
      </div>

      {selectedOrder && (
        <CompensationDialog
          order={selectedOrder}
          onClose={() => setSelectedId(null)}
          onConfirm={() => {
            resolve(selectedOrder.id)
            setSelectedId(null)
            setResolvedPage(1)
            pendingHeading.current?.focus()
          }}
        />
      )}
    </div>
  )
}
