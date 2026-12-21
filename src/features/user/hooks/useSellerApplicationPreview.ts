import { useState } from 'react'
import { maskSellerApplicationDetails, sellerApplicationExamples } from '../data/sellerApplicationPreview'
import type { SellerApplication, SellerApplicationDetails } from '../data/sellerApplicationPreview'

export function useSellerApplicationPreview(active: boolean, exampleStatus: SellerApplication['status'] | undefined) {
  const [submitted, setSubmitted] = useState<SellerApplication | null>(null)
  const [approvalPreview, setApprovalPreview] = useState<Extract<SellerApplication, { status: 'approved' }> | null>(null)
  const example = exampleStatus ? sellerApplicationExamples[exampleStatus] : null
  const savedApplication = exampleStatus === 'approved' ? approvalPreview : submitted
  const application = active ? savedApplication ?? example : null

  function submit(details: SellerApplicationDetails) {
    if (!active || (application && application.status !== 'rejected')) return false

    setSubmitted({
      status: 'pending',
      submittedAt: Date.now(),
      details: maskSellerApplicationDetails(details),
    })
    return true
  }

  function review(decision: 'approved' | 'rejected') {
    if (!active || application?.status !== 'pending') return false

    const { submittedAt, details } = application
    const reviewedAt = Date.now()
    if (decision === 'approved') {
      // Keep the submitted application available when going back from the approval preview.
      setApprovalPreview({ status: 'approved', submittedAt, details, reviewedAt })
    } else {
      setSubmitted({
        status: 'rejected',
        submittedAt,
        details,
        reviewedAt,
        reason: '정산 계좌 정보 확인 필요',
        guidance: '은행, 계좌번호, 예금주 정보를 확인한 뒤 다시 신청해 주세요.',
      })
    }
    return true
  }

  return {
    application,
    submit,
    review,
    reset: () => {
      setSubmitted(null)
      setApprovalPreview(null)
    },
  }
}

export type SellerApplicationPreview = ReturnType<typeof useSellerApplicationPreview>
