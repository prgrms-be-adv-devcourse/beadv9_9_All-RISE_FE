import { useId, useState } from 'react'
import { reviewedSellerPerformances } from '@/features/performance/data/sellerPerformancePreview'
import { reviewedSellerSettlements } from '@/features/settlement/data/sellerSettlementPreview'
import { sellerRejectionReasons } from '../data/adminSellerReviewPreview'
import type { AdminSellerReview, SellerReviewDecision } from '../data/adminSellerReviewPreview'
import { businessTypeLabels } from '../data/sellerApplicationPreview'
import { sellerReviewStatuses } from '../data/sellerReviewStatuses'

const detailDate = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  hourCycle: 'h23', timeZone: 'Asia/Seoul',
})

const performanceLabels = { available: '예매 중', upcoming: '예매 예정', ended: '공연 종료' }

function ReviewChecks({ review }: { review: AdminSellerReview }) {
  const accountHolder = review.businessType === 'individual' ? '대표자명' : '법인명'
  const accountMatches = review.status !== 'rejected' || review.reason !== '예금주 불일치'
  const checks = [
    { label: '사업자등록번호 형식·체크섬 일치', passed: true },
    { label: `예금주와 ${accountHolder} ${accountMatches ? '일치' : '불일치'}`, passed: accountMatches },
    { label: '같은 사업자번호로 승인된 판매자 없음', passed: true },
    { label: '신청 회원 정상 상태', passed: true },
  ]

  return (
    <section className="admin-seller-review__section">
      <h3>{review.status === 'pending' ? '승인 전 확인' : '승인 전 확인 결과'}</h3>
      <ul className="admin-seller-review__checks">
        {checks.map(({ label, passed }) => (
          <li key={label} data-passed={passed}>
            <span className="admin-seller-review__check-mark" aria-label={passed ? '통과' : '확인 필요'}>
              {passed ? '✓' : '×'}
            </span>
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}

function ReviewDecisionForm({ onDecision }: { onDecision: (decision: SellerReviewDecision) => void }) {
  const [reason, setReason] = useState('')
  const [memo, setMemo] = useState('')

  return (
    <form
      className="admin-seller-review__form"
      onSubmit={(event) => {
        event.preventDefault()
        if (reason && memo.trim()) onDecision({ status: 'rejected', reason, memo: memo.trim() })
      }}
    >
      <label>
        거절 사유
        <select value={reason} required onChange={(event) => setReason(event.target.value)}>
          <option value="">사유 선택</option>
          {sellerRejectionReasons.map((reason) => <option key={reason}>{reason}</option>)}
        </select>
      </label>
      <label>
        관리자 메모
        <textarea
          value={memo}
          required
          rows={3}
          placeholder="거절 시 필수이며 신청자에게 표시돼요."
          onChange={(event) => setMemo(event.target.value)}
        />
      </label>
      <div className="admin-seller-review__actions">
        <button type="submit" className="admin-seller-review__reject" disabled={!reason || !memo.trim()}>거절</button>
        <button type="button" className="admin-seller-review__primary" onClick={() => onDecision({ status: 'approved' })}>
          승인
        </button>
      </div>
    </form>
  )
}

function BusinessInformation({ review }: { review: AdminSellerReview }) {
  const profile = review.profile
  const phoneAndEmail = [profile?.phone, profile?.email].filter(Boolean).join(' · ')
  const bankAccount = [profile?.bank, profile?.accountNumber].filter(Boolean).join(' ')
  const settlement = [bankAccount, profile?.accountHolder ? `예금주 ${profile.accountHolder}` : ''].filter(Boolean).join(' · ')
  const fields = [
    ['사업자 유형', businessTypeLabels[review.businessType]],
    ['대표자명', profile?.representative],
    ['사업자등록번호', profile?.registrationNumber],
    ['통신판매업 신고', profile?.mailOrderNumber],
    ['사업장 주소', profile?.address],
    ['연락처', phoneAndEmail],
    ['정산 계좌', settlement],
  ]

  return (
    <section aria-label="사업자 정보">
      <dl className="admin-seller-review__fields">
        {fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}
      </dl>
    </section>
  )
}

function ApprovedSellerDetail({ review }: { review: Extract<AdminSellerReview, { status: 'approved' }> }) {
  const [view, setView] = useState<'settlements' | 'performances' | null>(null)
  const detailsId = useId()
  const performances = reviewedSellerPerformances[review.id] ?? []
  const settlements = reviewedSellerSettlements[review.id] ?? []
  const onSaleCount = performances.filter(({ status }) => status === 'available').length
  const completedSettlements = settlements.filter(({ status }) => status === 'paid')
  const settlementAmount = completedSettlements.reduce((total, { payoutAmount }) => total + payoutAmount, 0)

  return (
    <>
      <dl className="admin-seller-review__metrics" aria-label="승인 판매자 요약">
        <div><dt>승인일</dt><dd><time dateTime={new Date(review.reviewedAt).toISOString()}>{detailDate.format(review.reviewedAt)}</time></dd></div>
        <div><dt>승인 관리자</dt><dd>{review.reviewer}</dd></div>
        <div><dt>등록한 공연</dt><dd>{performances.length}개 · 판매 중 {onSaleCount}</dd></div>
        <div><dt>정산 완료</dt><dd>{completedSettlements.length}건 · {settlementAmount.toLocaleString('ko-KR')}원</dd></div>
      </dl>

      <BusinessInformation review={review} />

      <section className="admin-seller-review__history">
        <h3>승인 이력</h3>
        <p>
          {review.submittedAt != null && (
            <><time dateTime={new Date(review.submittedAt).toISOString()}>{detailDate.format(review.submittedAt)}</time> 신청 → </>
          )}
          <time dateTime={new Date(review.reviewedAt).toISOString()}>{detailDate.format(review.reviewedAt)}</time> 승인
        </p>
        <p>승인 후 다시 로그인하면 판매자 센터를 이용할 수 있어요.</p>
      </section>

      <div className="admin-seller-review__actions">
        <button
          type="button"
          aria-expanded={view === 'settlements'}
          aria-controls={detailsId}
          onClick={() => setView((current) => current === 'settlements' ? null : 'settlements')}
        >
          정산 내역 보기
        </button>
        <button
          type="button"
          className="admin-seller-review__primary"
          aria-expanded={view === 'performances'}
          aria-controls={detailsId}
          onClick={() => setView((current) => current === 'performances' ? null : 'performances')}
        >
          등록 공연 보기
        </button>
      </div>
      <div id={detailsId} className="admin-seller-review__activity-preview" hidden={view === null}>
        {view === 'settlements' && (
          <>
            <h3>정산 내역</h3>
            {settlements.length ? (
              <ul className="admin-seller-review__activity-rows" aria-label="공연별 정산 내역">
                {settlements.map(({ id, title, month, status, payoutAmount }) => (
                  <li key={id}>
                    <div><strong>{title}</strong><span>{month} · {status === 'paid' ? '정산 완료' : '정산 대기'}</span></div>
                    <strong>{payoutAmount.toLocaleString('ko-KR')}원</strong>
                  </li>
                ))}
              </ul>
            ) : <p>표시할 예시 정산 내역이 없어요.</p>}
          </>
        )}
        {view === 'performances' && (
          <>
            <h3>등록 공연</h3>
            {performances.length ? (
              <ul className="admin-seller-review__activity-rows" aria-label="등록 공연 목록">
                {performances.map(({ id, title, status }) => (
                  <li key={id}><strong>{title}</strong><span>{performanceLabels[status]}</span></li>
                ))}
              </ul>
            ) : <p>표시할 예시 공연이 없어요.</p>}
          </>
        )}
      </div>
    </>
  )
}

export default function AdminSellerReviewDetail({ review, onDecision }: {
  review: AdminSellerReview
  onDecision: (decision: SellerReviewDecision) => void
}) {
  return (
    <article className="admin-seller-review">
      <header className="admin-seller-review__heading" data-status={review.status}>
        <div className="admin-seller-review__title">
          <h2>{review.businessName}</h2>
          <span className="admin-seller-review__badge">{sellerReviewStatuses[review.status]}</span>
        </div>
        {review.applicant && (
          <p>{review.status === 'approved' ? '판매자 회원' : '신청 회원'} {review.applicant} (정상)</p>
        )}
      </header>

      {review.status === 'approved' && <ApprovedSellerDetail review={review} />}

      {review.status === 'rejected' && (
        <section className="admin-seller-review__rejection">
          <h3>{review.reason}</h3>
          <p><time dateTime={new Date(review.reviewedAt).toISOString()}>{detailDate.format(review.reviewedAt)}</time> · {review.reviewer}</p>
          <div className="admin-seller-review__memo">
            <h4>관리자 메모 (신청자에게 표시)</h4>
            <p>{review.memo}</p>
          </div>
        </section>
      )}

      {review.status !== 'approved' && <BusinessInformation review={review} />}

      {review.status === 'pending' && (
        <>
          <ReviewChecks review={review} />
          <ReviewDecisionForm onDecision={onDecision} />
        </>
      )}

      {review.status === 'rejected' && (
        <>
          {review.reason === '예금주 불일치' && <ReviewChecks review={review} />}
          <section className="admin-seller-review__section">
            <h3>재신청 가능</h3>
            <p>신청자가 정보를 고쳐 다시 신청하면 심사 중 목록에 표시됩니다.</p>
          </section>
        </>
      )}
    </article>
  )
}
