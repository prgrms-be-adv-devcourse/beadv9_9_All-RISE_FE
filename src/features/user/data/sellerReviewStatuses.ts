export const sellerReviewStatuses = {
  pending: '심사 중',
  approved: '승인',
  rejected: '거절',
} as const

export type SellerReviewStatus = keyof typeof sellerReviewStatuses
