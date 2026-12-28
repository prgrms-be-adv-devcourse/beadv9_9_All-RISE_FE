import { useState } from 'react'

type CompensationOrder = {
  id: string
  member: string
  amount: number
  occurredAt: string
}

export type PendingCompensationOrder = CompensationOrder & {
  failure: string
  attempts: number
  limit: number
  nextAttemptAt?: string
  lastError: string
}

type ResolvedCompensationOrder = CompensationOrder & {
  resolvedAt: string
  resolution: string
}

const initialPreview: {
  pending: readonly PendingCompensationOrder[]
  resolved: readonly ResolvedCompensationOrder[]
  resolvedThisMonth: number
} = {
  pending: [
    {
      id: 'ORD-20261217-0057',
      member: '최유진',
      amount: 528_000,
      occurredAt: '2026-12-17T18:21:00+09:00',
      failure: '티켓 발급 실패',
      attempts: 3,
      limit: 5,
      nextAttemptAt: '2026-12-17T21:10:00+09:00',
      lastError: 'DB timeout (ticket)',
    },
    {
      id: 'ORD-20261215-0049',
      member: '이도현',
      amount: 132_000,
      occurredAt: '2026-12-15',
      failure: '좌석 확정 실패',
      attempts: 5,
      limit: 5,
      lastError: 'wallet refund 409',
    },
  ],
  resolved: [
    {
      id: 'ORD-20261213-0044',
      member: '박서연',
      amount: 66_000,
      occurredAt: '2026-12-13T14:02:00+09:00',
      resolvedAt: '2026-12-13T14:05:00+09:00',
      resolution: '자동 재시도 2회차 성공',
    },
    {
      id: 'ORD-20261208-0033',
      member: '김민지',
      amount: 110_000,
      occurredAt: '2026-12-08T09:31:00+09:00',
      resolvedAt: '2026-12-08T09:40:00+09:00',
      resolution: '관리자 수동 재시도',
    },
  ],
  resolvedThisMonth: 6,
}

export function requiresManualCompensation(order: PendingCompensationOrder) {
  return order.attempts >= order.limit
}

export function useAdminCompensationPreview() {
  const [preview, setPreview] = useState(initialPreview)

  function resolve(id: string) {
    const resolvedAt = new Date().toISOString()

    setPreview((current) => {
      const order = current.pending.find((item) => item.id === id)
      if (!order) return current

      const { member, amount, occurredAt } = order
      const resolution = requiresManualCompensation(order) ? '관리자 수동 처리' : '관리자 재시도 성공'

      return {
        pending: current.pending.filter((item) => item.id !== id),
        resolved: [{ id, member, amount, occurredAt, resolvedAt, resolution }, ...current.resolved],
        resolvedThisMonth: current.resolvedThisMonth + 1,
      }
    })
  }

  return { ...preview, resolve }
}

export type AdminCompensationPreview = ReturnType<typeof useAdminCompensationPreview>
