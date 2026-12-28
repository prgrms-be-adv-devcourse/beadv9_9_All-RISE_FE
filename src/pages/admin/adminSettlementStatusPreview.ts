import type { SettlementStatement } from './useAdminSettlementRunPreview'

export const archivedSettlementStatements: readonly SettlementStatement[] = [
  {
    id: 'summer-band-festa',
    performance: '여름 밴드 페스타',
    seller: '블루웨이브 엔터',
    month: '2026-09',
    sales: 24_120_000,
    fee: 1_206_000,
    amount: 22_914_000,
    payout: 'paid',
    payoutDate: '2026-11-10',
  },
  {
    id: 'little-star-reading',
    performance: '작은 별 낭독회',
    seller: '스테이지원',
    month: '2026-09',
    sales: 1_980_000,
    fee: 99_000,
    amount: 1_881_000,
    payout: 'paid',
    payoutDate: '2026-11-10',
  },
]

export function summarizeSettlementsBySeller(statements: readonly SettlementStatement[]) {
  const sellers = new Map<string, { seller: string; count: number; amount: number; unpaid: number }>()

  for (const statement of statements) {
    const { seller, amount, payout } = statement
    const totals = sellers.get(seller) ?? { seller, count: 0, amount: 0, unpaid: 0 }
    totals.count += 1
    totals.amount += amount
    if (payout !== 'paid') totals.unpaid += amount
    sellers.set(seller, totals)
  }

  return [...sellers.values()].sort((left, right) => right.amount - left.amount)
}
