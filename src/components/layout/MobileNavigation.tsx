import type { PropsWithChildren } from 'react'
import './MobileNavigation.css'

type MobileNavigationProps = PropsWithChildren<{
  label: string
  className: string
}>

export default function MobileNavigation({ label, className, children }: MobileNavigationProps) {
  return (
    <details className={`mobile-navigation ${className}`}>
      <summary className="mobile-navigation__summary">
        <span className="mobile-navigation__icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M10 4v16m0-10h10" />
          </svg>
        </span>
        <span>{label}</span>
        <svg className="mobile-navigation__chevron" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      {children}
    </details>
  )
}
