export type BusinessType = 'individual' | 'corporation'

export type SellerApplicationDetails = {
  businessType: BusinessType
  businessName: string
  representative: string
  registrationNumber: string
  mailOrderNumber: string
  address: string
  phone: string
  email: string
  bank: string
  accountNumber: string
  accountHolder: string
}

type ReviewDecision =
  | { status: 'pending' }
  | { status: 'approved'; reviewedAt: number }
  | { status: 'rejected'; reviewedAt: number; reason: string; guidance: string; accountHolderError?: string }

export type SellerApplication = {
  details: SellerApplicationDetails
  submittedAt: number
} & ReviewDecision

export const businessTypeLabels: Record<BusinessType, string> = {
  individual: '개인사업자',
  corporation: '법인사업자',
}

export const settlementBanks = ['국민은행', '신한은행', '우리은행', '하나은행', '농협은행', '기업은행', '카카오뱅크', '토스뱅크']

const exampleDetails: SellerApplicationDetails = {
  businessType: 'individual',
  businessName: '블루웨이브 엔터테인먼트',
  representative: '홍길동',
  registrationNumber: '123-45-*****',
  mailOrderNumber: '2026-서울강남-0000',
  address: '서울시 ○○구 ○○로 00',
  phone: '02-000-0000',
  email: 'contact@example.com',
  bank: '국민은행',
  accountNumber: '123-****-7890',
  accountHolder: '홍길동',
}

const submittedAt = Date.parse('2026-12-17T14:20:00+09:00')

export const sellerApplicationExamples: Record<SellerApplication['status'], SellerApplication> = {
  pending: { status: 'pending', details: exampleDetails, submittedAt },
  rejected: {
    status: 'rejected',
    details: { ...exampleDetails, bank: '신한은행', accountNumber: '987-****-1234', accountHolder: '김철수' },
    submittedAt: Date.parse('2026-12-10T14:20:00+09:00'),
    reviewedAt: Date.parse('2026-12-10T17:02:00+09:00'),
    reason: '예금주 불일치',
    guidance: '정산 계좌의 예금주를 대표자 본인 명의로 수정해 주세요.',
    accountHolderError: '대표자명(홍길동)과 다릅니다.',
  },
  approved: {
    status: 'approved', details: exampleDetails, submittedAt,
    reviewedAt: Date.parse('2026-12-18T10:30:00+09:00'),
  },
}

export function maskSellerApplicationDetails(details: SellerApplicationDetails): SellerApplicationDetails {
  const registrationDigits = details.registrationNumber.replaceAll('-', '')
  const registrationNumber = registrationDigits.includes('*')
    ? details.registrationNumber
    : `${registrationDigits.slice(0, 3)}-${registrationDigits.slice(3, 5)}-*****`
  let accountNumber = details.accountNumber
  if (!accountNumber.includes('*')) {
    accountNumber = accountNumber.length >= 10
      ? `${accountNumber.slice(0, 3)}-****-${accountNumber.slice(-4)}`
      : '*'.repeat(accountNumber.length)
  }
  return { ...details, registrationNumber, accountNumber }
}
