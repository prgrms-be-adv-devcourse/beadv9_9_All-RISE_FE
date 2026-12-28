import { useLayoutEffect } from 'react'
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router'
import type { SiteRouteContext } from '@/App'
import ProgressSteps from '@/components/common/ProgressSteps'
import MyPageLayout from '@/components/layout/MyPageLayout'
import celebrationArt from '../assets/seller-approval-celebration.png'
import SellerApplicationForm from '../components/SellerApplicationForm'
import { businessTypeLabels } from '../data/sellerApplicationPreview'
import type { SellerApplication, SellerApplicationDetails } from '../data/sellerApplicationPreview'
import { sellerReviewStatuses } from '../data/sellerReviewStatuses'
import { demoPreviewEnabled } from '../hooks/useAccountPreview'
import './SellerApplicationPage.css'

const steps = ['신청서 작성', '관리자 심사', '판매자 등록']
const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

type ApplicationStatus = 'draft' | SellerApplication['status']

const applicationProgress = {
  draft: { current: 0, state: 'active', note: '작성 중' },
  pending: { current: 1, state: 'active', note: sellerReviewStatuses.pending },
  rejected: { current: 1, state: 'rejected', note: sellerReviewStatuses.rejected },
  approved: { current: 2, state: 'approved', note: sellerReviewStatuses.approved },
} as const satisfies Record<ApplicationStatus, { current: number; state: string; note: string }>

function ApplicationSteps({ status }: { status: ApplicationStatus }) {
  const progress = applicationProgress[status]

  return (
    <ProgressSteps
      className={status === 'pending' ? 'my-profile__panel seller-application__steps--pending' : 'my-profile__panel'}
      label="판매자 등록 진행 단계"
      steps={steps.map((label, index) => {
        const current = index === progress.current
        const completed = index < progress.current

        return {
          label,
          current,
          state: current ? progress.state : completed ? 'completed' : 'waiting',
          note: current ? progress.note : completed ? '완료' : '대기',
        }
      })}
    />
  )
}

function ApplicationTime({ timestamp }: { timestamp: number }) {
  return <time dateTime={new Date(timestamp).toISOString()}>{dateFormatter.format(timestamp)}</time>
}

function ApplicationDetails({ details }: { details: SellerApplicationDetails }) {
  const rows = [
    ['상호', details.businessName],
    ['사업자 유형', businessTypeLabels[details.businessType]],
    ['사업자등록번호', details.registrationNumber],
    ['대표자명', details.representative],
    ['통신판매업 신고번호', details.mailOrderNumber || '미입력'],
    ['사업장 주소', details.address],
    ['대표 전화 · 문의 이메일', `${details.phone} · ${details.email}`],
    ['정산 계좌', `${details.bank} ${details.accountNumber} · ${details.accountHolder}`],
  ]

  return (
    <section className="my-profile__panel seller-application__panel" aria-labelledby="seller-submitted-title">
      <h2 id="seller-submitted-title">제출한 신청 내용</h2>
      <dl className="seller-application__details">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </section>
  )
}

export default function SellerApplicationPage() {
  const { sellerApplication } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { application } = sellerApplication
  const status = application?.status ?? 'draft'

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [status])

  function previewReview(decision: 'approved' | 'rejected') {
    if (!demoPreviewEnabled || !sellerApplication.review(decision)) return

    const next = new URLSearchParams(searchParams)
    next.delete('sellerApplicationPreview')
    if (decision === 'approved') next.set('preview', 'account-header-seller')
    setSearchParams(next, { replace: decision === 'rejected' })
  }

  return (
    <MyPageLayout
      title="판매자 등록 신청"
      guestMessage="판매자 등록을 신청하려면 로그인해 주세요."
      description="개인·법인사업자가 신청할 수 있어요. 승인 후 판매자 센터에서 공연을 등록할 수 있어요."
      className="seller-application"
    >
      <ApplicationSteps status={status} />
      {application?.status === 'pending' && (
        <>
          <section className="my-profile__panel seller-application__status" data-status="pending" aria-labelledby="seller-pending-title">
            <span className="seller-application__status-icon" aria-hidden="true" />
            <div>
              <h2 id="seller-pending-title">{sellerReviewStatuses.pending}입니다</h2>
              <p><ApplicationTime timestamp={application.submittedAt} /> 제출 · 관리자가 신청 내용을 확인하고 있어요.</p>
              <p>심사 결과를 이 화면에서 확인할 수 있어요.</p>
            </div>
          </section>
          <ApplicationDetails details={application.details} />
          <Link
            className="my-profile__button my-profile__button--primary seller-application__primary-action"
            to={{ pathname: '/', search }}
          >
            메인으로
          </Link>
          {demoPreviewEnabled && (
            <div className="seller-application__preview" role="group" aria-label="심사 결과 개발 미리보기">
              <p>심사 결과 미리보기</p>
              <button className="my-profile__button" type="button" onClick={() => previewReview('approved')}>{sellerReviewStatuses.approved} 미리보기</button>
              <button className="my-profile__button" type="button" onClick={() => previewReview('rejected')}>{sellerReviewStatuses.rejected} 미리보기</button>
            </div>
          )}
        </>
      )}
      {application?.status === 'approved' && (
        <section className="my-profile__panel seller-application__approval" aria-labelledby="seller-approved-title">
          <div className="seller-application__celebration" aria-hidden="true">
            <img src={celebrationArt} alt="" width={256} height={256} />
          </div>
          <div className="seller-application__approval-copy">
            <h2 id="seller-approved-title">판매자 등록이 승인됐어요</h2>
            <p><ApplicationTime timestamp={application.reviewedAt} /> {sellerReviewStatuses.approved}</p>
            <p>이제 판매자 센터에서 공연을 등록하고 관리할 수 있어요.</p>
          </div>
          <Link className="my-profile__button my-profile__button--primary seller-application__action" to={{ pathname: '/seller', search }}>
            판매자 센터로 이동
          </Link>
        </section>
      )}
      {application?.status === 'rejected' && (
        <section className="seller-application__rejection" aria-labelledby="seller-rejected-title">
          <h2 id="seller-rejected-title">판매자 신청이 거절됐어요</h2>
          <p><ApplicationTime timestamp={application.reviewedAt} /> {sellerReviewStatuses.rejected}</p>
          <p><strong>사유 {application.reason}</strong></p>
          <p>{application.guidance} 수정한 뒤 제출하면 다시 심사해요.</p>
        </section>
      )}
      {(!application || application.status === 'rejected') && (
        <SellerApplicationForm
          key={status}
          previous={application?.details}
          accountHolderError={application?.accountHolderError}
          onSubmit={sellerApplication.submit}
        />
      )}
    </MyPageLayout>
  )
}
