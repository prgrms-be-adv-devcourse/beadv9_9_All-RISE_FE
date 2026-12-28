export const exchangeStatuses = {
  completed: { label: '교환 완료', tone: 'success' },
  open: { label: '교환 대기', tone: 'warning' },
  closed: { label: '교환 취소', tone: 'neutral' },
  failed: { label: '교환 실패 · 되돌림', tone: 'danger' },
  expired: { label: '만료', tone: 'neutral' },
} as const
