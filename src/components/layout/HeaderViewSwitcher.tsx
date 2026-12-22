import { Link } from 'react-router'
import type { To } from 'react-router'
import './HeaderViewSwitcher.css'

type HeaderViewSwitcherProps = {
  label: string
  destinationLabel: string
  to: To
}

export default function HeaderViewSwitcher({ label, destinationLabel, to }: HeaderViewSwitcherProps) {
  return (
    <details
      className="header-view-switcher"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }}
    >
      <summary className="header-view-switcher__badge">
        {label}
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <Link className="header-view-switcher__link" to={to}>{destinationLabel}</Link>
    </details>
  )
}
