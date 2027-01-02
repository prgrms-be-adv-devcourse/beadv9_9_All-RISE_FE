import { loadTossPayments } from '@tosspayments/tosspayments-sdk'
import type { ChargeRequestResult } from './api'

// 토스 결제창(구버전)으로 예치금을 충전한다. 충전 수단은 계좌이체만 연다.
// 클라이언트 키는 .env.local의 VITE_TOSS_CLIENT_KEY로 받는다. 시크릿 키는 프론트에 두지 않는다.

export const chargeReturnPath = '/my/wallet'

export class TossClientKeyMissingError extends Error {
  constructor() {
    super('토스 클라이언트 키가 설정되지 않았습니다.')
    this.name = 'TossClientKeyMissingError'
  }
}

function chargeReturnUrl(result: 'success' | 'fail', chargeId: number) {
  const url = new URL(chargeReturnPath, window.location.origin)
  // 개발용 예시 계정은 주소의 preview 값으로만 유지되므로, 토스에서 돌아올 때도 그대로 붙인다.
  const preview = new URLSearchParams(window.location.search).get('preview')
  if (preview) url.searchParams.set('preview', preview)
  url.searchParams.set('charge', result)
  url.searchParams.set('chargeId', String(chargeId))
  return url.toString()
}

export async function openChargePaymentWindow(charge: ChargeRequestResult) {
  const clientKey: unknown = import.meta.env.VITE_TOSS_CLIENT_KEY
  if (typeof clientKey !== 'string' || !clientKey.trim()) throw new TossClientKeyMissingError()

  const tossPayments = await loadTossPayments(clientKey.trim())
  const payment = tossPayments.payment({ customerKey: charge.customerKey })

  // 금액은 화면 입력값이 아니라 서버가 저장한 충전 금액을 쓴다.
  await payment.requestPayment({
    method: 'TRANSFER',
    amount: { currency: 'KRW', value: charge.amount },
    orderId: charge.chargeNumber,
    orderName: charge.orderName,
    successUrl: chargeReturnUrl('success', charge.chargeId),
    failUrl: chargeReturnUrl('fail', charge.chargeId),
  })
}

function tossErrorCode(error: unknown) {
  if (typeof error !== 'object' || error === null || !('code' in error)) return undefined
  return typeof error.code === 'string' ? error.code : undefined
}

// 결제창을 닫거나 취소하면 토스 SDK가 오류로 알려 준다. 실패가 아니라 사용자의 취소다.
export function isTossPaymentCanceled(error: unknown) {
  const code = tossErrorCode(error)
  return code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED'
}

export function describeTossError(error: unknown) {
  return { code: tossErrorCode(error), name: error instanceof Error ? error.name : typeof error }
}
