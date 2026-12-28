export const adminExchangeFilterLabels = {
  all: '전체',
  completed: '교환 완료',
  open: '진행 중 글',
  closed: '만료·취소',
  failed: '실패',
} as const

export type AdminExchangeFilter = keyof typeof adminExchangeFilterLabels
export type AdminExchangeStatus = Exclude<AdminExchangeFilter, 'all'>

export const adminExchangeStatusLabels: Record<AdminExchangeStatus, string> = {
  completed: '교환 완료',
  open: '교환 대기',
  closed: '교환 취소',
  failed: '교환 실패 · 되돌림',
}

export type AdminExchangeParty = {
  member: string
  before: string
  after?: string
  beforeSeat?: string
  afterSeat?: string
}

export type AdminExchangeStep = {
  label: string
  at: number
  status: AdminExchangeStatus
}

export type AdminExchangeRecord = {
  id: string
  at: number
  performance: string
  session: string
  grade: string
  status: AdminExchangeStatus
  poster: AdminExchangeParty
  proposer?: AdminExchangeParty
  note?: string
  history?: readonly AdminExchangeStep[]
}

export const adminExchangeSummary = [
  { title: '진행 중 교환 글', value: '27개', note: '받은 제안 41건' },
  { title: '오늘 교환 완료', value: '9건', note: '이번 달 118건' },
  { title: '교환 실패', value: '1건', note: '자동으로 되돌림' },
  { title: '기한 만료', value: '12건', note: '이번 주' },
] as const

export const adminExchangeRecords: readonly AdminExchangeRecord[] = [
  {
    id: 'winter-live-1288',
    at: Date.parse('2026-12-17T20:41:00+09:00'),
    performance: '윈터 라이브 2026',
    session: '1회차 · 01.20 19:30',
    grade: 'R석',
    status: 'completed',
    poster: { member: '김**', before: 'TK-7F3A-0916', after: 'TK-7F3A-1288', beforeSeat: 'C구역 E열 6번', afterSeat: 'D구역 E열 10번' },
    proposer: { member: '박**', before: 'TK-7F3A-0981', after: 'TK-7F3A-1289', beforeSeat: 'D구역 E열 10번', afterSeat: 'C구역 E열 6번' },
    history: [
      { label: 'TK-7F3A-0916 발급 · 김민지 · C구역 E열 6번', at: Date.parse('2026-12-14T11:20:00+09:00'), status: 'completed' },
      { label: '교환 글 등록 · 교환 대기', at: Date.parse('2026-12-17T09:12:00+09:00'), status: 'completed' },
      { label: '교환 수락 · 0916 EXCHANGED(무효)', at: Date.parse('2026-12-17T20:41:00+09:00'), status: 'completed' },
      { label: 'TK-7F3A-1288 발급 · 김민지 · D구역 E열 10번', at: Date.parse('2026-12-17T20:41:00+09:00'), status: 'completed' },
    ],
  },
  {
    id: 'tiny-universe-0640',
    at: Date.parse('2026-12-17T18:05:00+09:00'),
    performance: '작은 우주',
    session: '02.03 20:00',
    grade: 'S석',
    status: 'completed',
    poster: { member: '이**', before: 'TK-2C81-0512', after: 'TK-2C81-0640' },
    proposer: { member: '정**', before: 'TK-2C81-0530', after: 'TK-2C81-0641' },
  },
  {
    id: 'winter-live-0420',
    at: Date.parse('2026-12-16T22:30:00+09:00'),
    performance: '윈터 라이브 2026',
    session: '2회차 · 01.21 19:30',
    grade: 'VIP석',
    status: 'failed',
    poster: { member: '최**', before: 'TK-7F3A-0420' },
    note: '수락 중 상대 티켓 상태가 변경됐어요.',
  },
  {
    id: 'tiny-universe-0444',
    at: Date.parse('2026-12-13T14:02:00+09:00'),
    performance: '작은 우주',
    session: '02.03 20:00',
    grade: 'S석',
    status: 'completed',
    poster: { member: '김**', before: 'TK-2C81-0391', after: 'TK-2C81-0444' },
    proposer: { member: '한**', before: 'TK-2C81-0402', after: 'TK-2C81-0445' },
  },
  {
    id: 'winter-live-0914',
    at: Date.parse('2026-12-12T18:26:00+09:00'),
    performance: '윈터 라이브 2026',
    session: '1회차 · 01.20 19:30',
    grade: 'R석',
    status: 'open',
    poster: { member: '김**', before: 'TK-7F3A-0914', beforeSeat: 'C구역 E열 4번' },
    note: '교환 제안 1건 · 수락 대기',
  },
  {
    id: 'garden-of-light-0217',
    at: Date.parse('2026-12-11T12:25:00+09:00'),
    performance: '빛의 정원',
    session: '2회차 · 12.21 19:30',
    grade: 'S석',
    status: 'closed',
    poster: { member: '윤**', before: 'TK-3F26-0217', beforeSeat: 'B구역 7열 4번' },
    note: '글 등록자가 교환을 취소했어요.',
  },
]
