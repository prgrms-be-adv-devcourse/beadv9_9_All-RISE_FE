import type { BusinessType, SellerApplicationDetails } from './sellerApplicationPreview'

export const sellerReviewStatuses = {
  pending: '심사 중',
  approved: '승인',
  rejected: '거절',
} as const

export const sellerReviewAdminEmail = 'admin@zari.kr'

export const sellerRejectionReasons = ['정보 불일치', '휴폐업', '예금주 불일치', '중복 등록', '허위 정보', '기타']

export type SellerReviewStatus = keyof typeof sellerReviewStatuses

type SellerReviewSubmission = {
  id: string
  businessName: string
  businessType: BusinessType
  applicant?: string
  submittedAt?: number
  profile?: Partial<Omit<SellerApplicationDetails, 'businessName' | 'businessType'>>
}

type ReviewAudit = { reviewedAt: number; reviewer: string }

export type SellerReviewDecision =
  | { status: 'approved' }
  | { status: 'rejected'; reason: string; memo: string }

export type AdminSellerReview = SellerReviewSubmission & (
  | { status: 'pending'; submittedAt: number }
  | (ReviewAudit & { status: 'approved' })
  | (ReviewAudit & { status: 'rejected'; reason: string; memo: string })
)

function sampleTime(dateAndTime: string) {
  return Date.parse(`2026-${dateAndTime}:00+09:00`)
}

const bluewaveProfile = {
  representative: '홍길동',
  registrationNumber: '123-45-67890',
  mailOrderNumber: '2026-서울강남-0000',
  address: '서울시 ○○구 ○○로 00',
  phone: '02-000-0000',
  email: 'contact@bluewave.example',
  bank: '국민은행',
  accountNumber: '123-****-7890',
  accountHolder: '홍길동',
}

const pending: AdminSellerReview[] = [
  {
    id: 'bluewave-pending',
    businessName: '블루웨이브 엔터테인먼트',
    businessType: 'individual',
    applicant: '김OO',
    status: 'pending',
    submittedAt: sampleTime('12-14T10:02'),
    profile: bluewaveProfile,
  },
  {
    id: 'stage-one',
    businessName: '스테이지원',
    businessType: 'corporation',
    status: 'pending',
    submittedAt: sampleTime('12-13T17:40'),
  },
  {
    id: 'hangang-sports',
    businessName: '한강 스포츠클럽',
    businessType: 'corporation',
    status: 'pending',
    submittedAt: sampleTime('12-13T09:15'),
  },
]

const otherApprovedSellers = [
  { id: 'lounge-music', businessName: '라운지 뮤직', businessType: 'individual', date: '12-09T11:12' },
  { id: 'arts-hall', businessName: '예술의 홀', businessType: 'corporation', date: '12-05T16:40' },
  { id: 'hanbit', businessName: '한빛 프로덕션', businessType: 'individual', date: '12-02T10:08' },
  { id: 'onstage', businessName: '온스테이지', businessType: 'corporation', date: '11-28T14:20' },
  { id: 'between-stages', businessName: '무대사이', businessType: 'individual', date: '11-25T11:35' },
  { id: 'flow', businessName: '플로우 공연기획', businessType: 'corporation', date: '11-21T16:50' },
  { id: 'art-step', businessName: '아트스텝', businessType: 'individual', date: '11-19T13:10' },
  { id: 'seoga', businessName: '서가 프로덕션', businessType: 'corporation', date: '11-16T10:15' },
  { id: 'cinema-music', businessName: '시네마 뮤직', businessType: 'individual', date: '11-13T15:05' },
  { id: 'afternoon', businessName: '오후 공연기획', businessType: 'corporation', date: '11-10T14:25' },
  { id: 'small-stage', businessName: '작은 무대', businessType: 'individual', date: '11-06T11:40' },
] as const

const approved: AdminSellerReview[] = [
  {
    id: 'dream-art',
    businessName: '드림 아트 컴퍼니',
    businessType: 'corporation',
    applicant: '이OO',
    status: 'approved',
    submittedAt: sampleTime('12-10T14:22'),
    reviewedAt: sampleTime('12-11T15:30'),
    reviewer: sellerReviewAdminEmail,
    profile: {
      representative: '이준호',
      registrationNumber: '220-81-12345',
      mailOrderNumber: '2025-서울종로-0000',
      address: '서울시 ○○구 ○○로 11',
      phone: '02-000-1111',
      email: 'help@dreamart.example',
      bank: '신한은행',
      accountNumber: '123-****-4567',
      accountHolder: '(주)드림아트컴퍼니',
    },
  },
  ...otherApprovedSellers.map<AdminSellerReview>(({ date, ...seller }) => ({
    ...seller,
    status: 'approved',
    reviewedAt: sampleTime(date),
    reviewer: sellerReviewAdminEmail,
  })),
]

const rejected: AdminSellerReview[] = [
  {
    id: 'lighthouse',
    businessName: '라이트하우스',
    businessType: 'individual',
    applicant: '최OO',
    status: 'rejected',
    reviewedAt: sampleTime('12-10T17:02'),
    reviewer: sellerReviewAdminEmail,
    reason: '예금주 불일치',
    memo: '정산 계좌 예금주가 대표자명과 다릅니다. 대표자 본인 명의 계좌로 다시 신청해 주세요.',
    profile: {
      representative: '최은하',
      registrationNumber: '105-12-34567',
      address: '서울시 ○○구 ○○로 22',
      phone: '02-000-2222',
      email: 'hello@lighthouse.example',
      bank: '우리은행',
      accountNumber: '987-****-1234',
      accountHolder: '김철수',
    },
  },
  {
    id: 'orange-media',
    businessName: '오렌지 미디어',
    businessType: 'corporation',
    status: 'rejected',
    reviewedAt: sampleTime('12-08T09:44'),
    reviewer: sellerReviewAdminEmail,
    reason: '정보 불일치',
    memo: '신청서에 입력한 사업자 정보를 다시 확인해 주세요.',
  },
  {
    id: 'bluewave-rejected',
    businessName: '블루웨이브 엔터테인먼트',
    businessType: 'individual',
    status: 'rejected',
    reviewedAt: sampleTime('12-06T13:20'),
    reviewer: sellerReviewAdminEmail,
    reason: '정보 불일치',
    memo: '사업자등록증과 신청서의 기재 내용을 확인한 뒤 다시 신청해 주세요.',
  },
  {
    id: 'sky-planning',
    businessName: '하늘 기획',
    businessType: 'corporation',
    status: 'rejected',
    reviewedAt: sampleTime('12-01T16:05'),
    reviewer: sellerReviewAdminEmail,
    reason: '중복 등록',
    memo: '같은 사업자로 접수된 기존 신청 내용을 확인해 주세요.',
  },
]

export const adminSellerReviewPreview = [...pending, ...approved, ...rejected]

export function sellerReviewListTime(review: AdminSellerReview) {
  return review.status === 'pending' ? review.submittedAt : review.reviewedAt
}

export function getAdminSellerReviewPage(
  reviews: readonly AdminSellerReview[],
  status: SellerReviewStatus,
  requestedPage: number,
) {
  const pageSize = 4
  const matching = reviews.filter((review) => review.status === status)
    .toSorted((first, second) => sellerReviewListTime(second) - sellerReviewListTime(first))
  const total = matching.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1
  const offset = (page - 1) * pageSize

  return { items: matching.slice(offset, offset + pageSize), page, total, totalPages }
}
