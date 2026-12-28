export const performanceStatuses = {
  upcoming: { label: '예매 예정', tone: 'info' },
  available: { label: '예매 중', tone: 'success' },
  'nearly-sold-out': { label: '매진 임박', tone: 'warning' },
  'sold-out': { label: '매진', tone: 'sold-out' },
  'booking-closed': { label: '예매 종료', tone: 'warning' },
  ongoing: { label: '공연 진행 중', tone: 'warning' },
  ended: { label: '공연 종료', tone: 'neutral' },
} as const

export type PerformanceStatus = keyof typeof performanceStatuses

type SeatSales = { soldSeats: number; totalSeats: number }

export function getPerformanceDisplayStatus(status: PerformanceStatus, sales?: SeatSales): PerformanceStatus {
  if (status === 'available' && sales && sales.totalSeats > 0 && sales.soldSeats / sales.totalSeats >= 0.9) {
    return 'nearly-sold-out'
  }
  return status
}
