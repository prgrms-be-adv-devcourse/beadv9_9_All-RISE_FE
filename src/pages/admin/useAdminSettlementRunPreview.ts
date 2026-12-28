import { useState } from 'react'
import type { PayoutStatus } from '@/features/settlement/data/settlementStatuses'

export type SettlementStatement = {
  id: string
  performance: string
  seller: string
  month: string
  sales: number
  fee: number
  amount: number
  payout: PayoutStatus
  payoutDate: string
  failureReason?: string
}

const initialSettlementRun: {
  statements: readonly SettlementStatement[]
  lastRun: { executedAt: string; succeeded: number; failed: number }
} = {
  statements: [
    {
      id: 'acoustic-night',
      performance: '겨울밤 어쿠스틱',
      seller: '블루웨이브 엔터',
      month: '2026-11',
      sales: 12_420_000,
      fee: 621_000,
      amount: 11_799_000,
      payout: 'pending',
      payoutDate: '2027-01-10',
    },
    {
      id: 'autumn-jazz',
      performance: '가을 재즈 나이트',
      seller: '스테이지원',
      month: '2026-10',
      sales: 8_550_000,
      fee: 427_500,
      amount: 8_122_500,
      payout: 'paid',
      payoutDate: '2026-12-10',
    },
    {
      id: 'hangang-opener',
      performance: '한강 시즌 오프너',
      seller: '한강 스포츠클럽',
      month: '2026-11',
      sales: 5_920_000,
      fee: 296_000,
      amount: 5_624_000,
      payout: 'failed',
      payoutDate: '2026-12-10',
      failureReason: '모의 송금 오류',
    },
  ],
  lastRun: { executedAt: '2026-12-01T00:05:00+09:00', succeeded: 2, failed: 1 },
}

export function useAdminSettlementRunPreview() {
  const [preview, setPreview] = useState(initialSettlementRun)

  function completePayouts(isPayable: (statement: SettlementStatement) => boolean) {
    const executedAt = new Date().toISOString()

    setPreview((current) => {
      const succeeded = current.statements.filter(isPayable).length
      if (!succeeded) return current

      return {
        statements: current.statements.map((statement) => (
          isPayable(statement)
            ? { ...statement, payout: 'paid', payoutDate: executedAt, failureReason: undefined }
            : statement
        )),
        lastRun: { executedAt, succeeded, failed: 0 },
      }
    })
  }

  return {
    ...preview,
    pendingCount: preview.statements.filter(({ payout }) => payout === 'pending').length,
    failedCount: preview.statements.filter(({ payout }) => payout === 'failed').length,
    runBatch: () => completePayouts(({ payout }) => payout === 'pending'),
    retryPayout: (id: string) => completePayouts((statement) => statement.id === id && statement.payout === 'failed'),
  }
}

export type AdminSettlementRunPreview = ReturnType<typeof useAdminSettlementRunPreview>
