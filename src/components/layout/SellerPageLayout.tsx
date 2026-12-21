import { useLayoutEffect } from 'react'
import type { PropsWithChildren, ReactNode } from 'react'

type SellerPageLayoutProps = PropsWithChildren<{
  title: string
  description?: string
  action?: ReactNode
}>

export default function SellerPageLayout({ title, description, action, children }: SellerPageLayoutProps) {
  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = `판매자 센터 · ${title} | Zari`
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [title])

  return (
    <main className="seller-page">
      <div className="seller-page__inner">
        <header className="seller-page__heading">
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          {action}
        </header>
        {children}
      </div>
    </main>
  )
}
