import { useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { adminDashboardPreview, adminDashboardSectionIds } from './adminDashboardPreview'
import './AdminSearch.css'

const { signups, orders, pending } = adminDashboardPreview
const searchEntries = [
  ...signups.map(({ name, email }) => ({
    key: email,
    category: '회원',
    label: name,
    detail: email,
    section: adminDashboardSectionIds.signups,
  })),
  ...orders.map(({ id, show, name }) => ({
    key: id,
    category: '주문',
    label: id,
    detail: `${show} · ${name}`,
    section: adminDashboardSectionIds.orders,
  })),
  ...Array.from(new Set(orders.map(({ show }) => show)), (show) => ({
    key: show,
    category: '공연',
    label: show,
    detail: '최근 주문',
    section: adminDashboardSectionIds.orders,
  })),
  ...pending.filter(({ label }) => label === '심사 대기').map(({ title, detail }) => ({
    key: title,
    category: '판매자',
    label: title,
    detail,
    section: adminDashboardSectionIds.pending,
  })),
]

function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/\s+/g, '')
}

export default function AdminSearch() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const firstResult = useRef<HTMLAnchorElement>(null)
  const resultsId = useId()
  const term = normalizeSearch(query)
  const showResults = open && term.length > 0
  const results = showResults
    ? searchEntries.filter(({ category, label, detail }) => normalizeSearch(`${category} ${label} ${detail}`).includes(term))
    : []

  return (
    <form
      className="admin-search"
      role="search"
      aria-label="관리자 검색"
      onBlur={({ currentTarget, relatedTarget }) => {
        if (!currentTarget.contains(relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !showResults) return
        event.preventDefault()
        input.current?.focus()
        setOpen(false)
      }}
      onSubmit={(event) => {
        event.preventDefault()
        if (firstResult.current) firstResult.current.click()
        else setOpen(true)
      }}
    >
      <div className="admin-search__field">
        <label className="admin-search__label">
          <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={input}
            aria-label="통합 검색"
            aria-controls={showResults ? resultsId : undefined}
            className="admin-search__input"
            placeholder="회원, 주문번호, 공연, 판매자 검색"
            type="search"
            autoComplete="off"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value)
              setOpen(true)
            }}
          />
        </label>
        {query && (
          <button
            className="admin-search__clear"
            type="button"
            aria-label="검색어 지우기"
            onClick={() => {
              setQuery('')
              input.current?.focus()
            }}
          >
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8">
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </button>
        )}
      </div>

      {showResults && (
        <div className="admin-search__results" id={resultsId}>
          <p role="status">{results.length ? `검색 결과 ${results.length}건` : '예시 데이터에서 일치하는 항목을 찾지 못했어요.'}</p>
          {results.length > 0 && (
            <ul className="admin-search__list">
              {results.map(({ key, category, label, detail, section }, index) => (
                <li key={`${category}-${key}`}>
                  <Link
                    ref={index === 0 ? firstResult : undefined}
                    className="admin-search__result"
                    to={{ pathname: '/admin', hash: `#${section}` }}
                    onClick={() => setOpen(false)}
                  >
                    <span className="admin-search__category">{category}</span>
                    <span className="admin-search__result-detail"><strong>{label}</strong><span>{detail}</span></span>
                    <span className="admin-search__result-arrow" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  )
}
