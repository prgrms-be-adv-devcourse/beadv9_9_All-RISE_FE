type SellerSettlement = {
  id: string
  month: string
  title: string
  ticketCount: number
  salesAmount: number
  feeAmount: number
  payoutDate: string
  status: 'pending' | 'paid'
}

export const nextSellerSettlement: SellerSettlement = {
  id: 'winter-acoustic',
  month: '2026년 11월',
  title: '겨울밤 어쿠스틱',
  ticketCount: 276,
  salesAmount: 12420000,
  feeAmount: 621000,
  payoutDate: '2027-01-10',
  status: 'pending',
}

export const sellerSettlementExamples: SellerSettlement[] = [
  nextSellerSettlement,
  {
    id: 'autumn-jazz',
    month: '2026년 10월',
    title: '가을 재즈 나이트',
    ticketCount: 190,
    salesAmount: 8550000,
    feeAmount: 427500,
    payoutDate: '2026-12-10',
    status: 'paid',
  },
  {
    id: 'summer-band',
    month: '2026년 9월',
    title: '여름 밴드 페스타',
    ticketCount: 402,
    salesAmount: 24120000,
    feeAmount: 1206000,
    payoutDate: '2026-11-10',
    status: 'paid',
  },
]

type ReviewedSellerSettlement = Pick<SellerSettlement, 'id' | 'title' | 'month' | 'status'> & { payoutAmount: number }

export const reviewedSellerSettlements: Partial<Record<string, readonly ReviewedSellerSettlement[]>> = {
  'dream-art': [
    {
      id: 'dream-jazz-december',
      title: '드림 재즈 나이트',
      month: '2026년 12월',
      status: 'paid',
      payoutAmount: 7_695_000,
    },
  ],
}
