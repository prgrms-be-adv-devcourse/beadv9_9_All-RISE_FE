import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router'
import AdminSellerReviewDetail from '@/features/user/components/AdminSellerReviewDetail'
import { getAdminSellerReviewPage, sellerReviewListTime } from '@/features/user/data/adminSellerReviewPreview'
import type { SellerReviewDecision } from '@/features/user/data/adminSellerReviewPreview'
import { businessTypeLabels } from '@/features/user/data/sellerApplicationPreview'
import { sellerReviewStatuses } from '@/features/user/data/sellerReviewStatuses'
import type { SellerReviewStatus } from '@/features/user/data/sellerReviewStatuses'
import type { AdminSellerReviewPreview } from '@/features/user/hooks/useAdminSellerReviewPreview'
import AdminPagination from './AdminPagination'
import './AdminSellersPage.css'

const statuses = ['pending', 'approved', 'rejected'] as const
const statusIcons = {
  pending: 'M12 7v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  approved: 'm5 12 4 4L19 6',
  rejected: 'm6 6 12 12M18 6 6 18',
}
const listDate = new Intl.DateTimeFormat('ko-KR', {
  month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  hourCycle: 'h23', timeZone: 'Asia/Seoul',
})

function listSearch(status: SellerReviewStatus, page = 1) {
  return new URLSearchParams({ status, page: String(page) })
}

export default function AdminSellersPage() {
  const { reviews, counts, decide } = useOutletContext<AdminSellerReviewPreview>()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState('')
  const listRef = useRef<HTMLElement>(null)
  const detailRef = useRef<HTMLElement>(null)
  const requestedStatus = searchParams.get('status')
  const status = requestedStatus === 'approved' || requestedStatus === 'rejected' ? requestedStatus : 'pending'
  const { items, page, total, totalPages } = getAdminSellerReviewPage(reviews, status, Number(searchParams.get('page') ?? 1))
  const selected = items.find((review) => review.id === selectedId) ?? items[0]

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '판매자 심사 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  function showDetail() {
    const list = listRef.current
    const detail = detailRef.current
    if (list && detail && detail.getBoundingClientRect().top > list.getBoundingClientRect().top) {
      detail.focus({ preventScroll: true })
      detail.scrollIntoView({ behavior: 'instant', block: 'start' })
    }
  }

  function selectReview(id: string) {
    setSelectedId(id)
    showDetail()
  }

  function submitDecision(decision: SellerReviewDecision) {
    if (selected?.status !== 'pending') return
    decide(selected.id, decision)
    setSelectedId(selected.id)
    setSearchParams(listSearch(decision.status))
    showDetail()
  }

  return (
    <div className="admin-seller-reviews admin-list-page">
      <header className="admin-seller-reviews__heading">
        <h1>판매자 심사</h1>
        <nav className="admin-seller-reviews__statuses" aria-label="판매자 심사 상태">
          {statuses.map((value) => (
            <Link
              key={value}
              className="admin-seller-reviews__status-link"
              data-status={value}
              aria-current={status === value ? 'page' : undefined}
              to={{ search: listSearch(value).toString() }}
            >
              <span className="admin-seller-reviews__status-label">
                <span className="admin-seller-reviews__status-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={statusIcons[value]} />
                  </svg>
                </span>
                {sellerReviewStatuses[value]}
              </span>
              <strong>{counts[value]}<span>건</span></strong>
            </Link>
          ))}
        </nav>
      </header>

      <div className="admin-seller-reviews__body admin-list-page__body">
        <section className="admin-seller-reviews__list" aria-label="판매자 신청 목록" ref={listRef}>
          <header className="admin-seller-reviews__list-header">
            <h2>{sellerReviewStatuses[status]} 목록</h2>
            <p role="status">총 {total}건</p>
          </header>
          {items.length ? (
            <ul key={`${status}-${page}`} className="admin-seller-reviews__items">
              {items.map((review) => {
                const timestamp = sellerReviewListTime(review)
                return (
                  <li key={review.id}>
                    <button
                      type="button"
                      aria-pressed={review.id === selected?.id}
                      aria-controls="admin-seller-review-detail"
                      onClick={() => selectReview(review.id)}
                    >
                      <strong>{review.businessName}</strong>
                      <span>
                        {businessTypeLabels[review.businessType]} · {status === 'pending' ? '신청' : sellerReviewStatuses[status]}{' '}
                        <time dateTime={new Date(timestamp).toISOString()}>{listDate.format(timestamp)}</time>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="admin-seller-reviews__empty">{sellerReviewStatuses[status]} 상태의 신청이 없어요.</p>
          )}
          <AdminPagination
            label={'판매자 신청 목록 페이지'}
            page={page}
            totalPages={totalPages}
            onPageChange={(nextPage) => setSearchParams(listSearch(status, nextPage))}
          />
        </section>

        {selected && (
          <section
            className="admin-seller-reviews__detail"
            id="admin-seller-review-detail"
            aria-label="판매자 신청 상세"
            tabIndex={-1}
            ref={detailRef}
          >
            <AdminSellerReviewDetail key={selected.id} review={selected} onDecision={submitDecision} />
          </section>
        )}
      </div>
    </div>
  )
}
