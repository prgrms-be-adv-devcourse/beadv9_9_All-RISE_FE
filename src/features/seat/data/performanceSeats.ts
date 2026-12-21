import type { PerformanceDetailInfo, PerformanceSession } from '@/features/performance/data/performanceDetails'

type SeatGrade = PerformanceDetailInfo['grades'][number]

export type PerformanceSeat = {
  id: string
  number: number
  label: string
  grade: string
  price: number
  available: boolean
}

export type PerformanceSeatSection = {
  id: string
  grade: SeatGrade
  rows: { label: string; seats: PerformanceSeat[] }[]
}

const SEATS_PER_ROW = 12
const rowLabels = 'ABCDEFGH'

const blueSquareSections = [
  { id: 'A', gradeId: 'vip', availableByRow: [
    [10],
    [9],
    [2],
    [6],
    [],
  ] },
  { id: 'B', gradeId: 'vip', availableByRow: [
    [4, 7],
    [2, 12],
    [9, 11],
    [2],
    [5],
  ] },
  { id: 'C', gradeId: 'r', availableByRow: [
    [6, 7, 8, 9, 12],
    [4, 6, 7],
    [5, 7],
    [2],
    [3, 5, 6, 9, 10, 11],
    [],
    [2, 3, 4, 5, 6, 12],
    [],
  ] },
  { id: 'D', gradeId: 'r', availableByRow: [
    [5, 8, 9, 11],
    [1, 2, 7, 12],
    [1, 3, 8],
    [3, 5, 8, 11, 12],
    [7, 10, 11, 12],
    [4, 7, 9, 11, 12],
    [1, 2, 3, 8, 10, 11],
    [2, 4, 6, 8, 10, 12],
  ] },
  { id: 'E', gradeId: 's', availableByRow: [
    [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12],
    [1, 2, 4, 6, 7, 8, 10, 11],
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12],
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    [3, 4, 5, 6, 7, 9, 10, 11],
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12],
    [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12],
  ] },
  { id: 'F', gradeId: 'a', availableByRow: [
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    [2, 4, 5, 6, 8, 9, 10, 11, 12],
    [1, 3, 4, 6, 7, 8, 10, 11, 12],
    [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12],
    [1, 3, 4, 5, 6, 7, 9, 10, 11, 12],
    [2, 3, 4, 6, 7, 8, 9, 10, 11, 12],
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  ] },
]

export function getPerformanceSeatId(performanceId: string, sessionId: string, seatLabel: string) {
  return `${performanceId}:${sessionId}:${seatLabel}`
}

export function getPerformanceSeatSections(
  performanceId: string,
  session: PerformanceSession,
  grades: PerformanceDetailInfo['grades'],
): PerformanceSeatSection[] {
  const remaining = { ...session.remainingByGrade }

  return blueSquareSections.flatMap((section) => {
    const grade = grades.find((priceGrade) => priceGrade.id === section.gradeId)
    if (!grade) return []

    const rows = section.availableByRow.map((availableNumbers, rowIndex) => {
      const rowLabel = rowLabels[rowIndex]
      const seats = Array.from({ length: SEATS_PER_ROW }, (_, index) => {
        const number = index + 1
        const label = `${section.id}구역 ${rowLabel}열 ${number}번`
        // The first-session sample already has these two seats held in the cart.
        const initiallyHeld = performanceId === 'winter-live' && session.id === '1'
          && section.id === 'C' && rowLabel === 'E' && (number === 5 || number === 6)
        const availableCount = remaining[grade.id] ?? 0
        const available = availableNumbers.includes(number) && (availableCount > 0 || initiallyHeld)
        if (available && !initiallyHeld) remaining[grade.id] = availableCount - 1

        return {
          id: getPerformanceSeatId(performanceId, session.id, label),
          number,
          label,
          grade: grade.label,
          price: grade.price,
          available,
        }
      })

      return { label: rowLabel, seats }
    })

    return [{ id: section.id, grade, rows }]
  })
}
