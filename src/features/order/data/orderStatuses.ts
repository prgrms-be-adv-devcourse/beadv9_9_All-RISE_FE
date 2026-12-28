export const orderStatuses = {
  pending: { label: '결제 대기', tone: 'neutral' },
  paying: { label: '결제 중', tone: 'info' },
  paid: { label: '결제 완료', tone: 'success' },
  failed: { label: '결제 실패', tone: 'danger' },
  expired: { label: '만료', tone: 'neutral' },
  cancelled: { label: '취소 완료', tone: 'neutral' },
  compensation: { label: '보상 필요', tone: 'warning' },
} as const

export type OrderStatus = keyof typeof orderStatuses
