import { Link } from 'react-router'
import type { To } from 'react-router'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import './WithdrawPreview.css'

type WithdrawPreviewProps = {
  walletBalance: number
  upcomingTicketCount: number
  pendingExchangeCount: number
  paymentInProgress: boolean
  isSeller: boolean
  search: string
  onSelectFeature: (label: string) => void
}

type WithdrawalCheck = {
  id: string
  blocked: boolean
  label: string
  help?: string
  action?: { label: string; to?: To }
}

export default function WithdrawPreview({
  walletBalance,
  upcomingTicketCount,
  pendingExchangeCount,
  paymentInProgress,
  isSeller,
  search,
  onSelectFeature,
}: WithdrawPreviewProps) {
  const hasBalance = walletBalance > 0
  const hasUpcomingTickets = upcomingTicketCount > 0
  const hasPendingExchanges = pendingExchangeCount > 0
  const checks: WithdrawalCheck[] = [
    {
      id: 'balance',
      blocked: hasBalance,
      label: hasBalance ? `예치금 ${formatCartPrice(walletBalance)}이 남아 있습니다` : '남은 예치금 없음',
      help: hasBalance ? '예치금이 0원이어야 합니다. 공연 예매에 쓰거나 계좌로 환급받아 주세요.' : undefined,
      action: { label: '예치금' },
    },
    {
      id: 'tickets',
      blocked: hasUpcomingTickets,
      label: hasUpcomingTickets ? `관람 전 티켓 ${upcomingTicketCount}장이 있습니다` : '관람 전 티켓 없음',
      help: hasUpcomingTickets ? '공연이 끝나거나 예매를 취소하면 정리됩니다.' : undefined,
      action: { label: '내 티켓', to: { pathname: '/my/tickets', search } },
    },
    {
      id: 'exchanges',
      blocked: hasPendingExchanges,
      label: hasPendingExchanges ? `진행 중인 교환이 ${pendingExchangeCount}건 있습니다` : '진행 중인 교환 없음',
      help: hasPendingExchanges ? '교환 글을 내리고 보낸 제안을 철회해 주세요.' : undefined,
      action: { label: '내 교환', to: { pathname: '/my/exchange', search } },
    },
    {
      id: 'payment',
      blocked: paymentInProgress,
      label: paymentInProgress ? '결제 중인 주문이 있습니다' : '결제 중인 주문 없음',
      help: paymentInProgress ? '진행 중인 주문을 정리해 주세요.' : undefined,
      action: { label: '결제 화면', to: { pathname: '/checkout', search } },
    },
    { id: 'refunds', blocked: false, label: '환불·환급 처리 중인 건 없음' },
    {
      id: 'seller',
      blocked: isSeller,
      label: isSeller ? '판매자 공연·정산 상태 확인 필요' : '판매자 아님',
      help: '판매자는 끝나지 않은 공연과 정산 대기 금액도 확인합니다.',
    },
  ]
  const blockedCount = checks.filter(({ blocked }) => blocked).length

  return (
    <>
      <section className="my-profile__panel my-profile__detail withdraw-preview" aria-labelledby="withdraw-checks-title">
        <div className="withdraw-preview__heading">
          <h2 id="withdraw-checks-title">탈퇴 전에 정리할 것</h2>
          <span className="withdraw-preview__badge" data-blocked={blockedCount > 0}>
            {blockedCount > 0 ? `${blockedCount}건 정리 필요` : '정리할 항목 없음'}
          </span>
        </div>
        <ul className="withdraw-preview__checks">
          {checks.map(({ id, label, help, blocked, action }) => (
            <li className="withdraw-preview__check" data-blocked={blocked} key={id}>
              <span className="withdraw-preview__marker" aria-hidden="true">{blocked ? '×' : '✓'}</span>
              <div className="withdraw-preview__item">
                <strong>{label}</strong>
                {help && <p>{help}</p>}
              </div>
              {blocked && action && (action.to ? (
                <Link className="withdraw-preview__action" to={action.to}>
                  {action.label} <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <button className="withdraw-preview__action" type="button" onClick={() => onSelectFeature(action.label)}>
                  {action.label} <span aria-hidden="true">→</span>
                </button>
              ))}
            </li>
          ))}
        </ul>
      </section>

      <section className="my-profile__panel my-profile__detail withdraw-preview" aria-labelledby="withdraw-effects-title">
        <div className="withdraw-preview__heading">
          <h2 id="withdraw-effects-title">탈퇴하면</h2>
        </div>
        <ul className="withdraw-preview__effects">
          <li>로그인할 수 없고, 같은 기기·다른 기기 모두 로그아웃됩니다.</li>
          <li>장바구니에 담긴 좌석과 선점은 바로 풀립니다.</li>
          <li>주문·결제·티켓 기록은 관련 법에 따라 일정 기간 보관 후 삭제됩니다.</li>
        </ul>
        <div className="withdraw-preview__confirmation">
          <label className="withdraw-preview__password">
            비밀번호 확인
            <input id="withdraw-password" type="password" autoComplete="current-password" placeholder="비밀번호 입력" />
          </label>
          <label className="withdraw-preview__consent">
            <input id="withdraw-consent" type="checkbox" />
            안내를 모두 확인했고 탈퇴에 동의합니다
          </label>
          <div className="withdraw-preview__controls">
            <button className="withdraw-preview__submit" type="button" disabled aria-describedby="withdraw-status">
              탈퇴하기
            </button>
            <p id="withdraw-status" data-blocked={blockedCount > 0}>
              {blockedCount > 0 ? `위 ${blockedCount}건을 정리하면 누를 수 있습니다.` : '탈퇴 신청은 API 연결 후 이용할 수 있습니다.'}
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
