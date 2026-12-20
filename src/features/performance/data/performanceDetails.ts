type PerformanceGrade = {
  id: string
  label: string
  price: number
}

export type PerformanceSession = {
  id: string
  number: number
  dateLabel: string
  time: string
  startsAt: number
  remainingByGrade: Readonly<Record<string, number>>
}

type SellerInfo = {
  name: string
  representative: string
  businessNumber: string
  commerceNumber: string
  address: string
  contact: string
}

export type PerformanceDetailInfo = {
  runtime: string
  ageRating: string
  cast: string
  organizer: string
  description: string
  seller: SellerInfo
  exchangeAvailable: boolean
  sessionSeatLimit: number
  holdMinutes: number
  opensAt: { value: string; label: string }
  grades: PerformanceGrade[]
  sessions: PerformanceSession[]
}

export const performanceDetails: Readonly<Record<string, PerformanceDetailInfo | undefined>> = {
  'winter-live': {
    runtime: '150분 (인터미션 없음)',
    ageRating: '만 7세 이상',
    cast: '루미너스, 하이웨이브',
    organizer: '블루웨이브 엔터테인먼트',
    description: '루미너스와 하이웨이브가 함께하는 겨울 콘서트입니다.',
    seller: {
      name: '블루웨이브 엔터테인먼트',
      representative: '홍길동',
      businessNumber: '123-45-67890',
      commerceNumber: '2026-서울강남-0000',
      address: '서울시 ○○구 ○○로 00',
      contact: '02-000-0000 · contact@bluewave.example',
    },
    exchangeAvailable: true,
    sessionSeatLimit: 4,
    holdMinutes: 8,
    opensAt: { value: '2027-01-05T10:00:00+09:00', label: '2027년 1월 5일 (화) 10:00' },
    grades: [
      { id: 'vip', label: 'VIP석', price: 154_000 },
      { id: 'r', label: 'R석', price: 132_000 },
      { id: 's', label: 'S석', price: 110_000 },
      { id: 'a', label: 'A석', price: 99_000 },
    ],
    sessions: [
      {
        id: '1',
        number: 1,
        dateLabel: '1월 20일 (수)',
        time: '19:30',
        startsAt: Date.parse('2027-01-20T19:30:00+09:00'),
        remainingByGrade: { vip: 12, r: 58, s: 71, a: 73 },
      },
      {
        id: '2',
        number: 2,
        dateLabel: '1월 21일 (목)',
        time: '19:30',
        startsAt: Date.parse('2027-01-21T19:30:00+09:00'),
        remainingByGrade: { vip: 5, r: 18, s: 29, a: 35 },
      },
      {
        id: '3',
        number: 3,
        dateLabel: '1월 22일 (금)',
        time: '18:00',
        startsAt: Date.parse('2027-01-22T18:00:00+09:00'),
        remainingByGrade: { vip: 0, r: 0, s: 0, a: 0 },
      },
    ],
  },
}
