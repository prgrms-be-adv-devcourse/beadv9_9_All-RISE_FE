// 예치금 충전 규칙 (docs/claude/payment.md). 서버도 같은 규칙으로 다시 검사한다.
export const CHARGE_MINIMUM = 10_000
export const CHARGE_MAXIMUM = 300_000
export const CHARGE_STEP = 1_000
export const WALLET_BALANCE_LIMIT = 1_000_000

export const chargePresetAmounts = [10_000, 30_000, 50_000, 100_000] as const

function won(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`
}

export function parseChargeAmount(input: string) {
  const digits = input.trim().replaceAll(',', '')
  return /^\d+$/.test(digits) ? Number(digits) : null
}

// 충전할 수 없는 금액이면 화면에 보여 줄 문구를, 충전할 수 있으면 undefined를 돌려준다.
export function getChargeAmountError(amount: number | null, chargeableAmount: number) {
  if (amount === null) return '충전 금액을 숫자로 입력해 주십시오.'
  if (amount < CHARGE_MINIMUM) return `${won(CHARGE_MINIMUM)}부터 충전할 수 있습니다.`
  if (amount > CHARGE_MAXIMUM) return `1회 최대 ${won(CHARGE_MAXIMUM)}까지 충전할 수 있습니다.`
  if (amount % CHARGE_STEP !== 0) return `${won(CHARGE_STEP)} 단위로 입력해 주십시오.`
  if (amount > chargeableAmount) return `충전 가능 금액 ${won(Math.max(0, chargeableAmount))}을 넘었습니다.`
  return undefined
}
