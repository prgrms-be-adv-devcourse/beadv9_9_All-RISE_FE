import dayOnePoster from '../assets/day-one.svg'
import winterLivePoster from '../assets/winter-live.svg'
import tinyUniversePoster from '../assets/tiny-universe.svg'
import fourOClockPoster from '../assets/four-oclock.svg'
import newYearOrchestraPoster from '../assets/new-year-orchestra.svg'
import bandLoungePoster from '../assets/band-lounge.svg'
import gardenOfLightPoster from '../assets/garden-of-light.svg'

export const performanceCategories = [
  { id: 'all', label: '전체' },
  { id: 'concert', label: '콘서트' },
  { id: 'musical', label: '뮤지컬' },
  { id: 'play', label: '연극' },
  { id: 'fan', label: '팬미팅' },
  { id: 'classical', label: '클래식/무용' },
] as const

export type CategoryId = (typeof performanceCategories)[number]['id']

export type HomePerformance = {
  id: string
  category: Exclude<CategoryId, 'all'>
  status: 'upcoming' | 'available' | 'sold-out' | 'ongoing'
  title: string
  venue: string
  date: string
  startingPrice: number
  poster: string
  seatSales?: { soldSeats: number; totalSeats: number }
  keywords?: string
}

export const tinyUniverseSeatSales = { soldSeats: 1_320, totalSeats: 1_440 }

export const homePerformances: HomePerformance[] = [
  {
    id: 'day-one',
    category: 'fan',
    status: 'upcoming',
    title: 'DAY ONE 팬미팅',
    venue: '블루스퀘어 홀',
    date: '2027.02.14',
    startingPrice: 77000,
    poster: dayOnePoster,
    keywords: '첫 번째 팬미팅 fan meeting',
  },
  {
    id: 'winter-live',
    category: 'concert',
    status: 'available',
    title: '윈터 라이브 2026',
    venue: '블루스퀘어 홀',
    date: '2027.01.20 ~ 01.22',
    startingPrice: 99000,
    poster: winterLivePoster,
    keywords: 'winter live 루미너스 하이웨이브',
  },
  {
    id: 'tiny-universe',
    category: 'musical',
    status: 'available',
    seatSales: tinyUniverseSeatSales,
    title: '작은 우주',
    venue: '드림 아트센터',
    date: '2027.02.03 ~ 03.30',
    startingPrice: 66000,
    poster: tinyUniversePoster,
    keywords: 'a tiny universe',
  },
  {
    id: 'four-oclock',
    category: 'play',
    status: 'available',
    title: '오후 네 시의 편지',
    venue: '대학로 소극장 1관',
    date: '2027.01.10 ~ 02.28',
    startingPrice: 45000,
    poster: fourOClockPoster,
  },
  {
    id: 'new-year-orchestra',
    category: 'classical',
    status: 'available',
    title: '신년 오케스트라',
    venue: '예술의 홀',
    date: '2027.01.08 19:30',
    startingPrice: 50000,
    poster: newYearOrchestraPoster,
    keywords: 'new year orchestra',
  },
  {
    id: 'band-lounge',
    category: 'concert',
    status: 'sold-out',
    title: '밴드 라운지 투어',
    venue: '올림픽홀',
    date: '2027.01.18',
    startingPrice: 88000,
    poster: bandLoungePoster,
    keywords: 'live tour band lounge',
  },
  {
    id: 'garden-of-light',
    category: 'musical',
    status: 'ongoing',
    title: '빛의 정원',
    venue: '드림 아트센터',
    date: '2026.12.20 ~ 2027.01.12',
    startingPrice: 70000,
    poster: gardenOfLightPoster,
    keywords: 'garden of light',
  },
]

export const partnerVenues = [
  { id: 'blue-square', mark: 'BLUE SQUARE', name: '블루스퀘어 홀' },
  { id: 'dream', mark: 'Dream', name: '드림 아트센터' },
  { id: 'daehakro', mark: '대학로', name: '대학로 소극장 1관' },
  { id: 'arts', mark: 'ARTS', name: '예술의 홀' },
  { id: 'olympic', mark: 'OLYMPIC', name: '올림픽홀' },
]
