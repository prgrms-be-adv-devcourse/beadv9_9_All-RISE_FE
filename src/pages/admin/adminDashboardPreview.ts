export const adminDashboardSectionIds = {
  pending: 'admin-pending-actions',
  signups: 'admin-recent-members',
  orders: 'admin-recent-orders',
} as const

export const adminDashboardPreview = {
  overview: [
    { label: '전체 회원', value: '18,240명', note: '오늘 가입 126명', tone: 'positive' },
    { label: '판매자', value: '54곳', note: '심사 대기 3곳' },
    { label: '오늘 예매', value: '284석', note: '어제보다 12% 증가', tone: 'positive' },
    { label: '오늘 거래액', value: '31,240,000원', note: '결제 완료 기준' },
    { label: '좌석 교환 완료', value: '37건', note: '이번 주 214건' },
    { label: '예치금 잔액 합계', value: '412,900,000원', note: '오늘 충전 18,500,000원' },
    { label: '판매 중 공연', value: '12개', note: '예매 예정 4개 · 이번 주 종료 2개' },
    { label: '지급 실패', value: '1건', note: '5,624,000원 · 재실행 필요', tone: 'negative' },
  ],
  bookings: [
    { date: '12.11', count: 198 },
    { date: '12.12', count: 241 },
    { date: '12.13', count: 312 },
    { date: '12.14', count: 388 },
    { date: '12.15', count: 205 },
    { date: '12.16', count: 253 },
    { date: '12.17', count: 284 },
  ],
  categories: [
    { label: '콘서트', sales: 182.4 },
    { label: '뮤지컬', sales: 129.6 },
    { label: '스포츠', sales: 69.2 },
    { label: '팬미팅', sales: 48.8 },
    { label: '연극', sales: 27.1 },
    { label: '클래식', sales: 16.0 },
  ],
  pending: [
    { label: '지급 실패', action: '재실행', title: '한강 시즌 오프너 · 5,624,000원', detail: '모의 송금 오류 · 12.10', tone: 'negative' },
    { label: '심사 대기', action: '심사하기', title: '블루웨이브 엔터테인먼트', detail: '개인사업자 · 12.14 10:02', tone: 'pending' },
    { label: '심사 대기', action: '심사하기', title: '스테이지원', detail: '법인사업자 · 12.13 17:40', tone: 'pending' },
    { label: '심사 대기', action: '심사하기', title: '한강 스포츠클럽', detail: '법인사업자 · 12.13 09:15', tone: 'pending' },
  ],
  operations: [
    { label: '보상 필요 주문', value: '2건', tone: 'negative' },
    { label: '결제 중 10분 넘은 좌석', value: '0석' },
    { label: '요청 상태로 남은 충전', value: '2건', tone: 'pending' },
    { label: '선점 만료 스케줄러', value: '1분 전 실행' },
    { label: '월 정산 배치', value: '12.01 00:05 · 실패 1' },
  ],
  signups: [
    { name: '박**', email: 'pa***@gmail.com', role: '구매자', joinedAt: '16:21' },
    { name: '이**', email: 'le***@naver.com', role: '구매자', joinedAt: '16:08' },
    { name: '최**', email: 'ch***@kakao.com', role: '판매자 신청', joinedAt: '15:52' },
    { name: '정**', email: 'ju***@gmail.com', role: '구매자', joinedAt: '15:40' },
  ],
  exchanges: [
    { show: '윈터 라이브 2026', seats: 'C-E5 ⇄ D-E9', exchangedAt: '16:30' },
    { show: '작은 우주', seats: 'B-9-4 ⇄ B-7-4', exchangedAt: '16:12' },
    { show: '윈터 라이브 2026', seats: 'C-B3 ⇄ C-E7', exchangedAt: '15:58' },
    { show: 'DAY ONE 팬미팅', seats: 'A-2-11 ⇄ A-3-12', exchangedAt: '15:31' },
  ],
  orders: [
    { id: '…0061', name: '김**', show: '윈터 라이브 2026', amount: '264,000원', status: '결제 완료', tone: 'positive' },
    { id: '…0060', name: '한**', show: '작은 우주', amount: '132,000원', status: '결제 완료', tone: 'positive' },
    { id: '…0059', name: '오**', show: 'DAY ONE 팬미팅', amount: '77,000원', status: '결제 실패', tone: 'negative' },
    { id: '…0058', name: '윤**', show: '신년 오케스트라', amount: '100,000원', status: '취소 완료', tone: 'neutral' },
  ],
}
