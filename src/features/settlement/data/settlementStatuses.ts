export const settlementStatuses = {
  pending: { label: '정산 대기', tone: 'payout-pending' },
  settled: { label: '정산 완료', tone: 'success' },
} as const

export const payoutStatuses = {
  pending: { label: '지급 대기', tone: 'payout-pending', settlement: settlementStatuses.pending },
  paid: { label: '지급 완료', tone: 'success', settlement: settlementStatuses.settled },
  failed: { label: '지급 실패', tone: 'danger', settlement: settlementStatuses.settled },
} as const

export type PayoutStatus = keyof typeof payoutStatuses
