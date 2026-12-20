import { Link, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { useToast } from '@/components/common/useToast'
import MyPageLayout from '@/components/layout/MyPageLayout'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import WalletTopUpForm from '../components/WalletTopUpForm'
import { PREVIEW_WALLET_LIMIT } from '../data/walletPreview'
import type { WalletTransaction } from '../data/walletPreview'
import './WalletPage.css'

const transactionLabels: Record<WalletTransaction['kind'], string> = {
  charge: '충전',
  payment: '결제',
  refund: '환불',
}

const walletDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export default function WalletPage() {
  const { payment } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const { showAlert } = useToast()
  const { walletBalance, walletTransactions, orderAvailable, chargeWallet } = payment

  return (
    <MyPageLayout
      title="예치금"
      guestMessage="예치금을 확인하려면 로그인해 주세요."
      description="개발 미리보기"
      className="wallet-page"
    >
      <div className="wallet-overview">
        <section className="wallet-balance" aria-labelledby="wallet-balance-title">
          <h2 id="wallet-balance-title">사용 가능한 예치금</h2>
          <strong aria-live="polite">{formatCartPrice(walletBalance)}</strong>
          <p>보유 한도 {formatCartPrice(PREVIEW_WALLET_LIMIT)} · 예매 취소 금액도 예치금으로 돌아와요.</p>
          {orderAvailable && (
            <div className="wallet-balance__resume">
              <span>결제 중이던 주문이 있어요.</span>
              <Link to={{ pathname: '/checkout', search }}>결제 이어가기</Link>
            </div>
          )}
        </section>
        <WalletTopUpForm balance={walletBalance} onCharge={chargeWallet} />
      </div>
      <section className="my-profile__panel wallet-history" id="wallet-history" aria-labelledby="wallet-history-title">
        <header className="wallet-history__heading">
          <h2 id="wallet-history-title">거래 내역</h2>
          <p>사용하지 않은 충전 건만 취소할 수 있어요.</p>
        </header>
        <table className="wallet-history__table" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">일시</th>
              <th scope="col" role="columnheader">구분</th>
              <th scope="col" role="columnheader">내용</th>
              <th scope="col" role="columnheader" className="wallet-history__number">금액</th>
              <th scope="col" role="columnheader" className="wallet-history__number">잔액</th>
              <th scope="col" role="columnheader" aria-label="거래 관리" />
            </tr>
          </thead>
          <tbody role="rowgroup">
            {walletTransactions.map((transaction) => (
              <tr key={transaction.id} role="row">
                <td role="cell" className="wallet-history__date">
                  <time dateTime={new Date(transaction.occurredAt).toISOString()}>{walletDate.format(transaction.occurredAt)}</time>
                </td>
                <td role="cell" className="wallet-history__kind">{transactionLabels[transaction.kind]}</td>
                <td role="cell" className="wallet-history__description">{transaction.description}</td>
                <td role="cell" className="wallet-history__number wallet-history__amount" data-positive={transaction.amount > 0 || undefined}>
                  {transaction.amount > 0 ? '+' : '−'}{formatCartPrice(Math.abs(transaction.amount))}
                </td>
                <td role="cell" className="wallet-history__number wallet-history__balance">
                  <span className="wallet-history__balance-label">잔액 </span>{formatCartPrice(transaction.balance)}
                </td>
                <td role="cell" className="wallet-history__actions">
                  {transaction.cancellable && transaction.amount <= walletBalance && (
                    <button
                      className="my-profile__button"
                      type="button"
                      onClick={() => void showAlert({ title: '충전 취소는 API 연동 후 이용할 수 있어요.' })}
                    >
                      충전 취소
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </MyPageLayout>
  )
}
