import './AdminPagination.css'

type AdminPaginationProps = {
  label: string
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

export default function AdminPagination({ label, page, totalPages, onPageChange, className }: AdminPaginationProps) {
  return (
    <nav className={className ? 'admin-pagination ' + className : 'admin-pagination'} aria-label={label}>
      <button className="admin-pagination__button" type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        이전
      </button>
      <p aria-live="polite"><strong>{page}</strong> / {totalPages} 페이지</p>
      <button className="admin-pagination__button" type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        다음
      </button>
    </nav>
  )
}
