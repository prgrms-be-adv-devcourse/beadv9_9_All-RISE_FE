import { useEffect, useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { useToast } from '@/components/common/useToast'
import MyPageLayout from '@/components/layout/MyPageLayout'
import { formatOrderDate, getOrderCancellation, getPreviewOrders } from '../data/orderPreview'
import type { OrderCancellation, OrderPreview } from '../data/orderPreview'
import { orderStatuses } from '../data/orderStatuses'
import { formatCartPrice } from '../hooks/useCartPreview'
import './OrdersPage.css'

const cancellationLabels: Record<OrderCancellation['status'], string> = {
  available: '취소 가능',
  pending: '교환 대기 중',
  exchanged: '교환된 티켓 포함',
  expired: '취소 기한 지남',
  cancelled: orderStatuses.cancelled.label,
}

type OrderDetailProps = {
  order: OrderPreview
  cancellation: OrderCancellation
  id: string
  multiplePerformances: boolean
  search: string
  onCancel: () => void
}

function CancellationSummary({ order, cancellation, search, onCancel }: Pick<OrderDetailProps, 'order' | 'cancellation' | 'search' | 'onCancel'>) {
  const { status } = cancellation
  const showEstimate = status === 'available' || status === 'pending'

  return (
    <div className="orders-detail__refund">
      <h3>{status === 'cancelled' ? '환불 내역' : '예매 취소'}</h3>
      <dl>
        <div><dt>결제 금액</dt><dd>{formatCartPrice(order.orderAmount)}</dd></div>
        {showEstimate && (
          <>
            <div><dt>취소 수수료</dt><dd>{formatCartPrice(0)}</dd></div>
            <div className="orders-detail__refund-total"><dt>예치금 환불 예정</dt><dd>{formatCartPrice(order.orderAmount)}</dd></div>
          </>
        )}
        {status === 'cancelled' && (
          <div className="orders-detail__refund-total"><dt>예치금 환불 완료</dt><dd>{formatCartPrice(cancellation.refund.amount)}</dd></div>
        )}
      </dl>
      {status === 'cancelled' ? (
        <p>환불 일시 {formatOrderDate(cancellation.refund.refundedAt)}</p>
      ) : (
        <>
          <p>취소 가능 기한 {formatOrderDate(cancellation.deadline)}까지</p>
          {status === 'pending' && (
            <div className="orders-detail__notice">
              <p>이 주문의 티켓 {cancellation.listed + cancellation.offered}장이 교환 대기 중이에요. 교환 글을 내리거나 보낸 제안을 철회한 뒤 다시 확인해 주세요.</p>
              <Link to={{ pathname: '/my/exchange', search }}>내 교환 보기</Link>
            </div>
          )}
          {status === 'exchanged' && (
            <p className="orders-detail__notice">교환이 완료된 티켓이 포함된 주문은 취소할 수 없어요.</p>
          )}
          {status === 'expired' && (
            <p className="orders-detail__notice">공연 시작 2일 전이 지나 취소할 수 없어요.</p>
          )}
          <button
            className="orders-detail__cancel"
            type="button"
            disabled={status !== 'available'}
            onClick={onCancel}
          >
            주문 전체 취소하기
          </button>
        </>
      )}
    </div>
  )
}

function OrderDetail({ order, cancellation, id, multiplePerformances, search, onCancel }: OrderDetailProps) {
  const titleId = `${id}-title`

  return (
    <section className="orders-detail" id={id} aria-labelledby={titleId}>
      <div className="orders-detail__tickets">
        <h2 id={titleId}>주문 상세</h2>
        <h3>예매한 좌석 {order.tickets.length}석</h3>
        <ul role="list">
          {order.tickets.map((ticket) => (
            <li key={ticket.ticketNumber}>
              {multiplePerformances && <p>{ticket.title} · {ticket.performanceInfo}</p>}
              <strong>{ticket.seatNumber} · {ticket.grade}</strong>
              <span>{ticket.ticketNumber}</span>
            </li>
          ))}
        </ul>
      </div>
      <CancellationSummary order={order} cancellation={cancellation} search={search} onCancel={onCancel} />
    </section>
  )
}

export default function OrdersPage() {
  const { account, exchange, payment } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const { showAlert } = useToast()
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)
  const [now, setNow] = useState(Date.now)
  const signedIn = account !== null
  const orders = getPreviewOrders(payment.receipts)

  useEffect(() => {
    if (!signedIn) return

    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [signedIn])

  function showCancellationNotice(order: OrderPreview) {
    const checkedAt = Date.now()
    setNow(checkedAt)
    if (getOrderCancellation(order, exchange, checkedAt).status === 'available') {
      void showAlert({ title: '예매 취소는 API 연동 후 이용할 수 있어요.' })
    }
  }

  return (
    <MyPageLayout
      title="예매 내역"
      guestMessage="예매 내역을 보려면 로그인해 주세요."
      description="예매 취소는 공연 시작 2일 전까지 주문 전체 단위로 가능해요."
    >
      <ul className="orders-list" role="list">
        {orders.map((order) => {
          const { orderNumber, orderAmount, tickets } = order
          const detailId = `order-detail-${orderNumber}`
          const summaryId = `order-summary-${orderNumber}`
          const expanded = selectedOrder === orderNumber
          const cancellation = getOrderCancellation(order, exchange, now)
          const performanceCount = new Set(tickets.map((ticket) => `${ticket.title}\n${ticket.performanceInfo}`)).size
          const performance = tickets[0]
          const title = performanceCount > 1 ? `${performance.title} 외 ${performanceCount - 1}건` : performance.title
          const cancelled = cancellation.status === 'cancelled'
          const status = orderStatuses[cancelled ? 'cancelled' : 'paid']

          return (
            <li className="my-profile__panel orders-order" key={orderNumber}>
              <button
                className="orders-order__summary"
                type="button"
                aria-label={`${title} ${orderNumber} 주문 상세 ${expanded ? '닫기' : '보기'}`}
                aria-describedby={summaryId}
                aria-expanded={expanded}
                aria-controls={expanded ? detailId : undefined}
                onClick={() => setSelectedOrder(expanded ? null : orderNumber)}
              >
                <span className="orders-order__performance">
                  <span>{orderNumber}</span>
                  <strong>{title}</strong>
                  <span>{performance.performanceInfo}</span>
                </span>
                <span className="orders-order__amount"><strong>{formatCartPrice(orderAmount)}</strong><span>{tickets.length}석</span></span>
                <span className="orders-order__state" id={summaryId}>
                  <span className="orders-order__badge status-colors" data-status-tone={status.tone}>{status.label}</span>
                  {!cancelled && <span>{cancellationLabels[cancellation.status]}</span>}
                </span>
                <span className="orders-order__action" aria-hidden="true">
                  {expanded ? '상세 닫기' : '상세 보기'}
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </span>
              </button>
              {expanded && (
                <OrderDetail
                  order={order}
                  cancellation={cancellation}
                  id={detailId}
                  multiplePerformances={performanceCount > 1}
                  search={search}
                  onCancel={() => showCancellationNotice(order)}
                />
              )}
            </li>
          )
        })}
      </ul>
    </MyPageLayout>
  )
}
