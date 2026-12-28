export const memberRoles = {
  buyer: '구매자',
  seller: '판매자',
  admin: '관리자',
} as const

export const memberStatuses = {
  active: '정상',
  withdrawn: '탈퇴',
} as const

export type AdminMemberPreview = {
  id: string
  name: string
  email: string
  phone?: string
  role: keyof typeof memberRoles
  status: keyof typeof memberStatuses
  joinedAt: string
  balance: number | null
  sellerApplication?: 'pending' | 'approved'
  termsVersion?: string
  marketingConsent?: boolean
  activity?: {
    upcomingTickets: number
    exchangePosts: number
    sentProposals: number
    pendingOrders: number
  }
  recentOrders?: {
    number: string
    date: string
    amount: number
  }[]
}

export const adminMembersPreview: AdminMemberPreview[] = [
  {
    id: 'M-10042',
    name: '김민지',
    email: 'min***@gmail.com',
    phone: '010-****-5821',
    role: 'buyer',
    status: 'active',
    joinedAt: '2026-11-02',
    balance: 184_000,
    termsVersion: '1.2',
    marketingConsent: false,
    activity: { upcomingTickets: 4, exchangePosts: 1, sentProposals: 1, pendingOrders: 0 },
    recentOrders: [
      { number: 'ORD-…0042', date: '2026-12-14', amount: 264_000 },
      { number: 'ORD-…0039', date: '2026-12-12', amount: 132_000 },
    ],
  },
  {
    id: 'M-10038',
    name: '홍길동',
    email: 'hon***@naver.com',
    phone: '010-****-1192',
    role: 'seller',
    status: 'active',
    joinedAt: '2026-10-21',
    balance: 52_000,
    sellerApplication: 'approved',
  },
  {
    id: 'M-10031',
    name: '박서연',
    email: 'seo***@kakao.com',
    phone: '010-****-7310',
    role: 'buyer',
    status: 'active',
    joinedAt: '2026-10-14',
    balance: 0,
  },
  {
    id: 'M-10027',
    name: '최유진',
    email: 'yuj***@gmail.com',
    phone: '010-****-4408',
    role: 'buyer',
    status: 'active',
    joinedAt: '2026-10-09',
    balance: 12_000,
    sellerApplication: 'pending',
  },
  {
    id: 'M-10019',
    name: '이도현',
    email: 'doh***@naver.com',
    phone: '010-****-9054',
    role: 'buyer',
    status: 'active',
    joinedAt: '2026-09-27',
    balance: 310_000,
  },
  {
    id: 'M-10011',
    name: '정하은',
    email: 'hae***@gmail.com',
    phone: '010-****-2276',
    role: 'buyer',
    status: 'withdrawn',
    joinedAt: '2026-09-03',
    balance: null,
  },
  {
    id: 'M-10002',
    name: 'admin',
    email: 'adm***@zari.kr',
    role: 'admin',
    status: 'active',
    joinedAt: '2026-08-01',
    balance: null,
  },
]
