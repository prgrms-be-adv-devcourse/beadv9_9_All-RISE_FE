import { SellerDataTable, SellerMetrics } from '@/components/layout/SellerDashboardSections'
import SellerPageLayout from '@/components/layout/SellerPageLayout'
import { payoutStatuses } from '../data/settlementStatuses'
import { nextSellerSettlement, sellerSettlementExamples } from '../data/sellerSettlementPreview'
import './SellerSettlementPage.css'

function formatAmount(value: number) {
  return `${value.toLocaleString('ko-KR')}원`
}

const paidSettlements = sellerSettlementExamples.filter((settlement) => settlement.status === 'paid')
const paidTotal = paidSettlements.reduce((total, settlement) => total + settlement.salesAmount - settlement.feeAmount, 0)

export default function SellerSettlementPage() {
  const { month, title, ticketCount, salesAmount, feeAmount, payoutDate } = nextSellerSettlement
  const nextPayout = salesAmount - feeAmount

  return (
    <SellerPageLayout
      title="정산 내역"
      description="공연이 모두 끝나고 3일이 지나면 정산 대상이 됩니다. 매월 말일에 공연별 정산서를 만들고, 다음 달 10일에 지급합니다."
    >
      <SellerMetrics items={[
        { label: '다음 지급 예정', value: formatAmount(nextPayout), description: `${payoutDate.replaceAll('-', '.')} 지급 · ${title}` },
        { label: '적용 수수료율', value: '5%', description: '공연 등록 시점 기준으로 공연마다 저장' },
        { label: '누적 지급 금액', value: formatAmount(paidTotal), description: `지급 완료 ${paidSettlements.length}건` },
      ]} />

      <SellerDataTable
        label="공연별 정산 목록"
        rows={sellerSettlementExamples}
        columns={[
          { label: '정산 월', render: (settlement) => settlement.month },
          { label: '공연', render: (settlement) => <strong>{settlement.title}</strong> },
          { label: '티켓', numeric: true, render: (settlement) => `${settlement.ticketCount.toLocaleString('ko-KR')}장` },
          { label: '판매 금액', numeric: true, render: (settlement) => formatAmount(settlement.salesAmount) },
          { label: '수수료', numeric: true, render: (settlement) => formatAmount(settlement.feeAmount) },
          {
            label: '지급 금액',
            numeric: true,
            render: (settlement) => <strong>{formatAmount(settlement.salesAmount - settlement.feeAmount)}</strong>,
          },
          {
            label: '정산',
            render: ({ status }) => (
              <span className="seller-status status-colors" data-status-tone={payoutStatuses[status].settlement.tone}>
                {payoutStatuses[status].settlement.label}
              </span>
            ),
          },
          {
            label: '지급',
            render: ({ status }) => (
              <span className="seller-status status-colors" data-status-tone={payoutStatuses[status].tone}>
                {payoutStatuses[status].label}
              </span>
            ),
          },
          {
            label: '지급일',
            render: (settlement) => <time dateTime={settlement.payoutDate}>{settlement.payoutDate.replaceAll('-', '.')}</time>,
          },
        ]}
      />

      <section className="seller-panel seller-statement" aria-labelledby="seller-statement-title">
        <div>
          <h2 className="seller-panel__heading" id="seller-statement-title">정산서 · {title} ({month})</h2>
          <dl className="seller-statement__amounts">
            <div><dt>판매 금액 (티켓 {ticketCount}장)</dt><dd>{formatAmount(salesAmount)}</dd></div>
            <div><dt>취소 제외</dt><dd>0원</dd></div>
            <div><dt>수수료 (티켓별 계산, 원 미만 절사)</dt><dd>− {formatAmount(feeAmount)}</dd></div>
            <div className="seller-statement__total"><dt>지급 금액</dt><dd>{formatAmount(nextPayout)}</dd></div>
          </dl>
        </div>
        <div className="seller-statement__account">
          <h3>지급 계좌</h3>
          <p>국민은행 123-****-7890 · 홍길동</p>
          <p>정산서를 만든 시점의 계좌가 저장됩니다.</p>
        </div>
      </section>
    </SellerPageLayout>
  )
}
