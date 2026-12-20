const EXCHANGE_CUTOFF_MS = 24 * 60 * 60 * 1_000

const sessionDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export const exchangeSessions = [
  {
    id: 'winter-live-1',
    title: '윈터 라이브 2026',
    sessionNumber: 1,
    venue: '블루스퀘어 홀',
    startsAt: Date.parse('2027-01-20T19:30:00+09:00'),
  },
  {
    id: 'garden-of-light-2',
    title: '빛의 정원',
    sessionNumber: 2,
    venue: '드림 아트센터',
    startsAt: Date.parse('2026-12-21T19:30:00+09:00'),
  },
].map((session) => {
  const deadline = session.startsAt - EXCHANGE_CUTOFF_MS
  return {
    ...session,
    label: `${session.title} · ${session.sessionNumber}회차 · ${sessionDateFormatter.format(session.startsAt)}`,
    deadline,
    deadlineLabel: sessionDateFormatter.format(deadline),
  }
})

export type ExchangeSession = (typeof exchangeSessions)[number]

export function getExchangeSession(sessionId: string | null) {
  return exchangeSessions.find((session) => session.id === sessionId)
}

const [winterLiveSession, gardenOfLightSession] = exchangeSessions

export type ExchangeTicket = {
  ticketNumber: string
  sessionId: string
  seat: string
  grade: string
}

export type ExchangeListing = {
  id: string
  sessionId: string
  seat: string
  grade: string
  memo: string
  postedLabel: string
  otherProposalCount: number
}

export const exchangeListings: ExchangeListing[] = [
  { id: 'winter-cb3', sessionId: winterLiveSession.id, seat: 'C구역 B열 3번', grade: 'R석', memo: 'E열 근처 R석이면 어디든 좋아요', postedLabel: '10분 전', otherProposalCount: 0 },
  { id: 'winter-de9', sessionId: winterLiveSession.id, seat: 'D구역 E열 9번', grade: 'R석', memo: '친구가 E열 7번이라 C구역 E열 쪽 원해요', postedLabel: '25분 전', otherProposalCount: 2 },
  { id: 'winter-cg11', sessionId: winterLiveSession.id, seat: 'C구역 G열 11번', grade: 'R석', memo: '앞쪽 열과 바꾸고 싶어요', postedLabel: '1시간 전', otherProposalCount: 1 },
  { id: 'winter-ea2', sessionId: winterLiveSession.id, seat: 'E구역 A열 2번', grade: 'S석', memo: 'S석끼리 교환 원해요', postedLabel: '2시간 전', otherProposalCount: 0 },
  { id: 'garden-a46', sessionId: gardenOfLightSession.id, seat: 'A구역 4열 6번', grade: 'S석', memo: 'B구역 통로 쪽 좌석을 찾고 있어요', postedLabel: '어제', otherProposalCount: 1 },
  { id: 'garden-b95', sessionId: gardenOfLightSession.id, seat: 'B구역 9열 5번', grade: 'S석', memo: '일행이 있는 7열 근처면 좋아요', postedLabel: '어제', otherProposalCount: 0 },
]

type ReceivedProposal = {
  id: string
  name: string
  seat: string
  sentLabel: string
}

export type MyExchangePost = {
  id: string
  ticket: ExchangeTicket
  memo: string
  receivedProposals: ReceivedProposal[]
}

export type SentExchangeProposal = {
  id: string
  listingId: string
  listingSeat: string
  ticket: ExchangeTicket
  status: 'pending' | 'rejected' | 'expired' | 'withdrawn'
  note?: string
}

export type ExchangeReceipt = {
  id: string
  sessionLabel: string
  completedAt: number
  sentTicket: ExchangeTicket
  receivedTicket: ExchangeTicket
  rejectedProposalCount: number
}

export type ExchangePreviewData = {
  tickets: ExchangeTicket[]
  posts: MyExchangePost[]
  sentProposals: SentExchangeProposal[]
  history: ExchangeReceipt[]
  nextId: number
}

const postTicket: ExchangeTicket = { ticketNumber: 'TK-7F3A-0916', sessionId: winterLiveSession.id, seat: 'C구역 E열 6번', grade: 'R석' }
const sentTicket: ExchangeTicket = { ticketNumber: 'TK-7F3A-0914', sessionId: winterLiveSession.id, seat: 'C구역 E열 4번', grade: 'R석' }
const availableTicket: ExchangeTicket = { ticketNumber: 'TK-7F3A-0915', sessionId: winterLiveSession.id, seat: 'C구역 E열 5번', grade: 'R석' }
const gardenTicket: ExchangeTicket = { ticketNumber: 'TK-3F26-0217', sessionId: gardenOfLightSession.id, seat: 'B구역 7열 4번', grade: 'S석' }

const receivedTicket: ExchangeTicket = { ticketNumber: 'TK-2C81-0444', sessionId: 'tiny-universe-1', seat: 'B구역 7열 4번', grade: 'S석' }

export const initialExchangeData: ExchangePreviewData = {
  nextId: 1,
  tickets: [availableTicket, postTicket, sentTicket, gardenTicket, receivedTicket],
  posts: [
    {
      id: 'winter-ce6',
      ticket: postTicket,
      memo: 'D구역 E열 9번 근처 R석 원해요',
      receivedProposals: [
        { id: 'park', name: '박**', seat: 'D구역 E열 10번', sentLabel: '5분 전' },
        { id: 'lee', name: '이**', seat: 'D구역 F열 9번', sentLabel: '18분 전' },
      ],
    },
  ],
  sentProposals: [
    { id: 'sent-cb3', listingId: 'winter-cb3', listingSeat: 'C구역 B열 3번', ticket: sentTicket, status: 'pending' },
    { id: 'sent-cg11', listingId: 'winter-cg11', listingSeat: 'C구역 G열 11번', ticket: availableTicket, status: 'rejected', note: '다른 제안이 수락됨' },
    { id: 'sent-da1', listingId: 'winter-da1', listingSeat: 'D구역 A열 1번', ticket: availableTicket, status: 'expired', note: '교환 마감이 지남' },
  ],
  history: [
    {
      id: 'tiny-universe-b4',
      sessionLabel: '작은 우주',
      completedAt: Date.parse('2026-12-13T14:02:00+09:00'),
      sentTicket: { ticketNumber: 'TK-2C81-0391', sessionId: 'tiny-universe-1', seat: 'B구역 9열 4번', grade: 'S석' },
      receivedTicket,
      rejectedProposalCount: 0,
    },
  ],
}

const exchangeDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function formatExchangeDate(timestamp: number) {
  return exchangeDateFormatter.format(timestamp)
}
