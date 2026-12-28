import { useId, useRef, useState } from 'react'
import { getExchangeSession } from '../data/exchangePreview'
import type { MyExchangePost } from '../data/exchangePreview'
import { exchangeStatuses } from '../data/exchangeStatuses'

type MyExchangePostCardProps = {
  post: MyExchangePost
  closed: boolean
  onRemove: () => void
  onReject: (proposalId: string) => void
  onAccept: (proposalId: string) => void
}

export default function MyExchangePostCard({ post, closed, onRemove, onReject, onAccept }: MyExchangePostCardProps) {
  const [agreed, setAgreed] = useState(false)
  const [showAgreementNotice, setShowAgreementNotice] = useState(false)
  const agreementRef = useRef<HTMLInputElement>(null)
  const agreementNoticeId = useId()
  const session = getExchangeSession(post.ticket.sessionId)
  const status = exchangeStatuses[closed ? 'expired' : 'open']

  function acceptProposal(proposalId: string) {
    if (agreed) {
      onAccept(proposalId)
      return
    }
    setShowAgreementNotice(true)
    agreementRef.current?.focus()
  }

  return (
    <section className="exchange-panel my-exchange-post" aria-label={`${post.ticket.seat} 내 교환 글`}>
      <div className="my-exchange-post__heading">
        <h2>내 교환 글</h2>
        <span className="exchange-badge" data-status-tone={status.tone}>{status.label}</span>
        <button className="exchange-button exchange-button--small" type="button" disabled={closed} onClick={onRemove}>교환 글 내리기</button>
      </div>
      <div className="exchange-inset">
        {session && <p className="exchange-help">{session.label}</p>}
        <strong>내놓은 좌석 {post.ticket.seat} · {post.ticket.grade}</strong>
        <p>“{post.memo}”</p>
      </div>
      <h3>받은 제안 {post.receivedProposals.length}건</h3>
      {post.receivedProposals.length === 0 ? (
        <p className="exchange-help">아직 받은 제안이 없어요.</p>
      ) : (
        <>
          <ul className="my-exchange-post__proposals">
            {post.receivedProposals.map((proposal) => (
              <li key={proposal.id}>
                <div>
                  <p className="exchange-help">제안자 {proposal.name} · {proposal.sentLabel}</p>
                  <strong>{proposal.seat} · {post.ticket.grade}</strong>
                  <p className="exchange-help">수락하면 이 좌석으로 새 티켓이 발급돼요.</p>
                </div>
                <div className="exchange-actions">
                  <button className="exchange-button" type="button" disabled={closed} onClick={() => onReject(proposal.id)}>거절</button>
                  <button className="exchange-button exchange-button--primary" type="button" disabled={closed} onClick={() => acceptProposal(proposal.id)}>
                    수락하고 교환
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <label className="exchange-agreement exchange-agreement--highlight">
            <input
              ref={agreementRef}
              type="checkbox"
              checked={agreed}
              disabled={closed}
              aria-invalid={showAgreementNotice || undefined}
              aria-describedby={showAgreementNotice ? agreementNoticeId : undefined}
              onChange={(event) => {
                setAgreed(event.target.checked)
                setShowAgreementNotice(false)
              }}
            />
            <span>교환받은 티켓의 예매 취소가 제한된다는 점을 확인했어요.</span>
          </label>
          {showAgreementNotice && (
            <p className="exchange-agreement__notice" id={agreementNoticeId} role="alert">예매 취소 안내를 확인해 주세요.</p>
          )}
          <p className="exchange-help">한 제안을 수락하면 선택한 두 티켓의 좌석이 교환되고 나머지 제안은 거절 처리돼요.</p>
        </>
      )}
      {session && <p className="exchange-help">교환 마감 · {session.deadlineLabel}</p>}
    </section>
  )
}
