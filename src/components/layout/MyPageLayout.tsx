import { useLayoutEffect } from 'react'
import type { PropsWithChildren, ReactNode } from 'react'
import { NavLink, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import './MyPageLayout.css'

type MyPageLayoutProps = PropsWithChildren<{
  title: string
  guestMessage: string
  description?: string
  actions?: ReactNode
  className?: string
}>

type MenuItem = {
  label: string
  path: string
}

export default function MyPageLayout({ title, guestMessage, description, actions, className, children }: MyPageLayoutProps) {
  const { account, onOpenLogin } = useOutletContext<SiteRouteContext>()
  const { search, hash } = useLocation()
  const mainClass = className ? `my-profile ${className}` : 'my-profile'

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = `${title} | Zari`
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [title, hash])

  if (!account) {
    return (
      <main className={mainClass}>
        <section className="my-profile__guest my-profile__panel">
          <h1>{title}</h1>
          <p>{guestMessage}</p>
          <button className="my-profile__button my-profile__button--primary" type="button" onClick={onOpenLogin}>로그인</button>
        </section>
      </main>
    )
  }

  const menuGroups: { label: string; items: MenuItem[] }[] = [
    {
      label: '내 계정',
      items: [
        { label: '내 정보', path: '/my/profile' },
        { label: '회원 탈퇴', path: '/my/withdraw' },
      ],
    },
    {
      label: '예매·교환',
      items: [
        { label: '내 티켓', path: '/my/tickets' },
        { label: '예매 내역', path: '/my/orders' },
        { label: '내 교환', path: '/my/exchange' },
        { label: '예치금', path: '/my/wallet' },
      ],
    },
    {
      label: '판매',
      items: [{
        label: account.isSeller ? '판매자 센터' : '판매자 등록 신청',
        path: account.isSeller ? '/seller' : '/my/seller-application',
      }],
    },
  ]

  return (
    <main className={mainClass}>
      <div className="my-profile__layout">
        <header className="my-profile__heading">
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          {actions}
        </header>
        <nav className="my-profile__nav my-profile__panel" aria-label="마이페이지 메뉴">
          {menuGroups.map((group) => (
            <section className="my-profile__nav-group" aria-label={group.label} key={group.label}>
              <h2>{group.label}</h2>
              {group.items.map((item) => (
                <NavLink key={item.label} to={{ pathname: item.path, search }} end>{item.label}</NavLink>
              ))}
            </section>
          ))}
        </nav>
        <div className="my-profile__content">{children}</div>
      </div>
    </main>
  )
}
