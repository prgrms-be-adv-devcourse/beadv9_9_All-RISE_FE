import type { SellerShowRegistration, SellerTimeRange } from './sellerShowRegistration'

export type SellerPerformance = {
  id: string
  title: string
  venue: string
  sessionSummary: string
  soldSeats: number
  totalSeats: number
  salesAmount: number
  status: 'available' | 'upcoming' | 'ended'
  schedule?: SellerTimeRange[]
  registration?: SellerShowRegistration
}

export const sellerPerformanceExamples: SellerPerformance[] = [
  {
    id: 'winter-live',
    title: '윈터 라이브 2026',
    venue: '블루스퀘어 홀',
    sessionSummary: '3회차 · 01.20 ~ 01.22',
    soldSeats: 612,
    totalSeats: 1050,
    salesAmount: 68640000,
    status: 'available',
    schedule: [
      { startsAt: '2027-01-20T19:30', endsAt: '2027-01-20T22:00' },
      { startsAt: '2027-01-21T19:30', endsAt: '2027-01-21T22:00' },
      { startsAt: '2027-01-22T18:00', endsAt: '2027-01-22T20:30' },
    ],
  },
  {
    id: 'day-one',
    title: 'DAY ONE 팬미팅',
    venue: '블루스퀘어 홀',
    sessionSummary: '1회차 · 02.14',
    soldSeats: 0,
    totalSeats: 1050,
    salesAmount: 0,
    status: 'upcoming',
  },
  {
    id: 'winter-acoustic',
    title: '겨울밤 어쿠스틱',
    venue: '드림 소극장',
    sessionSummary: '2회차 · 11.28 ~ 11.29',
    soldSeats: 276,
    totalSeats: 288,
    salesAmount: 12420000,
    status: 'ended',
  },
]

export const winterLiveSellerSessions = [
  { id: 'winter-live-1', label: '1회차 · 01.20 (수) 19:30', soldSeats: 308 },
  { id: 'winter-live-2', label: '2회차 · 01.21 (목) 19:30', soldSeats: 263 },
  { id: 'winter-live-3', label: '3회차 · 01.22 (금) 18:00', soldSeats: 41 },
]

type ReviewedSellerPerformance = Pick<SellerPerformance, 'id' | 'title' | 'status'>

export const reviewedSellerPerformances: Partial<Record<string, readonly ReviewedSellerPerformance[]>> = {
  'dream-art': [
    { id: 'dream-art-live', title: '드림 아트 라이브', status: 'available' },
    { id: 'dream-jazz-night', title: '드림 재즈 나이트', status: 'ended' },
  ],
}
