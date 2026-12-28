export const adminOrderStatusLabels = {
  pending: '결제 대기',
  paying: '결제 중',
  paid: '결제 완료',
  failed: '결제 실패',
  expired: '만료',
  cancelled: '취소 완료',
  compensation: '보상 필요',
} as const

export type AdminOrderStatus = keyof typeof adminOrderStatusLabels

export type AdminOrderStep = {
  label: string
  state: 'complete' | 'failed' | 'waiting'
  time?: string
}

export type AdminOrderPreview = {
  id: string
  orderedAt: string
  member: string
  memberId?: string
  performance: string
  session?: string
  seats: number
  seatLabel?: string
  amount: number
  status: AdminOrderStatus
  steps?: readonly AdminOrderStep[]
  note?: string
}

export const adminOrderSummary = [
  { label: '오늘 결제 완료', value: '38건', note: '4,812,000원', status: 'paid' },
  { label: '결제 실패', value: '3건', note: '모두 보상 완료', status: 'failed' },
  { label: '보상 필요', value: '2건', note: '환불 재시도 대기', status: 'compensation' },
  { label: '오늘 취소', value: '5건', note: '환불 612,000원', status: 'cancelled' },
] as const

export const adminOrderPreviewDate = '2026-12-18T00:00:00+09:00'

export const adminOrdersPreview: readonly AdminOrderPreview[] = [
  {
    id: 'ORD-20261217-0061',
    orderedAt: '2026-12-17T20:12:00+09:00',
    member: '김민지',
    performance: '재즈 나잇 인 서울',
    seats: 1,
    amount: 154000,
    status: 'paid',
  },
  {
    id: 'ORD-20261217-0060',
    orderedAt: '2026-12-17T19:58:00+09:00',
    member: '이도현',
    performance: '윈터 라이브 2026',
    seats: 2,
    amount: 264000,
    status: 'paying',
  },
  {
    id: 'ORD-20261217-0058',
    orderedAt: '2026-12-17T19:40:00+09:00',
    member: '박서연',
    memberId: 'M-10031',
    performance: '작은 우주',
    session: '02.03 (수) 20:00',
    seats: 1,
    seatLabel: '1층 B구역 3열 8번 · S석',
    amount: 88000,
    status: 'failed',
    steps: [
      { label: '주문 생성 · 금액 확정', state: 'complete', time: '19:40:02' },
      { label: '좌석 결제 중 전환 (SEAT-06)', state: 'complete', time: '19:40:05' },
      { label: '예치금 차감 88,000원 (PAY-05)', state: 'complete', time: '19:40:05' },
      { label: '좌석 확정 실패 · 선점 만료', state: 'failed', time: '19:40:06' },
      { label: '예치금 환불 88,000원 · 보상 완료', state: 'complete', time: '19:40:06' },
      { label: '티켓 발급', state: 'waiting' },
    ],
    note: '좌석 확정이 실패해 주문을 완료하지 못했어요. 차감한 예치금은 돌려줬고 좌석은 원래 만료 시각까지 선점 상태로 돌아갔어요.',
  },
  {
    id: 'ORD-20261217-0057',
    orderedAt: '2026-12-17T18:21:00+09:00',
    member: '최유진',
    performance: '윈터 라이브 2026',
    seats: 4,
    amount: 528000,
    status: 'compensation',
  },
  {
    id: 'ORD-20261216-0052',
    orderedAt: '2026-12-16T22:03:00+09:00',
    member: '김민지',
    performance: '오후 네 시의 편지',
    seats: 2,
    amount: 90000,
    status: 'expired',
  },
  {
    id: 'ORD-20261214-0042',
    orderedAt: '2026-12-14T11:20:00+09:00',
    member: '김민지',
    performance: '윈터 라이브 2026',
    seats: 2,
    amount: 264000,
    status: 'paid',
  },
  {
    id: 'ORD-20261201-0031',
    orderedAt: '2026-12-01T15:47:00+09:00',
    member: '김민지',
    performance: '빛의 정원',
    seats: 1,
    amount: 66000,
    status: 'cancelled',
  },
]
