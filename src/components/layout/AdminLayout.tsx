import { useLayoutEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { sellerReviewAdminEmail } from '@/features/user/data/adminSellerReviewPreview'
import { useAdminSellerReviewPreview } from '@/features/user/hooks/useAdminSellerReviewPreview'
import AdminSearch from '@/pages/admin/AdminSearch'
import { useAdminCompensationPreview } from '@/pages/admin/useAdminCompensationPreview'
import { useAdminSettlementRunPreview } from '@/pages/admin/useAdminSettlementRunPreview'
import HeaderViewSwitcher from './HeaderViewSwitcher'
import MobileNavigation from './MobileNavigation'
import ZariBrand from './ZariBrand'
import './AdminLayout.css'

const navigationGroups: {
  title: string
  items: { label: string; count?: number; path?: string; final?: boolean }[]
}[] = [
  { title: '개요', items: [{ label: '대시보드', path: '/admin' }] },
  { title: '회원', items: [{ label: '회원 목록', path: '/admin/members' }, { label: '판매자 심사', path: '/admin/sellers' }] },
  { title: '공연', items: [{ label: '공연 목록', path: '/admin/performances' }, { label: '공연장·좌석 데이터', final: true }] },
  { title: '거래', items: [
    { label: '주문·결제', path: '/admin/orders' }, { label: '보상 필요 주문', path: '/admin/compensation' },
    { label: '교환 내역', path: '/admin/exchanges' }, { label: '예치금 거래', path: '/admin/wallet' },
  ] },
  { title: '정산', items: [
    { label: '정산 실행', path: '/admin/settlements/run' }, { label: '정산 현황', path: '/admin/settlements' },
  ] },
  { title: '운영', items: [
    { label: '공지사항', final: true },
    { label: '관리자 계정·권한', final: true },
    { label: '작업 로그', final: true },
  ] },
]

function AdminNavigation({ pendingReviews, pendingCompensations, failedPayouts }: {
  pendingReviews: number
  pendingCompensations: number
  failedPayouts: number
}) {
  const liveCounts: Partial<Record<string, { label: string; count: number }>> = {
    '/admin/sellers': { label: '심사 중', count: pendingReviews },
    '/admin/compensation': { label: '처리 대기', count: pendingCompensations },
    '/admin/settlements/run': { label: '지급 실패', count: failedPayouts },
  }

  return (
    <nav className="admin-nav" aria-label="관리자 메뉴">
      {navigationGroups.map(({ title, items }) => (
        <section className="admin-nav__group" aria-label={title} key={title}>
          <h2>{title}</h2>
          <ul>
            {items.map(({ label, count, path, final }) => {
              const liveCount = path ? liveCounts[path] : undefined
              const visibleCount = liveCount ? liveCount.count || undefined : count
              const content = (
                <>
                  <span className="admin-nav__label">{label}</span>
                  {visibleCount !== undefined && (
                    <span
                      className="admin-nav__count"
                      aria-label={liveCount ? `${liveCount.label} ${visibleCount}건` : undefined}
                    >
                      {visibleCount}
                    </span>
                  )}
                  {final && <span className="admin-nav__final">파이널</span>}
                </>
              )

              return (
                <li key={label}>
                  {path ? (
                    <NavLink className="admin-nav__item" to={path} end>{content}</NavLink>
                  ) : (
                    <button className="admin-nav__item" type="button" disabled>{content}</button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </nav>
  )
}

export default function AdminLayout() {
  const location = useLocation()
  const { pathname } = location
  const mainRef = useRef<HTMLElement>(null)
  const sellerReview = useAdminSellerReviewPreview()
  const compensation = useAdminCompensationPreview()
  const settlementRun = useAdminSettlementRunPreview()
  const navigationCounts = {
    pendingReviews: sellerReview.counts.pending,
    pendingCompensations: compensation.pending.length,
    failedPayouts: settlementRun.failedCount,
  }

  useLayoutEffect(() => {
    const section = location.hash ? document.getElementById(location.hash.slice(1)) : null
    if (!section || !mainRef.current?.contains(section)) {
      mainRef.current?.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [location])

  return (
    <div className="site-layout admin-console">
      <header className="site-header admin-header">
        <div className="site-header__inner">
          <div className="admin-header__identity">
            <ZariBrand to="/admin" />
            <HeaderViewSwitcher label="관리자 콘솔" destinationLabel="서비스 화면" to="/" />
          </div>
          <AdminSearch />
          <span className="admin-header__operator" title={sellerReviewAdminEmail}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s7-3.5 7-10V6l-7-3-7 3v6c0 6.5 7 10 7 10Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>{sellerReviewAdminEmail}</span>
          </span>
        </div>
      </header>
      <div className="admin-workspace">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__desktop"><AdminNavigation {...navigationCounts} /></div>
          <MobileNavigation key={pathname} label="관리자 메뉴" className="admin-sidebar__mobile">
            <AdminNavigation {...navigationCounts} />
          </MobileNavigation>
        </aside>
        <main ref={mainRef} className="admin-workspace__main" tabIndex={0}>
          <Outlet context={{ ...sellerReview, compensation, settlementRun }} />
        </main>
      </div>
      <footer className="site-footer__notice admin-footer">
        <div className="site-footer__notice-inner">
          <strong>포트폴리오 안내</strong>
          <p>Zari 관리자 콘솔은 예시 회원, 판매자, 금액을 표시합니다. 실제 거래나 송금은 이루어지지 않습니다.</p>
          <small>© 2026 Team Zari</small>
        </div>
      </footer>
    </div>
  )
}
