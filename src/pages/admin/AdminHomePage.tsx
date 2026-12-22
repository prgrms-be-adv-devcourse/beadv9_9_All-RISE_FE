import { useLayoutEffect } from 'react'
import type { PropsWithChildren } from 'react'
import { adminDashboardPreview, adminDashboardSectionIds } from './adminDashboardPreview'
import './AdminHomePage.css'

const { overview, bookings, categories, pending, operations, signups, exchanges, orders } = adminDashboardPreview
const bookingPeak = Math.max(...bookings.map(({ count }) => count))
const categoryPeak = Math.max(...categories.map(({ sales }) => sales))

type DashboardPanelProps = PropsWithChildren<{
  id?: string
  title: string
  caption?: string
}>

function DashboardPanel({ id, title, caption, children }: DashboardPanelProps) {
  return (
    <section className="admin-panel" id={id} aria-label={title} tabIndex={id ? -1 : undefined}>
      <header className="admin-panel__header">
        <h2>{title}</h2>
        {caption && <p>{caption}</p>}
      </header>
      {children}
    </section>
  )
}

export default function AdminHomePage() {
  useLayoutEffect(() => {
    const previousTitle = document.title
    document.title = '대시보드 · 관리자 콘솔 | Zari'
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => { document.title = previousTitle }
  }, [])

  return (
    <div className="admin-dashboard">
      <header className="admin-dashboard__heading">
        <h1>대시보드</h1>
        <p><time dateTime="2026-12-17T16:33:00+09:00">2026.12.17 (목) 16:33 기준</time> · 예시 데이터</p>
      </header>

      <dl className="admin-overview" aria-label="서비스 주요 현황">
        {overview.map(({ label, value, note, tone }) => (
          <div className="admin-metric" key={label} data-tone={tone}>
            <dt>{label}</dt>
            <dd className="admin-metric__value">{value}</dd>
            <dd className="admin-metric__note">{note}</dd>
          </div>
        ))}
      </dl>

      <div className="admin-dashboard__charts">
        <DashboardPanel title="예매 추이" caption="최근 7일 · 좌석 수">
          <ul className="admin-booking-chart">
            {bookings.map(({ date, count }) => (
              <li key={date}>
                <div className="admin-booking-chart__column">
                  <span className="admin-booking-chart__bar" style={{ height: `${count / bookingPeak * 100}%` }}>
                    <strong>{count}</strong>
                  </span>
                </div>
                <span>{date}</span>
              </li>
            ))}
          </ul>
        </DashboardPanel>

        <DashboardPanel title="카테고리별 판매" caption="이번 달 거래액 · 백만 원">
          <ul className="admin-sales-chart">
            {categories.map(({ label, sales }) => (
              <li key={label}>
                <span>{label}</span>
                <span className="admin-sales-chart__track" aria-hidden="true">
                  <span style={{ width: `${sales / categoryPeak * 100}%` }} />
                </span>
                <strong>{sales.toFixed(1)}</strong>
              </li>
            ))}
          </ul>
        </DashboardPanel>
      </div>

      <div className="admin-dashboard__columns">
        <DashboardPanel id={adminDashboardSectionIds.pending} title="바로 처리할 일" caption={`${pending.length}건`}>
          <ul className="admin-pending-list">
            {pending.map(({ label, title, detail, action, tone }) => (
              <li key={title}>
                <span className="admin-status" data-tone={tone}>{label}</span>
                <div className="admin-pending-list__detail">
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </div>
                <button className="admin-pending-list__action" type="button" disabled>{action}</button>
              </li>
            ))}
          </ul>
        </DashboardPanel>

        <DashboardPanel title="운영 상태" caption="자동 작업과 이상 징후">
          <dl className="admin-operation-list">
            {operations.map(({ label, value, tone }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd data-tone={tone}>{value}</dd>
              </div>
            ))}
          </dl>
        </DashboardPanel>
      </div>

      <div className="admin-dashboard__activity">
        <DashboardPanel id={adminDashboardSectionIds.signups} title="최근 가입 회원" caption="오늘 126명">
          <table className="admin-table" aria-label="최근 가입 회원">
            <thead><tr><th>이름</th><th>이메일</th><th>권한</th><th>가입</th></tr></thead>
            <tbody>
              {signups.map(({ name, email, role, joinedAt }) => (
                <tr key={email}><td>{name}</td><td>{email}</td><td>{role}</td><td>{joinedAt}</td></tr>
              ))}
            </tbody>
          </table>
        </DashboardPanel>

        <DashboardPanel title="최근 좌석 교환" caption="같은 회차·같은 등급">
          <ul className="admin-exchange-list">
            {exchanges.map(({ show, seats, exchangedAt }) => (
              <li key={exchangedAt}><strong>{show}</strong><span>{seats}</span><time>{exchangedAt}</time></li>
            ))}
          </ul>
        </DashboardPanel>

        <DashboardPanel id={adminDashboardSectionIds.orders} title="최근 주문">
          <table className="admin-table" aria-label="최근 주문">
            <thead><tr><th>주문번호</th><th>회원</th><th>공연</th><th>금액</th><th>상태</th></tr></thead>
            <tbody>
              {orders.map(({ id, name, show, amount, status, tone }) => (
                <tr key={id}>
                  <td>{id}</td><td>{name}</td><td>{show}</td><td className="admin-table__amount">{amount}</td>
                  <td><span className="admin-status" data-tone={tone}>{status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </DashboardPanel>
      </div>
    </div>
  )
}
