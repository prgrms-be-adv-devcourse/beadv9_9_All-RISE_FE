import type { CategoryId } from './homePerformances'

export type SellerShowSession = {
  id: string
  startsAt: string
  endsAt: string
  bookingOpensAt: string
  bookingClosesAt: string
}

export type SellerShowDraft = {
  title: string
  category: Exclude<CategoryId, 'all'>
  ageRating: string
  runtime: string
  bookingLimit: number
  cast: string
  organizer: string
  description: string
  attendanceNotes: string
  poster: File | null
  sessions: SellerShowSession[]
}

export const sellerShowFeeRate = 0.05

export const sellerSeatGrades = ['VIP', 'R', 'S', 'A'] as const

export type SellerSeatGrade = (typeof sellerSeatGrades)[number]

type SellerVenueZone = {
  name: string
  seats: number
  suggestedGrade: SellerSeatGrade
}

type SellerVenue = {
  id: string
  name: string
  zones: SellerVenueZone[]
  totalSeats: number
}

function makeVenue(
  id: string,
  name: string,
  seatCounts: number[],
  grades: SellerSeatGrade[],
): SellerVenue {
  return {
    id,
    name,
    totalSeats: seatCounts.reduce((total, seats) => total + seats, 0),
    zones: seatCounts.map((seats, index) => ({
      name: String.fromCharCode(65 + index) + '구역',
      seats,
      suggestedGrade: grades[index],
    })),
  }
}

export const sellerShowVenues = [
  makeVenue('blue-square', '블루스퀘어 홀', [120, 120, 180, 180, 220, 230], ['VIP', 'VIP', 'R', 'R', 'S', 'A']),
  makeVenue('dream-arts', '드림 아트센터', [100, 100, 140, 140, 160, 160, 220, 220], ['VIP', 'VIP', 'R', 'R', 'S', 'S', 'A', 'A']),
  makeVenue('olympic', '올림픽홀', [120, 120, 180, 180, 240, 240, 300, 300, 360, 360], ['VIP', 'VIP', 'R', 'R', 'S', 'S', 'A', 'A', 'A', 'A']),
  makeVenue('daehakro', '대학로 소극장 1관', [144, 144], ['R', 'S']),
  makeVenue(
    'hangang', '한강 야구장',
    [500, 500, 600, 600, 700, 700, 800, 800, 900, 900, 1100, 1100, 1400, 1400],
    ['VIP', 'VIP', 'R', 'R', 'R', 'R', 'S', 'S', 'S', 'S', 'A', 'A', 'A', 'A'],
  ),
] as const

export type SellerZoneInput = {
  grade: SellerSeatGrade
  price: string
}

export type SellerSeatingDraft = {
  venueId: string
  pricing: Partial<Record<string, SellerZoneInput[]>>
}

export type SellerShowRegistration = SellerShowDraft & {
  venue: string
  feeRate: number
  zones: { name: string; seats: number; grade: SellerSeatGrade; price: number }[]
}

export type SellerTimeRange = Pick<SellerShowSession, 'startsAt' | 'endsAt'>

export function sellerShowTime(value: string) {
  return Date.parse(value + '+09:00')
}

export function findOverlappingSellerSession(sessions: SellerTimeRange[], existing: SellerTimeRange[]) {
  return sessions.findIndex((session, index) =>
    [...existing, ...sessions.slice(0, index)].some((other) =>
      sellerShowTime(session.startsAt) < sellerShowTime(other.endsAt) &&
      sellerShowTime(other.startsAt) < sellerShowTime(session.endsAt),
    ),
  )
}
