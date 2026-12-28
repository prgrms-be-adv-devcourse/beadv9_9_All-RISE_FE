import { useState } from 'react'
import { Link, useLocation, useNavigate, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import MyPageLayout from '@/components/layout/MyPageLayout'
import MyExchangePostCard from '../components/MyExchangePostCard'
import { formatExchangeDate } from '../data/exchangePreview'
import { exchangeStatuses } from '../data/exchangeStatuses'
import './ExchangePage.css'

const proposalStatuses = {
  pending: { label: '응답 대기', tone: 'warning' },
  rejected: { label: '거절됨', tone: 'danger' },
  expired: exchangeStatuses.expired,
  withdrawn: { label: '철회됨', tone: 'neutral' },
} as const

export default function MyExchangePage() {
  const { exchange } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const navigate = useNavigate()
  const [acceptFailed, setAcceptFailed] = useState(false)
  const boardTo = { pathname: '/exchange', search }

  function acceptProposal(postId: string, proposalId: string) {
    const receiptId = exchange.acceptProposal(postId, proposalId)
    if (receiptId) {
      void navigate({ pathname: `/exchange/complete/${receiptId}`, search })
    } else {
      setAcceptFailed(true)
    }
  }

  return (
    <MyPageLayout
      title="내 교환"
      guestMessage="내 교환을 보려면 로그인해 주세요."
      className="exchange-page"
      actions={<Link className="exchange-text-link" to={boardTo}>교환 게시판으로 <span aria-hidden="true">→</span></Link>}
    >
      {acceptFailed && (
        <p className="exchange-notice" data-tone="danger" role="alert">
          <strong>교환하지 못했어요.</strong> 티켓과 교환 제안의 상태를 확인하고 다시 시도해 주세요.
        </p>
      )}
      <div className="exchange-columns">
        <div className="exchange-column" id="my-exchange-posts">
          {exchange.posts.length === 0 ? (
            <section className="exchange-panel exchange-empty" aria-label="내 교환 글">
              <h2>내 교환 글</h2>
              <p>등록한 교환 글이 없어요.</p>
              <Link className="exchange-button" to={boardTo}>교환 게시판으로</Link>
            </section>
          ) : exchange.posts.map((post) => (
            <MyExchangePostCard
              key={post.id}
              post={post}
              closed={exchange.isClosed(post.ticket.sessionId)}
              onRemove={() => exchange.removePost(post.id)}
              onReject={(proposalId) => exchange.rejectProposal(post.id, proposalId)}
              onAccept={(proposalId) => acceptProposal(post.id, proposalId)}
            />
          ))}
        </div>

        <aside className="exchange-column">
          <section className="exchange-panel my-exchange-sent" aria-labelledby="my-exchange-sent-title">
            <h2 id="my-exchange-sent-title">내가 보낸 제안</h2>
            {exchange.sentProposals.length === 0 && <p className="exchange-help">보낸 제안이 없어요.</p>}
            <ul>
              {exchange.sentProposals.map((proposal) => {
                const status = exchange.isClosed(proposal.ticket.sessionId) && proposal.status === 'pending' ? 'expired' : proposal.status
                return (
                  <li key={proposal.id}>
                    <div>
                      <strong>{proposal.listingSeat} 글에 제안</strong>
                      <p className="exchange-help">{status === 'pending' ? `내 티켓 ${proposal.ticket.seat}으로` : proposal.note ?? '교환 마감이 지남'}</p>
                    </div>
                    <div className="exchange-actions">
                      <span className="exchange-badge" data-status-tone={proposalStatuses[status].tone}>
                        {proposalStatuses[status].label}
                      </span>
                      {status === 'pending' && (
                        <button className="exchange-button exchange-button--small" type="button" onClick={() => exchange.withdrawProposal(proposal.id)}>철회</button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="exchange-help">철회하거나 제안이 거절·만료되면 티켓은 다시 유효 상태가 돼요.</p>
          </section>

          <section className="exchange-panel my-exchange-history" aria-labelledby="my-exchange-history-title">
            <h2 id="my-exchange-history-title">교환 이력</h2>
            <table>
              <thead><tr><th scope="col">일시</th><th scope="col">보낸 좌석</th><th scope="col">받은 좌석</th></tr></thead>
              <tbody>
                {exchange.history.map((receipt) => (
                  <tr key={receipt.id}>
                    <td>
                      <Link className="exchange-text-link" to={{ pathname: `/exchange/complete/${receipt.id}`, search }}>
                        {formatExchangeDate(receipt.completedAt)}
                      </Link>
                    </td>
                    <td>{receipt.sentTicket.seat}<small><del>{receipt.sentTicket.ticketNumber}</del> 무효</small></td>
                    <td><strong>{receipt.receivedTicket.seat}</strong><small>{receipt.receivedTicket.ticketNumber}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </aside>
      </div>
    </MyPageLayout>
  )
}
