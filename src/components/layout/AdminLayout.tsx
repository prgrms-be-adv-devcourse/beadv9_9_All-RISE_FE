import { NavLink, Outlet } from 'react-router'
import AdminSearch from '@/pages/admin/AdminSearch'
import HeaderViewSwitcher from './HeaderViewSwitcher'
import MobileNavigation from './MobileNavigation'
import ZariBrand from './ZariBrand'
import './AdminLayout.css'

const adminEmail = 'admin@zari.kr'

const navigationGroups: {
  title: string
  items: { label: string; count?: number; path?: string }[]
}[] = [
  { title: '개요', items: [{ label: '대시보드', path: '/admin' }] },
  { title: '회원', items: [{ label: '회원 목록' }, { label: '판매자 심사', count: 3 }] },
  { title: '공연', items: [{ label: '공연 목록' }, { label: '공연장·좌석 데이터' }] },
  { title: '거래', items: [
    { label: '주문·결제' }, { label: '보상 필요 주문', count: 2 },
    { label: '교환 내역' }, { label: '예치금 거래' },
  ] },
  { title: '정산', items: [{ label: '정산 실행', count: 1 }, { label: '정산 현황' }] },
  { title: '운영', items: [{ label: '공지사항' }, { label: '관리자 계정·권한' }, { label: '작업 로그' }] },
]

function AdminNavigation() {
  return (
    <nav className="admin-nav" aria-label="관리자 메뉴">
      {navigationGroups.map(({ title, items }) => (
        <section className="admin-nav__group" aria-label={title} key={title}>
          <h2>{title}</h2>
          <ul>
            {items.map(({ label, count, path }) => (
              <li key={label}>
                {path ? (
                  <NavLink className="admin-nav__item" to={path} end>{label}</NavLink>
                ) : (
                  <button className="admin-nav__item" type="button" disabled>
                    {label}{count !== undefined && <span className="admin-nav__count">{count}</span>}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}

export default function AdminLayout() {
  return (
    <div className="site-layout admin-console">
      <header className="site-header admin-header">
        <div className="site-header__inner">
          <div className="admin-header__identity">
            <ZariBrand to="/admin" />
            <HeaderViewSwitcher label="관리자 콘솔" destinationLabel="서비스 화면" to="/" />
          </div>
          <AdminSearch />
          <span className="admin-header__operator" title={adminEmail}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s7-3.5 7-10V6l-7-3-7 3v6c0 6.5 7 10 7 10Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>{adminEmail}</span>
          </span>
        </div>
      </header>
      <div className="admin-workspace">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__desktop"><AdminNavigation /></div>
          <MobileNavigation label="관리자 메뉴" className="admin-sidebar__mobile">
            <AdminNavigation />
          </MobileNavigation>
        </aside>
        <main className="admin-workspace__main">
          <Outlet />
        </main>
      </div>
      <footer className="site-footer admin-footer">
        <div className="site-footer__notice">
          <div className="site-footer__notice-inner">
            <strong>포트폴리오용 프로젝트</strong>
            <p>Zari 관리자 콘솔은 예시 회원, 판매자, 금액을 표시합니다. 실제 거래나 송금은 이루어지지 않습니다.</p>
          </div>
        </div>
        <div className="site-footer__inner">© 2026 Team Zari</div>
      </footer>
    </div>
  )
}
