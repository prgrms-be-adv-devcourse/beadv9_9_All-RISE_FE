import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router'
import type { SiteRouteContext } from '@/App'
import { ApiError } from '@/api/client'
import { useToast } from '@/components/common/useToast'
import MyPageLayout from '@/components/layout/MyPageLayout'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import { CHARGE_RESULT_UNKNOWN, confirmCharge, requestCharge } from '../api'
import type { ChargeConfirmRequest } from '../api'
import WalletTopUpForm from '../components/WalletTopUpForm'
import type { WalletTransaction } from '../data/walletPreview'
import { useWallet } from '../hooks/useWallet'
import { describeTossError, isTossPaymentCanceled, openChargePaymentWindow, TossClientKeyMissingError } from '../toss'
import { WALLET_BALANCE_LIMIT } from '../walletChargePolicy'
import './WalletPage.css'

const transactionLabels: Record<WalletTransaction['kind'], string> = {
  charge: '충전',
  payment: '결제',
  refund: '환불',
}

const walletDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

// 토스가 successUrl·failUrl 뒤에 붙여 주는 값과 우리가 넣은 값
const chargeReturnParams = ['charge', 'chargeId', 'paymentKey', 'orderId', 'amount', 'code', 'message']

const chargeUnknownMessage = '충전 결과를 확인하지 못했습니다. 잠시 후 다시 확인해 주십시오.'

type PendingConfirm = {
  chargeId: number
  request: ChargeConfirmRequest
}

function readChargeSuccess(params: URLSearchParams): PendingConfirm | null {
  const chargeId = Number(params.get('chargeId'))
  const paymentKey = params.get('paymentKey')
  const chargeNumber = params.get('orderId')
  const amount = Number(params.get('amount'))

  if (!Number.isSafeInteger(chargeId) || chargeId <= 0) return null
  if (!paymentKey || !chargeNumber || !Number.isSafeInteger(amount) || amount <= 0) return null

  // 토스의 orderId는 우리 API에서 chargeNumber(충전 번호)로 보낸다.
  return { chargeId, request: { paymentKey, chargeNumber, amount } }
}

export default function WalletPage() {
  const { account, payment } = useOutletContext<SiteRouteContext>()
  const { search } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { showAlert } = useToast()
  const wallet = useWallet(account !== null)
  const { refresh } = wallet
  const [chargeUnknown, setChargeUnknown] = useState(false)
  const handledReturn = useRef<string | null>(null)
  // 거래 내역 API가 생기기 전까지 거래 내역 표는 예시 데이터로 보여 준다.
  const { walletBalance: previewBalance, walletTransactions, orderAvailable } = payment
  const chargeResult = searchParams.get('charge')
  const signedIn = account !== null
  // 승인을 기다리는 동안에는 주소에 charge=success가 남아 있다. 성공하거나 확실히 실패하면 주소에서 지운다.
  const confirmState = chargeUnknown ? 'unknown' : chargeResult === 'success' ? 'confirming' : 'idle'

  const clearChargeReturn = useCallback(() => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      chargeReturnParams.forEach((name) => next.delete(name))
      return next
    }, { replace: true })
  }, [setSearchParams])

  const confirm = useCallback((pending: PendingConfirm) => confirmCharge(pending.chargeId, pending.request)
    .then(
      (result) => {
        clearChargeReturn()
        void showAlert({ title: `예치금 ${formatCartPrice(result.chargedAmount)}이 충전되었습니다.`, status: 'success' })
      },
      (error: unknown) => {
        if (error instanceof ApiError && error.errNo === CHARGE_RESULT_UNKNOWN) {
          // 돈이 나갔을 수도 있으니 주소의 값을 남겨 두고 같은 값으로 다시 확인하게 한다.
          setChargeUnknown(true)
          return
        }

        clearChargeReturn()
        const message = error instanceof ApiError ? error.message : '충전을 승인하지 못했습니다. 다시 시도해 주십시오.'
        void showAlert({ title: message, status: error instanceof ApiError && error.severity === 'warning' ? 'warning' : 'error' })
      },
    )
    .finally(() => void refresh()), [clearChargeReturn, refresh, showAlert])

  useEffect(() => {
    if (!signedIn || !chargeResult) return

    // 개발 모드에서 effect가 두 번 실행돼도 승인은 한 번만 요청한다.
    const returnKey = searchParams.toString()
    if (handledReturn.current === returnKey) return
    handledReturn.current = returnKey

    if (chargeResult === 'fail') {
      const canceled = searchParams.get('code') === 'PAY_PROCESS_CANCELED'
      clearChargeReturn()
      void showAlert({
        title: canceled ? '결제를 취소하셨습니다.' : '충전이 완료되지 않았습니다. 다시 시도해 주십시오.',
        status: 'warning',
      })
      return
    }

    const pending = chargeResult === 'success' ? readChargeSuccess(searchParams) : null
    if (!pending) {
      clearChargeReturn()
      void showAlert({ title: '충전 정보를 확인할 수 없습니다. 다시 시도해 주십시오.', status: 'warning' })
      return
    }

    void confirm(pending)
  }, [chargeResult, clearChargeReturn, confirm, searchParams, showAlert, signedIn])

  async function startCharge(amount: number) {
    try {
      const charge = await requestCharge(amount)
      await openChargePaymentWindow(charge)
    } catch (error: unknown) {
      // 서버 오류 문구는 공통 알림이 이미 보여 준다.
      if (error instanceof ApiError) return

      if (isTossPaymentCanceled(error)) {
        void showAlert({ title: '결제를 취소하셨습니다.', status: 'warning' })
        return
      }

      // 오류 종류만 남긴다. 결제 정보는 로그에 남기지 않는다.
      if (import.meta.env.DEV) console.warn('토스 결제창 오류', describeTossError(error))

      void showAlert({
        title: error instanceof TossClientKeyMissingError
          ? '결제창을 열 수 없습니다. 토스 클라이언트 키 설정을 확인해 주십시오.'
          : '결제창을 열지 못했습니다. 다시 시도해 주십시오.',
        status: 'error',
      })
    }
  }

  function retryConfirm() {
    const pending = readChargeSuccess(searchParams)
    if (!pending) return

    setChargeUnknown(false)
    void confirm(pending)
  }

  const balance = wallet.wallet?.balance
  const balanceLimit = wallet.wallet?.balanceLimit ?? WALLET_BALANCE_LIMIT

  return (
    <MyPageLayout
      title="예치금"
      guestMessage="예치금을 확인하려면 로그인해 주십시오."
      className="wallet-page"
    >
      {confirmState !== 'idle' && (
        <section className="my-profile__panel wallet-charge-notice" role="status" data-state={confirmState}>
          {confirmState === 'confirming' ? (
            <p>충전을 확인하고 있습니다. 화면을 닫지 말아 주십시오.</p>
          ) : (
            <>
              <p>
                <strong>{chargeUnknownMessage}</strong>
                새로 충전하지 말고 다시 확인 버튼으로 결과를 확인해 주십시오.
              </p>
              <button className="my-profile__button my-profile__button--primary" type="button" onClick={retryConfirm}>
                다시 확인
              </button>
            </>
          )}
        </section>
      )}
      <div className="wallet-overview">
        <section className="wallet-balance" aria-labelledby="wallet-balance-title">
          <h2 id="wallet-balance-title">사용 가능한 예치금</h2>
          <strong aria-live="polite">
            {balance !== undefined
              ? formatCartPrice(balance)
              : wallet.status === 'error' ? '확인할 수 없음' : '불러오는 중'}
          </strong>
          {wallet.status === 'error' && (
            <button className="wallet-balance__retry" type="button" onClick={() => void refresh()}>
              잔액 다시 불러오기
            </button>
          )}
          <p>보유 한도 {formatCartPrice(balanceLimit)} · 예매 취소 금액도 예치금으로 돌아옵니다.</p>
          {orderAvailable && (
            <div className="wallet-balance__resume">
              <span>결제 중이던 주문이 있습니다.</span>
              <Link to={{ pathname: '/checkout', search }}>결제 이어가기</Link>
            </div>
          )}
        </section>
        <WalletTopUpForm
          chargeableAmount={confirmState === 'idle' ? wallet.wallet?.chargeableAmount ?? null : null}
          onCharge={startCharge}
        />
      </div>
      <section className="my-profile__panel wallet-history" id="wallet-history" aria-labelledby="wallet-history-title">
        <header className="wallet-history__heading">
          <h2 id="wallet-history-title">거래 내역</h2>
          <p>거래 내역은 준비 중이며 예시로 보여 드립니다. 사용하지 않은 충전 건만 취소할 수 있습니다.</p>
        </header>
        <table className="wallet-history__table" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">일시</th>
              <th scope="col" role="columnheader">구분</th>
              <th scope="col" role="columnheader">내용</th>
              <th scope="col" role="columnheader" className="wallet-history__number">금액</th>
              <th scope="col" role="columnheader" className="wallet-history__number">잔액</th>
              <th scope="col" role="columnheader" aria-label="거래 관리" />
            </tr>
          </thead>
          <tbody role="rowgroup">
            {walletTransactions.map((transaction) => (
              <tr key={transaction.id} role="row">
                <td role="cell" className="wallet-history__date">
                  <time dateTime={new Date(transaction.occurredAt).toISOString()}>{walletDate.format(transaction.occurredAt)}</time>
                </td>
                <td role="cell" className="wallet-history__kind">{transactionLabels[transaction.kind]}</td>
                <td role="cell" className="wallet-history__description">{transaction.description}</td>
                <td role="cell" className="wallet-history__number wallet-history__amount" data-positive={transaction.amount > 0 || undefined}>
                  {transaction.amount > 0 ? '+' : '−'}{formatCartPrice(Math.abs(transaction.amount))}
                </td>
                <td role="cell" className="wallet-history__number wallet-history__balance">
                  <span className="wallet-history__balance-label">잔액 </span>{formatCartPrice(transaction.balance)}
                </td>
                <td role="cell" className="wallet-history__actions">
                  {transaction.cancellable && transaction.amount <= previewBalance && (
                    <button
                      className="my-profile__button"
                      type="button"
                      onClick={() => void showAlert({ title: '충전 취소는 준비 중입니다.' })}
                    >
                      충전 취소
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </MyPageLayout>
  )
}
