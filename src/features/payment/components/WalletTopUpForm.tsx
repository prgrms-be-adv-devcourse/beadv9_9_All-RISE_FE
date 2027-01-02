import { useRef, useState } from 'react'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import {
  CHARGE_MAXIMUM,
  CHARGE_MINIMUM,
  CHARGE_STEP,
  chargePresetAmounts,
  getChargeAmountError,
  parseChargeAmount,
} from '../walletChargePolicy'

const defaultAmount = 50_000

type WalletTopUpFormProps = {
  // 잔액을 불러오기 전에는 null이고, 그동안은 충전할 수 없다.
  chargeableAmount: number | null
  onCharge: (amount: number) => Promise<void>
}

export default function WalletTopUpForm({ chargeableAmount, onCharge }: WalletTopUpFormProps) {
  const amountField = useRef<HTMLInputElement>(null)
  const [preset, setPreset] = useState<number | null>(defaultAmount)
  const [input, setInput] = useState(defaultAmount.toLocaleString('ko-KR'))
  const [submitting, setSubmitting] = useState(false)
  const amount = parseChargeAmount(input)
  const error = chargeableAmount === null ? undefined : getChargeAmountError(amount, chargeableAmount)
  const visibleError = input.trim() ? error : undefined
  const canCharge = chargeableAmount !== null && amount !== null && !error && !submitting

  async function charge() {
    if (!canCharge || amount === null) return

    setSubmitting(true)
    try {
      await onCharge(amount)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="my-profile__panel wallet-top-up"
      aria-labelledby="wallet-top-up-title"
      onSubmit={(event) => {
        event.preventDefault()
        void charge()
      }}
    >
      <h2 id="wallet-top-up-title">충전하기</h2>
      <div className="wallet-top-up__presets" role="group" aria-label="충전 금액 선택">
        {chargePresetAmounts.map((value) => (
          <button
            className="my-profile__button"
            key={value}
            type="button"
            aria-pressed={preset === value}
            onClick={() => {
              setPreset(value)
              setInput(value.toLocaleString('ko-KR'))
            }}
          >
            {formatCartPrice(value)}
          </button>
        ))}
        <button
          className="my-profile__button"
          type="button"
          aria-pressed={preset === null}
          onClick={() => {
            setPreset(null)
            amountField.current?.focus()
            amountField.current?.select()
          }}
        >
          직접 입력
        </button>
      </div>
      <div className="wallet-top-up__amount">
        <label htmlFor="wallet-top-up-amount">충전 금액</label>
        <input
          ref={amountField}
          id="wallet-top-up-amount"
          type="text"
          inputMode="numeric"
          maxLength={9}
          value={input}
          aria-describedby={visibleError ? 'wallet-top-up-help wallet-top-up-error' : 'wallet-top-up-help'}
          aria-invalid={Boolean(visibleError) || undefined}
          onChange={(event) => {
            setPreset(null)
            setInput(event.target.value)
          }}
        />
        <p id="wallet-top-up-help">
          1회 {formatCartPrice(CHARGE_MINIMUM)}~{formatCartPrice(CHARGE_MAXIMUM)} · {formatCartPrice(CHARGE_STEP)} 단위
          {chargeableAmount !== null && <> · 충전 가능 금액 {formatCartPrice(chargeableAmount)}</>}
        </p>
        {visibleError && <p className="wallet-top-up__error" id="wallet-top-up-error">{visibleError}</p>}
      </div>
      <fieldset className="wallet-top-up__methods">
        <legend>충전 수단</legend>
        <label>
          <input type="radio" name="wallet-method" value="TRANSFER" checked readOnly />
          <span><strong>계좌이체</strong><small>예치금은 계좌이체로 충전할 수 있습니다.</small></span>
        </label>
      </fieldset>
      <button className="my-profile__button my-profile__button--primary" type="submit" disabled={!canCharge}>
        {submitting
          ? '결제창을 여는 중입니다'
          : amount !== null && !error ? `${formatCartPrice(amount)} 충전하기` : '충전하기'}
      </button>
    </form>
  )
}
