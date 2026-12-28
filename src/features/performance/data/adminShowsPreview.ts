import { performanceCategories, performanceStatusLabels } from './homePerformances'
import { winterLiveSellerSessions } from './sellerPerformancePreview'

export const adminShowCategories = [
  ...performanceCategories,
  { id: 'sports', label: '스포츠' },
] as const

export const adminShowStatusLabels = {
  upcoming: performanceStatusLabels.upcoming,
  available: performanceStatusLabels.available,
  'sold-out': performanceStatusLabels['sold-out'],
  'booking-closed': '예매 종료',
  ended: '공연 종료',
} as const

export type AdminShowCategory = (typeof adminShowCategories)[number]['id']
export type AdminShowStatus = keyof typeof adminShowStatusLabels

type AdminShowSession = {
  id: string
  label: string
  soldSeats: number
  totalSeats: number
  bookingPeriod?: string
  status: AdminShowStatus
}

export type AdminShowPreview = {
  id: string
  title: string
  seller: string
  venue: string
  category: Exclude<AdminShowCategory, 'all'>
  sessionCount: number
  soldSeats: number
  totalSeats: number
  salesAmount: number
  status: AdminShowStatus
  feePercent: number
  registeredAt?: string
  venueSectionCount?: number
  sessions?: AdminShowSession[]
  exchange?: { open: number; completed: number }
}

const winterLiveClosesAt: Readonly<Partial<Record<string, string>>> = {
  'winter-live-1': '01.20 17:30',
  'winter-live-2': '01.21 17:30',
  'winter-live-3': '01.22 16:00',
}

const winterLiveSessions = winterLiveSellerSessions.map<AdminShowSession>((session) => {
  const closesAt = winterLiveClosesAt[session.id]
  return {
    ...session,
    totalSeats: 350,
    bookingPeriod: closesAt ? `12.10 10:00 ~ ${closesAt}` : undefined,
    status: 'available',
  }
})

export const adminShowsPreview: AdminShowPreview[] = [
  {
    id: 'winter-live',
    title: '윈터 라이브 2026',
    seller: '블루웨이브 엔터',
    venue: '블루스퀘어 홀',
    category: 'concert',
    sessionCount: winterLiveSessions.length,
    soldSeats: winterLiveSessions.reduce((total, session) => total + session.soldSeats, 0),
    totalSeats: winterLiveSessions.reduce((total, session) => total + session.totalSeats, 0),
    salesAmount: 68_640_000,
    status: 'available',
    feePercent: 5,
    registeredAt: '2026-12-01',
    venueSectionCount: 6,
    sessions: winterLiveSessions,
    exchange: { open: 4, completed: 9 },
  },
  {
    id: 'day-one',
    title: 'DAY ONE 팬미팅',
    seller: '블루웨이브 엔터',
    venue: '블루스퀘어 홀',
    category: 'fan',
    sessionCount: 1,
    soldSeats: 0,
    totalSeats: 1_050,
    salesAmount: 0,
    status: 'upcoming',
    feePercent: 5,
  },
  {
    id: 'tiny-universe',
    title: '작은 우주',
    seller: '스테이지원',
    venue: '드림 아트센터',
    category: 'musical',
    sessionCount: 6,
    soldSeats: 1_320,
    totalSeats: 1_440,
    salesAmount: 116_160_000,
    status: 'available',
    feePercent: 5,
  },
  {
    id: 'seoul-jazz-night',
    title: '재즈 나잇 인 서울',
    seller: '스테이지원',
    venue: '세종 체임버홀',
    category: 'concert',
    sessionCount: 2,
    soldSeats: 188,
    totalSeats: 400,
    salesAmount: 28_920_000,
    status: 'available',
    feePercent: 5,
  },
  {
    id: 'hangang-season-opener',
    title: '한강 시즌 오프너',
    seller: '한강 스포츠클럽',
    venue: '잠실 실내체육관',
    category: 'sports',
    sessionCount: 1,
    soldSeats: 2_210,
    totalSeats: 2_210,
    salesAmount: 53_300_000,
    status: 'sold-out',
    feePercent: 5,
  },
  {
    id: 'winter-acoustic',
    title: '겨울밤 어쿠스틱',
    seller: '블루웨이브 엔터',
    venue: '드림 소극장',
    category: 'concert',
    sessionCount: 2,
    soldSeats: 276,
    totalSeats: 288,
    salesAmount: 12_420_000,
    status: 'ended',
    feePercent: 5,
  },
]
