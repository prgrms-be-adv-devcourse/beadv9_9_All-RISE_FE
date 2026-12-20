import { Link, useSearchParams } from 'react-router'
import { performanceStatusLabels } from '../data/homePerformances'
import type { HomePerformance } from '../data/homePerformances'

type PerformanceCardProps = {
  performance: HomePerformance
}

const priceFormatter = new Intl.NumberFormat('ko-KR')

export default function PerformanceCard({ performance }: PerformanceCardProps) {
  const [searchParams] = useSearchParams()
  const preview = searchParams.get('preview')
  const search = preview ? new URLSearchParams({ preview }).toString() : ''

  return (
    <article className="performance-card">
      <Link className="performance-card__link" to={{ pathname: `/performances/${performance.id}`, search }}>
        <img className="performance-card__poster" src={performance.poster} alt="" width={300} height={400} loading="lazy" />
        <span className="performance-card__details">
          <span className="performance-card__status" data-status={performance.status}>
            {performanceStatusLabels[performance.status]}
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
