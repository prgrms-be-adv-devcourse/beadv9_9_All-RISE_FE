import { Link, NavLink, useLocation } from 'react-router'
import ZariBrand from './ZariBrand'
import './SellerCenter.css'

const sellerMenu = [
  { label: '내 공연', pathname: '/seller' },
  { label: '공연 등록', pathname: '/seller/performances/new' },
  { label: '정산 내역', pathname: '/seller/settlements' },
]

export default function SellerHeader({ businessName }: { businessName?: string }) {
  const { search } = useLocation()
  const buyerTo = { pathname: '/', search }

  return (
    <header className="site-header seller-header">
      <div className="site-header__inner">
        <div className="seller-header__identity">
          <ZariBrand to={buyerTo} />
          <details
            className="seller-header__switcher"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || !event.currentTarget.open) return
              event.currentTarget.open = false
              event.currentTarget.querySelector('summary')?.focus()
            }}
          >
            <summary className="seller-header__badge">
              판매자 센터
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <Link className="seller-header__buyer-link" to={buyerTo}>구매 화면으로</Link>
          </details>
        </div>
        <nav className="site-header__nav" aria-label="판매자 센터 메뉴">
          {sellerMenu.map(({ label, pathname }) => (
            <NavLink key={pathname} className="site-header__nav-item" to={{ pathname, search }} end>
              {label}
            </NavLink>
          ))}
        </nav>
        {businessName && (
          <span className="seller-header__business" title={`상호명 ${businessName}`}>
            <svg
              role="img"
              aria-label="상호명"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 9 5 4h14l2 5v2a2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0V9Z" />
              <path d="M3 9h18M5 13v7h14v-7M10 20v-5h4v5" />
            </svg>
            <span className="seller-header__name">{businessName}</span>
          </span>
        )}
      </div>
    </header>
  )
}
