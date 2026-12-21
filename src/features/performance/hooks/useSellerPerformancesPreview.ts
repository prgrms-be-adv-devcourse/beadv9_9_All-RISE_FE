import { useState } from 'react'
import { sellerPerformanceExamples } from '../data/sellerPerformancePreview'
import type { SellerPerformance } from '../data/sellerPerformancePreview'
import type { SellerShowRegistration } from '../data/sellerShowRegistration'

export function useSellerPerformancesPreview() {
  const [registered, setRegistered] = useState<SellerPerformance[]>([])

  function register(registration: SellerShowRegistration) {
    const { title, venue, sessions, zones } = registration
    const dates = sessions.map(({ startsAt }) => startsAt.slice(0, 10).replaceAll('-', '.')).sort()
    const start = dates[0]
    const end = dates[dates.length - 1]
    const dateRange = start === end ? start : start + ' ~ ' + end
    const performance: SellerPerformance = {
      id: crypto.randomUUID(),
      title,
      venue,
      sessionSummary: sessions.length + '회차 · ' + dateRange,
      soldSeats: 0,
      totalSeats: zones.reduce((total, { seats }) => total + seats, 0),
      salesAmount: 0,
      status: 'upcoming',
      registration,
    }

    setRegistered((current) => [performance, ...current])
  }

  return {
    performances: [...registered, ...sellerPerformanceExamples],
    register,
    reset: () => setRegistered([]),
  }
}

export type SellerPerformancesPreview = ReturnType<typeof useSellerPerformancesPreview>
