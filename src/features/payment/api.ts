import { requestApi } from '@/api/client'

// 경로와 필드는 API 명세서 v2 29·30·31번과 같게 맞춘다.
type ApiResult<T> = {
  errNo: number
  errMsg?: string | null
  data: T
}

export type WalletSummary = {
  walletId: number
  balance: number
  balanceLimit: number
  chargeableAmount: number
}

export type ChargeRequestResult = {
  chargeId: number
  chargeNumber: string
  amount: number
  orderName: string
  customerKey: string
}

export type ChargeConfirmRequest = {
  paymentKey: string
  chargeNumber: string
  amount: number
}

export type ChargeConfirmResult = {
  chargeId: number
  chargeNumber: string
  status: 'APPROVED'
  method: 'TRANSFER'
  chargedAmount: number
  balance: number
}

// 충전 승인 결과를 알 수 없음 (HTTP 502). 돈이 나갔을 수도 있어 실패로 안내하지 않는다.
export const CHARGE_RESULT_UNKNOWN = 5003

const jsonHeaders = { 'Content-Type': 'application/json' }

export async function getWallet(signal?: AbortSignal) {
  const { data } = await requestApi<ApiResult<WalletSummary>>('/wallet', { signal })
  return data
}

export async function requestCharge(amount: number) {
  const { data } = await requestApi<ApiResult<ChargeRequestResult>>('/wallet/charges', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ amount }),
  })
  return data
}

// 오류 문구는 화면이 직접 보여 준다. 공통 알림은 502의 서버 문구를 버리기 때문이다.
export async function confirmCharge(chargeId: number, request: ChargeConfirmRequest) {
  const { data } = await requestApi<ApiResult<ChargeConfirmResult>>(
    `/wallet/charges/${encodeURIComponent(chargeId)}/confirm`,
    {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(request),
      showErrorAlert: false,
    },
  )
  return data
}
