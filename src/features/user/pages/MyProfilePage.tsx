import { useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { useToast } from '@/components/common/useToast'
import MyPageLayout from '@/components/layout/MyPageLayout'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import { getMyTicketGroups } from '@/features/ticket/data/myTickets'
import PasswordChangeForm from '@/features/user/components/PasswordChangeForm'
import ProfileDialog from '@/features/user/components/ProfileDialog'
import ProfileEditForm from '@/features/user/components/ProfileEditForm'
import WithdrawPreview from '@/features/user/components/WithdrawPreview'
import { formatProfileDateTime } from '@/features/user/hooks/useProfilePreview'
import type { ProfileUpdate } from '@/features/user/hooks/useProfilePreview'
import './MyProfilePage.css'

export default function MyProfilePage({ view = 'profile' }: { view?: 'profile' | 'withdraw' }) {
  const { account, exchange, payment, profile, onLogout } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const { showAlert } = useToast()
  const [openedAt] = useState(Date.now)
  const [activeDialog, setActiveDialog] = useState<'profile-edit' | 'password-change' | null>(null)
  const isWithdrawal = view === 'withdraw'
  const title = isWithdrawal ? '회원 탈퇴' : '내 정보'

  const guestMessage = isWithdrawal ? '회원 탈퇴 안내를 보려면 로그인해 주세요.' : '내 정보를 보려면 로그인해 주세요.'
  const description = isWithdrawal ? '정리할 것이 없어야 탈퇴할 수 있습니다.' : '내 계정 정보와 이용 현황 · 개인정보는 일부만 보입니다'

  if (!account) return <MyPageLayout title={title} guestMessage={guestMessage} />

  const { details } = profile
  const exchangeTo = { pathname: '/my/exchange', search }
  const cartTo = { pathname: '/cart', search }
  const upcomingTicketCount = getMyTicketGroups(exchange, payment.receipt, openedAt).upcoming.length

  function showFeatureNotice(label: string) {
    void showAlert({ title: `${label} 화면을 준비 중이에요.` })
  }

  function closeDialog() {
    setActiveDialog(null)
  }

  function saveProfile(update: ProfileUpdate) {
    profile.save(update)
    closeDialog()
    void showAlert({ title: '정보를 저장했어요.', status: 'success' })
  }

  function completePasswordPreview() {
    closeDialog()
    void showAlert({ title: '비밀번호 변경 미리보기가 완료됐어요.', status: 'success' })
  }

  const stats = [
    { label: '예치금', value: formatCartPrice(account.walletBalance ?? 0), action: '충전·내역', feature: '예치금' },
    { label: '관람 예정 티켓', value: `${upcomingTicketCount}장`, action: '내 티켓', to: { pathname: '/my/tickets', search } },
    { label: '진행 중 교환', value: `${exchange.pendingCount}건`, action: '내 교환', to: exchangeTo },
    { label: '장바구니', value: `${account.cartSeatCount ?? 0}석`, action: '장바구니', to: cartTo },
  ]

  return (
    <MyPageLayout title={title} guestMessage={guestMessage} description={description}>
      {isWithdrawal ? (
        <WithdrawPreview
          walletBalance={payment.walletBalance}
          upcomingTicketCount={upcomingTicketCount}
          pendingExchangeCount={exchange.pendingCount}
          paymentInProgress={payment.orderAvailable}
          isSeller={account.isSeller}
          search={search}
          onSelectFeature={showFeatureNotice}
        />
      ) : (
        <>
          <section className="my-profile__stats" aria-label="이용 현황">
            {stats.map((stat) => {
              const content = <>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <span className="my-profile__stat-action">{stat.action} <span aria-hidden="true">→</span></span>
              </>

              return stat.to ? (
                <Link key={stat.label} className="my-profile__stat my-profile__panel" to={stat.to}>{content}</Link>
              ) : (
                <button
                  key={stat.label}
                  className="my-profile__stat my-profile__panel"
                  type="button"
                  onClick={() => showFeatureNotice(stat.feature)}
                >
                  {content}
                </button>
              )
            })}
          </section>

          <section className="my-profile__panel my-profile__detail" aria-labelledby="profile-name">
            <header className="my-profile__identity">
              <div>
                <div className="my-profile__name">
                  <h2 id="profile-name">{details.name}</h2>
                  <span>{account.isSeller ? '판매자' : '구매자'}</span>
                </div>
                <p>회원번호 M-10042 · 2026.11.02 가입</p>
              </div>
              <button className="my-profile__button" type="button" aria-haspopup="dialog" onClick={() => setActiveDialog('profile-edit')}>
                정보 수정
              </button>
            </header>
            <dl className="my-profile__fields">
              <div><dt>이메일</dt><dd>{details.email.replace(/^(.{3})[^@]+/, '$1***')} <small>· 로그인 아이디</small></dd></div>
              <div><dt>이름</dt><dd>{details.name} <small>· 티켓에 표시</small></dd></div>
              <div><dt>휴대폰</dt><dd>{details.phone.replace(/-\d{4}-/, '-****-')}</dd></div>
              <div>
                <dt>비밀번호</dt>
                <dd>
                  <button type="button" aria-label="비밀번호 변경하기" aria-haspopup="dialog" onClick={() => setActiveDialog('password-change')}>
                    변경하기 <span aria-hidden="true">→</span>
                  </button>
                </dd>
              </div>
              <div><dt>이용약관</dt><dd>v1.2 동의 · 2026.11.02 14:20</dd></div>
              <div>
                <dt>마케팅 수신</dt>
                <dd>
                  {details.marketingOptIn ? '동의' : '동의 안 함'} <small>· {formatProfileDateTime(details.marketingChangedAt)}</small>
                </dd>
              </div>
            </dl>
          </section>

          <div className="my-profile__actions">
            <button type="button" onClick={onLogout}>로그아웃</button>
          </div>
        </>
      )}

      {activeDialog === 'profile-edit' && (
        <ProfileDialog title="정보 수정" description="휴대폰 번호와 마케팅 수신 동의만 바꿀 수 있습니다." onClose={closeDialog}>
          <ProfileEditForm details={details} onClose={closeDialog} onSave={saveProfile} />
        </ProfileDialog>
      )}
      {activeDialog === 'password-change' && (
        <ProfileDialog title="비밀번호 변경" description="현재 비밀번호를 확인한 뒤 바꿉니다." onClose={closeDialog}>
          <PasswordChangeForm onClose={closeDialog} onComplete={completePasswordPreview} />
        </ProfileDialog>
      )}
    </MyPageLayout>
  )
}
