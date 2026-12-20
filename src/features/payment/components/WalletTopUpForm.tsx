import { useRef, useState } from 'react'
import { useToast } from '@/components/common/useToast'
import { formatCartPrice } from '@/features/order/hooks/useCartPreview'
import {
  isValidWalletTopUp,
  PREVIEW_TOP_UP_LIMIT,
  PREVIEW_TOP_UP_MINIMUM,
  PREVIEW_TOP_UP_STEP,
  PREVIEW_WALLET_LIMIT,
  walletTopUpMethods,
} from '../data/walletPreview'
import type { WalletTopUpMethod } from '../data/walletPreview'

const presetAmounts = [10_000, 20_000, 30_000, PREVIEW_TOP_UP_LIMIT]
const methodDescriptions: Record<WalletTopUpMethod, string> = {
  'bank-transfer': '내 은행 계좌에서 바로',
  'debit-card': '신용카드는 사용할 수 없어요.',
}

type WalletTopUpFormProps = {
  balance: number
  onCharge: (amount: number, method: WalletTopUpMethod) => boolean
}

export default function WalletTopUpForm({ balance, onCharge }: WalletTopUpFormProps) {
  const { showAlert } = useToast()
  const amountField = useRef<HTMLInputElement>(null)
  const [preset, setPreset] = useState<number | null>(PREVIEW_TOP_UP_LIMIT)
  const [input, setInput] = useState(PREVIEW_TOP_UP_LIMIT.toLocaleString('ko-KR'))
  const [method, setMethod] = useState<WalletTopUpMethod>('bank-transfer')
  const digits = input.trim().replaceAll(',', '')
  const amount = /^\d+$/.test(digits) ? Number(digits) : 0
  const validAmount = isValidWalletTopUp(amount)
  const aboveLimit = validAmount && balance + amount > PREVIEW_WALLET_LIMIT
  const amountError = input.trim() && !validAmount ? '충전 금액의 범위와 단위를 확인해 주세요.' : undefined
  const error = aboveLimit ? '충전 후 예치금이 보유 한도를 초과해요.' : amountError

  function charge() {
    if (!validAmount || aboveLimit) return

    if (onCharge(amount, method)) {
      void showAlert({ title: `예치금 ${formatCartPrice(amount)}이 충전됐어요.`, status: 'success' })
    } else {
      void showAlert({ title: '예치금 잔액과 충전 금액을 확인해 주세요.', status: 'warning' })
    }
  }

  return (
    <form
      className="my-profile__panel wallet-top-up"
      aria-labelledby="wallet-top-up-title"
      onSubmit={(event) => {
        event.preventDefault()
        charge()
      }}
    >
      <h2 id="wallet-top-up-title">충전하기</h2>
      <div className="wallet-top-up__presets" role="group" aria-label="충전 금액 선택">
        {presetAmounts.map((value) => (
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
          aria-describedby={error ? 'wallet-top-up-help wallet-top-up-error' : 'wallet-top-up-help'}
          aria-invalid={Boolean(error) || undefined}
          onChange={(event) => {
            setPreset(null)
            setInput(event.target.value)
          }}
        />
        <p id="wallet-top-up-help">
          1회 {formatCartPrice(PREVIEW_TOP_UP_MINIMUM)}~{formatCartPrice(PREVIEW_TOP_UP_LIMIT)} · {formatCartPrice(PREVIEW_TOP_UP_STEP)} 단위
        </p>
        {error && <p className="wallet-top-up__error" id="wallet-top-up-error">{error}</p>}
      </div>
      <fieldset className="wallet-top-up__methods">
        <legend>충전 수단</legend>
        {(Object.keys(walletTopUpMethods) as WalletTopUpMethod[]).map((option) => (
          <label key={option}>
            <input type="radio" name="wallet-method" value={option} checked={method === option} onChange={() => setMethod(option)} />
            <span><strong>{walletTopUpMethods[option]}</strong><small>{methodDescriptions[option]}</small></span>
          </label>
        ))}
      </fieldset>
      <button className="my-profile__button my-profile__button--primary" type="submit" disabled={!validAmount || aboveLimit}>
        {validAmount ? `${formatCartPrice(amount)} 충전하기` : '충전하기'}
      </button>
    </form>
  )
}
