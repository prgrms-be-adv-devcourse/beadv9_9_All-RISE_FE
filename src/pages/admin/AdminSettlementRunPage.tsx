import { useLayoutEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import { payoutStatuses } from '@/features/settlement/data/settlementStatuses'
import AdminPagination from './AdminPagination'
import type { AdminSettlementRunPreview } from './useAdminSettlementRunPreview'
import './AdminSettlementRunPage.css'

const pageSize = 3
const numberFormat = new Intl.NumberFormat('ko-KR')
const runTimeFormat = new Intl.DateTimeFormat('ko-KR', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Seoul',
})
const metrics = [
  { label: '대상 공연', value: '3개' },
  { label: '대상 티켓', value: '1,028장' },
  { label: '판매 금액 합계', value: '26,890,000원' },
  { label: '수수료 합계', value: '1,344,500원' },
]
const columns = ['공연', '판매자', '지급 금액', '정산', '지급', '실패 사유', '처리']

export default function AdminSettlementRunPage() {
  const { settlementRun } = useOutletContext<{ settlementRun: AdminSettlementRunPreview }>()
  const { statements, lastRun, pendingCount, runBatch, retryPayout } = settlementRun
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(statements.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visibleStatements = statements.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '정산 실행 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  return (
    <div className="admin-settlement-run admin-list-page">
      <header className="admin-settlement-run__heading">
        <h1>정산 실행</h1>
        <p>매월 말일 배치가 자동으로 돌아갑니다. 시연이나 장애 대응이 필요할 때 여기서 바로 실행하거나, 실패한 지급만 다시 실행합니다.</p>
      </header>

      <div className="admin-settlement-run__content admin-list-page__body">
        <section className="admin-settlement-run__batch" aria-label="정산 기준 및 대상">
          <div className="admin-settlement-run__options">
            <label className="admin-settlement-run__month">
              <span>정산 기준월</span>
              <select defaultValue="2026-12" aria-describedby="admin-settlement-batch-scope">
                <option value="2026-12">2026년 12월</option>
              </select>
            </label>
            <p id="admin-settlement-batch-scope">대상 · 12월 말일 기준으로 공연이 모두 종료된 뒤 3일이 지난 공연</p>
            <button
              className="admin-settlement-run__button admin-settlement-run__run"
              data-primary="true"
              type="button"
              onClick={runBatch}
              disabled={!pendingCount}
            >
              정산 배치 실행
            </button>
          </div>

          <dl className="admin-settlement-run__metrics" aria-label="정산 대상 요약">
            {metrics.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="admin-settlement-run__panel" aria-labelledby="admin-settlement-statements">
          <header className="admin-settlement-run__panel-heading">
            <h2 id="admin-settlement-statements">최근 정산서</h2>
            <p role="status">
              마지막 실행 <time dateTime={lastRun.executedAt}>{runTimeFormat.format(new Date(lastRun.executedAt))}</time>
              {' · 성공 '}{lastRun.succeeded}{' · 실패 '}{lastRun.failed}
            </p>
          </header>
          <div className="admin-settlement-run__table-body">
            <table className="admin-settlement-run__table" role="table" aria-labelledby="admin-settlement-statements">
              <thead role="rowgroup">
                <tr role="row">
                  {columns.map((column) => <th key={column} scope="col" role="columnheader">{column}</th>)}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {visibleStatements.map(({ id, performance, seller, amount, payout, failureReason }) => (
                  <tr key={id} role="row">
                    <th scope="row" role="rowheader">{performance}</th>
                    <td role="cell">
                      <span className="admin-settlement-run__mobile-label" aria-hidden="true">판매자</span>
                      <span>{seller}</span>
                    </td>
                    <td className="admin-settlement-run__amount" role="cell">
                      <span className="admin-settlement-run__mobile-label" aria-hidden="true">지급 금액</span>
                      <strong>{numberFormat.format(amount)}원</strong>
                    </td>
                    <td role="cell">
                      <span className="admin-settlement-run__mobile-label" aria-hidden="true">정산</span>
                      <span className="admin-settlement-run__badge status-colors" data-status-tone={payoutStatuses[payout].settlement.tone}>
                        {payoutStatuses[payout].settlement.label}
                      </span>
                    </td>
                    <td role="cell">
                      <span className="admin-settlement-run__mobile-label" aria-hidden="true">지급</span>
                      <span className="admin-settlement-run__badge status-colors" data-status-tone={payoutStatuses[payout].tone}>
                        {payoutStatuses[payout].label}
                      </span>
                    </td>
                    <td className="admin-settlement-run__failure" data-empty={payout !== 'failed' || undefined} role="cell">
                      <span className="admin-settlement-run__mobile-label" aria-hidden="true">실패 사유</span>
                      <span>{payout === 'failed' && failureReason ? failureReason : '—'}</span>
                    </td>
                    <td className="admin-settlement-run__action" data-empty={payout === 'pending' || undefined} role="cell">
                      <span className="admin-settlement-run__mobile-label" aria-hidden="true">처리</span>
                      {payout === 'pending' && <span>—</span>}
                      {payout === 'paid' && <span>재실행 불가</span>}
                      {payout === 'failed' && (
                        <button className="admin-settlement-run__button" type="button" onClick={() => retryPayout(id)}>
                          실패 건 재실행
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <footer className="admin-settlement-run__panel-footer">
            <p>같은 공연의 정산서는 한 번만 만들어집니다. 지급 완료 건은 다시 실행할 수 없고, 지급 실패 건만 같은 지급 번호로 재실행합니다.</p>
            <AdminPagination label="최근 정산서 페이지" page={currentPage} totalPages={totalPages} onPageChange={setPage} />
          </footer>
        </section>
      </div>
    </div>
  )
}
