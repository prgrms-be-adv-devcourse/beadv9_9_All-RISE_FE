import { Link, useSearchParams } from 'react-router'
import type { HomePerformance } from '../data/homePerformances'
import { getPerformanceDisplayStatus, performanceStatuses } from '../data/performanceStatuses'

type PerformanceCardProps = {
  performance: HomePerformance
}

const priceFormatter = new Intl.NumberFormat('ko-KR')

export default function PerformanceCard({ performance }: PerformanceCardProps) {
  const [searchParams] = useSearchParams()
  const preview = searchParams.get('preview')
  const search = preview ? new URLSearchParams({ preview }).toString() : ''
  const status = performanceStatuses[getPerformanceDisplayStatus(performance.status, performance.seatSales)]

  return (
    <article className="performance-card">
      <Link className="performance-card__link" to={{ pathname: `/performances/${performance.id}`, search }}>
        <img className="performance-card__poster" src={performance.poster} alt="" width={300} height={400} loading="lazy" />
        <span className="performance-card__details">
          <span className="performance-card__status status-colors" data-status-tone={status.tone}>
            {status.label}
          </span>
          <strong className="performance-card__title">{performance.title}</strong>
          <span>{performance.venue}</span>
          <span>{performance.date}</span>
          <strong className="performance-card__price">{priceFormatter.format(performance.startingPrice)}원~</strong>
        </span>
      </Link>
    </article>
  )
}
