import type { WalletTopUpMethod } from '@/features/payment/data/walletPreview'

export const adminWalletTransactionLabels = {
  charge: '충전',
  chargeCancellation: '충전 취소',
  payment: '결제',
  refund: '환불',
  compensation: '보상 환불',
} as const

export type AdminWalletTransactionType = keyof typeof adminWalletTransactionLabels

export type AdminWalletTransaction = {
  id: string
  occurredAt: number
  member: string
  type: AdminWalletTransactionType
  amount: number
  balance: number
  reason: string
  reference?: string
}

export type AdminWalletCharge = {
  id: string
  member: string
  amount: number
  method: WalletTopUpMethod
  status: 'requested' | 'failed' | 'approved'
  detail?: string
  requestedAt: number
}

export const adminWalletChargeLabels = {
  requested: '요청',
  failed: '실패',
  approved: '승인',
} as const

export const adminWalletPreviewEnd = Date.parse('2026-12-18T00:00:00+09:00')

export const adminWalletSummary = [
  { label: '전체 예치금 잔액', value: '182,450,000원', note: '회원 1,284명', tone: 'default' },
  { label: '오늘 충전', value: '4,310,000원', note: '승인 86건', tone: 'positive' },
  { label: '오늘 결제', value: '4,812,000원', note: '38건', tone: 'default' },
  { label: '오래된 충전 요청', value: '1건', note: '요청 상태로 30분 초과', tone: 'warning' },
] as const

export const adminWalletTransactions: readonly AdminWalletTransaction[] = [
  {
    id: 'TX-20261217-8A1F02C4',
    occurredAt: Date.parse('2026-12-17T20:12:00+09:00'),
    member: '김민지',
    type: 'payment',
    amount: -154_000,
    balance: 30_000,
    reason: '주문 ORD-…0061',
    reference: 'ORD-20261217-0061',
  },
  {
    id: 'TX-20261217-77D0E1A9',
    occurredAt: Date.parse('2026-12-17T19:40:00+09:00'),
    member: '박서연',
    type: 'compensation',
    amount: 88_000,
    balance: 88_000,
    reason: '주문 ORD-…0058',
    reference: 'ORD-20261217-0058',
  },
  {
    id: 'TX-20261217-6C3B9D10',
    occurredAt: Date.parse('2026-12-17T19:40:00+09:00'),
    member: '박서연',
    type: 'payment',
    amount: -88_000,
    balance: 0,
    reason: '주문 ORD-…0058',
    reference: 'ORD-20261217-0058',
  },
  {
    id: 'TX-20261217-51F4A2E7',
    occurredAt: Date.parse('2026-12-17T19:31:00+09:00'),
    member: '이도현',
    type: 'charge',
    amount: 50_000,
    balance: 310_000,
    reason: '충전 CHG-…9C21 · 계좌이체',
    reference: 'CHG-20261217-9C21A4E0',
  },
  {
    id: 'TX-20261217-4E92B0D3',
    occurredAt: Date.parse('2026-12-17T17:05:00+09:00'),
    member: '정하은',
    type: 'chargeCancellation',
    amount: -30_000,
    balance: 0,
    reason: '충전 CHG-…11A0',
  },
  {
    id: 'TX-20261217-3A0C7F55',
    occurredAt: Date.parse('2026-12-17T15:44:00+09:00'),
    member: '김민지',
    type: 'refund',
    amount: 66_000,
    balance: 184_000,
    reason: '주문 ORD-…0031 취소',
    reference: 'ORD-20261201-0031',
  },
  {
    id: 'TX-20261213-2835A0F6',
    occurredAt: Date.parse('2026-12-13T09:10:00+09:00'),
    member: '김민지',
    type: 'charge',
    amount: 50_000,
    balance: 184_000,
    reason: '충전 CHG-…2F10 · 계좌이체',
    reference: 'CHG-20261213-2F10B873',
  },
]

export const adminWalletCharges: readonly AdminWalletCharge[] = [
  {
    id: 'CHG-20261217-5D2E88B1',
    member: '최유진',
    amount: 50_000,
    method: 'debit-card',
    status: 'requested',
    detail: '42분째',
    requestedAt: Date.parse('2026-12-17T20:02:00+09:00'),
  },
  {
    id: 'CHG-20261217-1B7740CF',
    member: '김민지',
    amount: 30_000,
    method: 'debit-card',
    status: 'failed',
    detail: '신용카드',
    requestedAt: Date.parse('2026-12-17T18:50:00+09:00'),
  },
  {
    id: 'CHG-20261217-9C21A4E0',
    member: '이도현',
    amount: 50_000,
    method: 'bank-transfer',
    status: 'approved',
    requestedAt: Date.parse('2026-12-17T19:31:00+09:00'),
  },
  {
    id: 'CHG-20261213-2F10B873',
    member: '김민지',
    amount: 50_000,
    method: 'bank-transfer',
    status: 'approved',
    requestedAt: Date.parse('2026-12-13T09:10:00+09:00'),
  },
]
