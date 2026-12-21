import { useLayoutEffect, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import ProgressSteps from '@/components/common/ProgressSteps'
import SellerPageLayout from '@/components/layout/SellerPageLayout'
import SellerShowDetailsForm from '../components/SellerShowDetailsForm'
import SellerShowSeatingForm from '../components/SellerShowSeatingForm'
import { sellerShowVenues } from '../data/sellerShowRegistration'
import type { SellerSeatingDraft, SellerShowDraft, SellerShowRegistration } from '../data/sellerShowRegistration'
import './SellerPerformanceRegistrationPage.css'

export default function SellerPerformanceRegistrationPage() {
  const { sellerPerformances } = useOutletContext<SiteRouteContext>()
  const { pathname, search, state } = useLocation()
  const navigate = useNavigate()
  const [details, setDetails] = useState<SellerShowDraft | null>(null)
  const [seating, setSeating] = useState<SellerSeatingDraft>({
    venueId: sellerShowVenues[0].id,
    pricing: {},
  })

  const currentDetails = state?.showRegistrationStep === 2 ? details : null
  const editingSeating = currentDetails !== null
  const showsTo = { pathname: '/seller', search }

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [editingSeating])

  function next(draft: SellerShowDraft) {
    setDetails(draft)
    void navigate({ pathname, search }, { state: { showRegistrationStep: 2 } })
  }

  function register(registration: SellerShowRegistration) {
    sellerPerformances.register(registration)
    void navigate(showsTo, { replace: true })
  }

  return (
    <SellerPageLayout
      title="공연 등록"
      description={currentDetails
        ? currentDetails.title + ' · ' + currentDetails.sessions.length + '회차 · 공연장을 고르고 구역별 등급과 가격을 정해 주세요.'
        : '공연 기본 정보와 회차를 입력해 주세요. 다음 단계에서 공연장과 좌석을 설정해요.'}
    >
      <ProgressSteps
        className="seller-panel"
        label="공연 등록 진행 단계"
        steps={[
          {
            label: '공연 정보·회차',
            note: editingSeating ? '완료' : '작성 중',
            state: editingSeating ? 'completed' : 'active',
            current: !editingSeating,
          },
          {
            label: '공연장·좌석',
            note: editingSeating ? '작성 중' : '대기',
            state: editingSeating ? 'active' : 'waiting',
            current: editingSeating,
          },
        ]}
      />

      <div hidden={editingSeating}>
        <SellerShowDetailsForm showsTo={showsTo} onNext={next} />
      </div>
      {currentDetails && (
        <SellerShowSeatingForm
          details={currentDetails}
          seating={seating}
          performances={sellerPerformances.performances}
          onChange={setSeating}
          onBack={() => { void navigate(-1) }}
          onRegister={register}
        />
      )}
    </SellerPageLayout>
  )
}
