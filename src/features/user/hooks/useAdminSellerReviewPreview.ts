import { useState } from 'react'
import { adminSellerReviewPreview, sellerReviewAdminEmail } from '../data/adminSellerReviewPreview'
import type { SellerReviewDecision } from '../data/adminSellerReviewPreview'

export function useAdminSellerReviewPreview() {
  const [reviews, setReviews] = useState(adminSellerReviewPreview)
  const counts = reviews.reduce((totals, review) => {
    totals[review.status] += 1
    return totals
  }, { pending: 0, approved: 0, rejected: 0 })

  function decide(id: string, decision: SellerReviewDecision) {
    const reviewedAt = Date.now()
    setReviews((current) => current.map((review) => (
      review.id === id && review.status === 'pending'
        ? { ...review, ...decision, reviewedAt, reviewer: sellerReviewAdminEmail }
        : review
    )))
  }

  return { reviews, counts, decide }
}

export type AdminSellerReviewPreview = ReturnType<typeof useAdminSellerReviewPreview>
