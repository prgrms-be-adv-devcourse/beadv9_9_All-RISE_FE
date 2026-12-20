import { Link } from 'react-router'
import type { To } from 'react-router'
import zariLogo from '@/assets/zari-logo.png'

export default function ZariBrand({ to = '/' }: { to?: To }) {
  return (
    <Link className="zari-brand" to={to} aria-label="Zari 홈">
      <img src={zariLogo} alt="" width={2172} height={724} />
    </Link>
  )
}
