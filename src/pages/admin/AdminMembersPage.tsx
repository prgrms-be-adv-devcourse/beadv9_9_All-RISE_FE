import { useLayoutEffect, useRef, useState } from 'react'
import { adminMembersPreview, memberRoles, memberStatuses } from '@/features/user/data/adminMembersPreview'
import type { AdminMemberPreview } from '@/features/user/data/adminMembersPreview'
import AdminPagination from './AdminPagination'
import './AdminMembersPage.css'

const membersPerPage = 8
const sellerApplicationLabels = { pending: '심사 중', approved: '승인 완료' } as const

function formatBalance(balance: number | null) {
  return balance === null ? '—' : `${balance.toLocaleString('ko-KR')}원`
}

function MemberRoleBadge({ member }: { member: AdminMemberPreview }) {
  const pending = member.sellerApplication === 'pending'
  return (
    <span className="admin-members__badge" data-tone={pending ? 'pending' : member.role}>
      {pending ? '판매자 심사 중' : memberRoles[member.role]}
    </span>
  )
}

function MemberStatusBadge({ status }: { status: AdminMemberPreview['status'] }) {
  return <span className="admin-members__badge" data-tone={status}>{memberStatuses[status]}</span>
}

function MemberDetails({ member }: { member: AdminMemberPreview }) {
  const { activity, recentOrders } = member
  const joinedDate = member.joinedAt.replaceAll('-', '.')
  const profile = [
    ['이메일', member.email],
    ['휴대폰', member.phone ?? '—'],
    ['권한', memberRoles[member.role]],
    ['가입', member.termsVersion ? `${joinedDate} · 약관 v${member.termsVersion} 동의` : joinedDate],
    ['마케팅 수신', member.marketingConsent === undefined ? '—' : member.marketingConsent ? '동의함' : '동의 안 함'],
    ['예치금', formatBalance(member.balance)],
    ['판매자 신청', member.sellerApplication ? sellerApplicationLabels[member.sellerApplication] : '없음'],
  ]

  return (
    <div className="admin-member-detail">
      <header className="admin-member-detail__heading">
        <h2>{member.name}</h2>
        <span>{member.id}</span>
      </header>
      <dl className="admin-member-detail__fields">
        {profile.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <section className="admin-member-detail__section" aria-label="진행 중인 활동">
        <h3>진행 중인 활동</h3>
        {activity ? (
          <dl className="admin-member-detail__fields">
            <div><dt>관람 예정 티켓</dt><dd>{activity.upcomingTickets}장</dd></div>
            <div><dt>교환</dt><dd>교환글 {activity.exchangePosts} · 보낸 제안 {activity.sentProposals}</dd></div>
            <div><dt>결제 중 주문</dt><dd>{activity.pendingOrders ? `${activity.pendingOrders}건` : '없음'}</dd></div>
          </dl>
        ) : <p>표시할 활동이 없어요.</p>}
      </section>
      <section className="admin-member-detail__section" aria-label="최근 주문">
        <h3>최근 주문</h3>
        {recentOrders?.length ? (
          <ul className="admin-member-detail__orders">
            {recentOrders.map((order) => (
              <li key={order.number}>
                <time dateTime={order.date}>{order.date.slice(5).replace('-', '.')}</time>
                <span>{order.number} · {formatBalance(order.amount)}</span>
                <span className="admin-members__badge" data-tone="active">결제 완료</span>
              </li>
            ))}
          </ul>
        ) : <p>표시할 주문이 없어요.</p>}
      </section>
      <p>예시 회원 정보는 조회만 할 수 있으며, 이메일과 휴대폰 번호는 일부만 표시됩니다.</p>
    </div>
  )
}

export default function AdminMembersPage() {
  const [filters, setFilters] = useState({ query: '', role: '', status: '' })
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string>()
  const listRef = useRef<HTMLElement>(null)
  const detailRef = useRef<HTMLElement>(null)
  const { query, role, status } = filters
  const term = query.trim().normalize('NFKC').toLowerCase()
  const members = adminMembersPreview.filter((member) => (
    (!role || member.role === role)
    && (!status || member.status === status)
    && [member.id, member.name, member.email, member.phone ?? ''].some((value) => value.toLowerCase().includes(term))
  ))
  const totalPages = Math.max(1, Math.ceil(members.length / membersPerPage))
  const pageMembers = members.slice((page - 1) * membersPerPage, page * membersPerPage)
  const selected = pageMembers.find((member) => member.id === selectedId) ?? pageMembers[0]

  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '회원 목록 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  function updateFilters(changes: Partial<typeof filters>) {
    setFilters((current) => ({ ...current, ...changes }))
    setPage(1)
  }

  function changePage(nextPage: number) {
    setPage(nextPage)
    setSelectedId(undefined)
    listRef.current?.scrollIntoView({ behavior: 'instant', block: 'nearest' })
  }

  function selectMember(id: string) {
    setSelectedId(id)
    const list = listRef.current
    const detail = detailRef.current
    if (list && detail && detail.getBoundingClientRect().top > list.getBoundingClientRect().top) {
      detail.focus({ preventScroll: true })
      detail.scrollIntoView({ behavior: 'instant', block: 'start' })
    }
  }

  return (
    <div className="admin-members admin-list-page">
      <header className="admin-members__heading">
        <h1>회원 목록</h1>
        <p>가입한 회원의 판매자 신청 상태, 예치금, 예매·교환 현황을 확인할 수 있어요.</p>
      </header>

      <div className="admin-members__body admin-list-page__body">
        <div className="admin-members__filters" role="search" aria-label="회원 목록 검색">
          <div className="admin-members__search">
            <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              aria-label="회원 검색"
              placeholder="이름, 회원번호, 이메일, 휴대폰"
              type="search"
              value={query}
              onChange={(event) => updateFilters({ query: event.target.value })}
            />
          </div>
          <label>
            권한
            <select value={role} onChange={(event) => updateFilters({ role: event.target.value })}>
              <option value="">전체</option>
              {Object.entries(memberRoles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>
            상태
            <select value={status} onChange={(event) => updateFilters({ status: event.target.value })}>
              <option value="">전체</option>
              {Object.entries(memberStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <p className="admin-members__count" role="status">
            총 <strong>{members.length.toLocaleString('ko-KR')}명</strong>
          </p>
        </div>

        {selected ? (
          <>
            <section className="admin-members__list-panel" aria-label="회원 목록" ref={listRef}>
              <div className="admin-members__table-panel">
                <table className="admin-members__table" aria-label="회원 목록">
                  <thead>
                    <tr>
                      <th scope="col">회원번호</th>
                      <th scope="col">이름</th>
                      <th scope="col">이메일</th>
                      <th scope="col">휴대폰</th>
                      <th scope="col">권한</th>
                      <th scope="col">가입일</th>
                      <th scope="col">상태</th>
                      <th scope="col">예치금</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageMembers.map((member) => (
                      <tr key={member.id} data-selected={member.id === selected.id || undefined}>
                        <td>{member.id}</td>
                        <th scope="row">
                          <button
                            className="admin-members__select-member"
                            type="button"
                            aria-pressed={member.id === selected.id}
                            aria-controls="admin-member-detail"
                            onClick={() => selectMember(member.id)}
                          >
                            {member.name}
                          </button>
                        </th>
                        <td>{member.email}</td>
                        <td>{member.phone ?? '—'}</td>
                        <td><MemberRoleBadge member={member} /></td>
                        <td><time dateTime={member.joinedAt}>{member.joinedAt.replaceAll('-', '.')}</time></td>
                        <td><MemberStatusBadge status={member.status} /></td>
                        <td>{formatBalance(member.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="admin-members__cards">
                {pageMembers.map((member) => (
                  <li key={member.id}>
                    <details className="admin-member-card" name="admin-member-card">
                      <summary>
                        <span className="admin-member-card__identity">
                          <strong>{member.name}</strong>
                          <span>{member.id}</span>
                        </span>
                        <span className="admin-member-card__badges">
                          <MemberRoleBadge member={member} />
                          <MemberStatusBadge status={member.status} />
                        </span>
                        <span className="admin-member-card__email">{member.email}</span>
                      </summary>
                      <MemberDetails member={member} />
                    </details>
                  </li>
                ))}
              </ul>

              <AdminPagination
                className="admin-members__pagination"
                label={'회원 목록 페이지'}
                page={page}
                totalPages={totalPages}
                onPageChange={changePage}
              />
            </section>

            <aside
              id="admin-member-detail"
              className="admin-members__details-panel"
              aria-label="선택한 회원 상세"
              tabIndex={-1}
              ref={detailRef}
            >
              <MemberDetails member={selected} />
            </aside>
          </>
        ) : (
          <p className="admin-members__empty">검색 조건에 맞는 회원이 없어요.</p>
        )}
      </div>
    </div>
  )
}
