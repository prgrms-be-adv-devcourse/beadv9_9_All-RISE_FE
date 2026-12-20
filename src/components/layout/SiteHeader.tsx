import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useMatch } from 'react-router'
import type { To } from 'react-router'
import { useToast } from '@/components/common/useToast'
import type { AuthMode } from '@/features/user/components/AuthDialog'
import ZariBrand from './ZariBrand'

export type HeaderAccount = {
  isSeller: boolean
  cartSeatCount?: number
  exchangeCount?: number
  walletBalance?: number
}

type SiteHeaderProps = {
  account: HeaderAccount | null
  onOpenAuth: (mode: AuthMode) => void
  onOpenSellerRegistration?: () => void
  onLogout: () => void
}

type AccountMenuProps = {
  account: HeaderAccount
  onSelect: (label: string) => void
  myProfileTo: To
  myTicketsTo: To
  myOrdersTo: To
  myExchangeTo: To
  walletTo: To
  onOpenSellerRegistration?: () => void
  onLogout: () => void
}

function AccountMenu({
  account,
  onSelect,
  myProfileTo,
  myTicketsTo,
  myOrdersTo,
  myExchangeTo,
  walletTo,
  onOpenSellerRegistration,
  onLogout,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const accountRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { isSeller, exchangeCount = 0, walletBalance } = account
  const items = [
    { label: '내 정보', to: myProfileTo },
    { label: '내 티켓', to: myTicketsTo },
    { label: '예매 내역', to: myOrdersTo },
    { label: '내 교환', detail: exchangeCount > 0 ? exchangeCount : undefined, to: myExchangeTo },
    { label: '예치금', detail: walletBalance === undefined ? undefined : `${walletBalance.toLocaleString('ko-KR')}원`, to: walletTo },
    {
      label: isSeller ? '판매자 센터' : '판매자 등록 신청',
      openDialog: isSeller ? undefined : onOpenSellerRegistration,
    },
  ]

  useEffect(() => {
    if (!open) return

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !accountRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [open])

  function closeAndFocusTrigger() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div
      className="site-header__account"
      ref={accountRef}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false)
        }
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.stopPropagation()
          closeAndFocusTrigger()
        }
      }}
    >
      <button
        ref={triggerRef}
        className="site-header__action site-header__account-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        마이페이지
        <svg className="site-header__account-chevron" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ul className="site-header__account-list" id={menuId} hidden={!open}>
        {items.map(({ label, detail, openDialog, to }) => {
          const content = <>
            {label}
            {detail !== undefined && <span className="site-header__account-detail">{detail}</span>}
          </>

          return (
            <li key={label}>
              {to ? (
                <Link className="site-header__account-item" to={to} onClick={closeAndFocusTrigger}>{content}</Link>
              ) : (
                <button
                  className="site-header__account-item"
                  type="button"
                  aria-haspopup={openDialog ? 'dialog' : undefined}
                  onClick={() => {
                    closeAndFocusTrigger()
                    if (openDialog) openDialog()
                    else onSelect(label)
                  }}
                >
                  {content}
                </button>
              )}
            </li>
          )
        })}
        <li className="site-header__account-separator">
          <button
            className="site-header__account-item site-header__account-item--logout"
            type="button"
            onClick={onLogout}
          >
            로그아웃
          </button>
        </li>
      </ul>
    </div>
  )
}

export default function SiteHeader({ account, onOpenAuth, onOpenSellerRegistration, onLogout }: SiteHeaderProps) {
  const { showAlert } = useToast()
  const cartSeatCount = account?.cartSeatCount ?? 0
  const { pathname, search } = useLocation()
  const performanceMatch = useMatch('/performances/:performanceId/*')
  const performanceCurrent = pathname === '/' ? 'page' : performanceMatch ? 'location' : undefined
  const homeTo = { pathname: '/', search: account ? search : '' }
  const preview = account ? new URLSearchParams(search).get('preview') : null
  const previewSearch = preview ? new URLSearchParams({ preview }).toString() : ''

  function showFeatureNotice(label: string) {
    void showAlert({ title: `${label} 화면을 준비 중이에요.` })
  }

  return (
    <header className={account ? 'site-header site-header--signed-in' : 'site-header'}>
      <div className="site-header__inner">
        <ZariBrand to={homeTo} />
        <nav className="site-header__nav" aria-label="주요 메뉴">
          <Link className="site-header__nav-item" to={homeTo} aria-current={performanceCurrent}>공연</Link>
          <NavLink className="site-header__nav-item" to={{ pathname: '/exchange', search: previewSearch }}>교환 게시판</NavLink>
        </nav>
        <div className="site-header__actions">
          {account ? (
            <>
              <NavLink
                className="site-header__action site-header__cart"
                to={{ pathname: '/cart', search }}
                aria-label={cartSeatCount > 0 ? `장바구니 ${cartSeatCount}석` : '장바구니'}
                end
              >
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 4h2l2.4 11h10.2l2-8H6.2" />
                  <circle cx="9" cy="20" r="1.4" />
                  <circle cx="17" cy="20" r="1.4" />
                </svg>
                {cartSeatCount > 0 && <span className="site-header__cart-count" aria-hidden="true">{cartSeatCount}</span>}
              </NavLink>
              <AccountMenu
                account={account}
                onSelect={showFeatureNotice}
                myProfileTo={{ pathname: '/my/profile', search: previewSearch }}
                myTicketsTo={{ pathname: '/my/tickets', search: previewSearch }}
                myOrdersTo={{ pathname: '/my/orders', search: previewSearch }}
                myExchangeTo={{ pathname: '/my/exchange', search: previewSearch }}
                walletTo={{ pathname: '/my/wallet', search: previewSearch }}
                onOpenSellerRegistration={onOpenSellerRegistration}
                onLogout={onLogout}
              />
            </>
          ) : (
            <>
              <button
                className="site-header__action site-header__login"
                type="button"
                aria-haspopup="dialog"
                onClick={() => onOpenAuth('login')}
              >
                <span className="site-header__action-icon site-header__action-icon--login" aria-hidden="true" />
                로그인
              </button>
              <button
                className="site-header__action site-header__signup"
                type="button"
                aria-haspopup="dialog"
                onClick={() => onOpenAuth('signup')}
              >
                <span className="site-header__action-icon site-header__action-icon--signup" aria-hidden="true" />
                회원가입
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
