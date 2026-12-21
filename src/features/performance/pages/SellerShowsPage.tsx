import { Link, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { SellerDataTable, SellerMetrics } from '@/components/layout/SellerDashboardSections'
import SellerPageLayout from '@/components/layout/SellerPageLayout'
import { nextSellerSettlement } from '@/features/settlement/data/sellerSettlementPreview'
import { winterLiveSellerSessions } from '../data/sellerPerformancePreview'
import type { SellerPerformance } from '../data/sellerPerformancePreview'
import './SellerShowsPage.css'

const performanceStatus = {
  available: { label: '예매 중', tone: 'info' },
  upcoming: { label: '예매 예정', tone: undefined },
  ended: { label: '공연 종료', tone: 'neutral' },
} satisfies Record<SellerPerformance['status'], { label: string; tone?: string }>

export default function SellerShowsPage() {
  const { sellerPerformances } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const { performances } = sellerPerformances
  const selling = performances.filter((performance) => performance.status === 'available').length
  const upcoming = performances.filter((performance) => performance.status === 'upcoming').length
  const salesTotal = performances.reduce((total, performance) => total + performance.salesAmount, 0)
  const settlementTo = { pathname: '/seller/settlements', search }

  return (
    <SellerPageLayout
      title="내 공연"
      action={<Link className="seller-primary" to={{ pathname: '/seller/performances/new', search }}>+ 공연 등록</Link>}
    >
      <SellerMetrics items={[
        { label: '판매 중인 공연', value: `${selling}개`, description: `예매 예정 ${upcoming}개 포함 총 ${performances.length}개` },
        { label: '누적 판매 금액', value: `${salesTotal.toLocaleString('ko-KR')}원`, description: '취소 제외' },
        {
          label: '다음 정산 예정',
          value: nextSellerSettlement.payoutDate.replaceAll('-', '.'),
          description: <>{nextSellerSettlement.title} · <Link to={settlementTo}>정산 내역에서 확인</Link></>,
        },
      ]} />

      <SellerDataTable
        label="판매자 공연 목록"
        rows={performances}
        columns={[
          {
            label: '공연',
            render: (performance) => (
              <>
                <strong>{performance.title}</strong>
                <div className="seller-table__secondary">{performance.venue}</div>
              </>
            ),
          },
          { label: '회차', render: (performance) => performance.sessionSummary },
          {
            label: '판매 좌석',
            render: (performance) => `${performance.soldSeats.toLocaleString('ko-KR')} / ${performance.totalSeats.toLocaleString('ko-KR')}석`,
          },
          {
            label: '판매 금액',
            numeric: true,
            render: (performance) => <strong>{performance.salesAmount.toLocaleString('ko-KR')}원</strong>,
          },
          {
            label: '상태',
            render: (performance) => {
              const status = performanceStatus[performance.status]
              return <span className="seller-status" data-tone={status.tone}>{status.label}</span>
            },
          },
        ]}
      />

      <section className="seller-panel seller-sessions" aria-labelledby="seller-sessions-title">
        <h2 id="seller-sessions-title" className="seller-panel__heading">윈터 라이브 2026 · 회차별 현황</h2>
        <ul>
          {winterLiveSellerSessions.map(({ id, label, soldSeats }) => (
            <li key={id}>
              <strong>{label}</strong>
              <span>판매 {soldSeats} / 350석</span>
              <span className="seller-sessions__booking">예매 12.10 10:00 ~ 01.20 17:30</span>
            </li>
          ))}
        </ul>
      </section>
    </SellerPageLayout>
  )
}
