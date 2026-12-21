import { useState } from 'react'
import type { FormEvent } from 'react'
import { businessTypeLabels, settlementBanks } from '../data/sellerApplicationPreview'
import type { SellerApplicationDetails } from '../data/sellerApplicationPreview'

type FieldName = Exclude<keyof SellerApplicationDetails, 'businessType' | 'bank'>
type FieldErrors = Partial<Record<FieldName, string>>

type FieldOptions = {
  placeholder?: string
  hint?: string
  type?: 'text' | 'tel' | 'email'
  inputMode?: 'numeric'
}

type SellerApplicationFormProps = {
  previous?: SellerApplicationDetails
  accountHolderError?: string
  onSubmit: (details: SellerApplicationDetails) => boolean
}

export default function SellerApplicationForm({ previous, accountHolderError, onSubmit }: SellerApplicationFormProps) {
  const [errors, setErrors] = useState<FieldErrors>(accountHolderError ? { accountHolder: accountHolderError } : {})
  const [formMessage, setFormMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (field: keyof SellerApplicationDetails) => String(data.get(field) ?? '').trim()
    const details: SellerApplicationDetails = {
      businessType: value('businessType') === 'corporation' ? 'corporation' : 'individual',
      businessName: value('businessName'),
      representative: value('representative'),
      registrationNumber: value('registrationNumber'),
      mailOrderNumber: value('mailOrderNumber'),
      address: value('address'),
      phone: value('phone'),
      email: value('email'),
      bank: value('bank'),
      accountNumber: value('accountNumber'),
      accountHolder: value('accountHolder'),
    }

    if (Object.entries(details).some(([field, input]) => field !== 'mailOrderNumber' && !input)) {
      setFormMessage('필수 정보를 입력해 주세요.')
      return
    }

    const nextErrors: FieldErrors = {}
    const registrationDigits = details.registrationNumber.replaceAll('-', '')
    if (!/^\d{10}$/.test(registrationDigits) && details.registrationNumber !== previous?.registrationNumber) {
      nextErrors.registrationNumber = '사업자등록번호 10자리를 입력해 주세요.'
    }
    if (!/^\d+$/.test(details.accountNumber) && details.accountNumber !== previous?.accountNumber) {
      nextErrors.accountNumber = '계좌번호를 숫자로 입력해 주세요.'
    }

    const holder = details.businessType === 'individual' ? details.representative : details.businessName
    if (details.accountHolder !== holder) {
      nextErrors.accountHolder = details.businessType === 'individual'
        ? '대표자명과 같은 예금주를 입력해 주세요.'
        : '법인명과 같은 예금주를 입력해 주세요.'
    }

    setErrors(nextErrors)
    setFormMessage('')
    const invalidField = Object.keys(nextErrors)[0]
    if (invalidField) {
      const input = event.currentTarget.elements.namedItem(invalidField)
      if (input instanceof HTMLInputElement) input.focus()
      return
    }

    if (!onSubmit(details)) setFormMessage('접수 상태를 확인해 주세요.')
  }

  function field(name: FieldName, label: string, { placeholder, hint, type = 'text', inputMode }: FieldOptions = {}) {
    const id = `seller-${name}`
    const error = errors[name]
    const description = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
    const optional = name === 'mailOrderNumber'

    return (
      <div className="seller-application__field">
        <label htmlFor={id}>{label}{optional && <span> 선택</span>}</label>
        <input
          id={id}
          name={name}
          type={type}
          inputMode={inputMode}
          placeholder={placeholder}
          defaultValue={previous?.[name]}
          required={!optional}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={description || undefined}
          onChange={() => {
            if (error) setErrors((current) => ({ ...current, [name]: undefined }))
          }}
        />
        {hint && <p id={`${id}-hint`}>{hint}</p>}
        {error && <p className="seller-application__error" id={`${id}-error`}>{error}</p>}
      </div>
    )
  }

  return (
    <form className="seller-application__form" onSubmit={handleSubmit}>
      <section className="my-profile__panel seller-application__panel" aria-labelledby="seller-business-title">
        <h2 id="seller-business-title">사업자 정보</h2>
        <fieldset className="seller-application__types">
          <legend>사업자 유형</legend>
          <div className="seller-application__fields">
            {(['individual', 'corporation'] as const).map((businessType) => (
              <label key={businessType}>
                <input
                  type="radio"
                  name="businessType"
                  value={businessType}
                  defaultChecked={(previous?.businessType ?? 'individual') === businessType}
                />
                {businessTypeLabels[businessType]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="seller-application__fields">
          {field('businessName', '상호', { placeholder: '블루웨이브 엔터테인먼트' })}
          {field('representative', '대표자명', { placeholder: '홍길동' })}
          {field('registrationNumber', '사업자등록번호', { placeholder: '000-00-00000', inputMode: 'numeric' })}
          {field('mailOrderNumber', '통신판매업 신고번호', { placeholder: '2026-서울강남-0000' })}
        </div>
        {field('address', '사업장 주소', { placeholder: '서울시 ○○구 ○○로 00' })}
        <div className="seller-application__fields">
          {field('phone', '대표 전화', { placeholder: '02-000-0000', type: 'tel' })}
          {field('email', '문의 이메일', {
            placeholder: 'contact@example.com', type: 'email', hint: '공연 상세에 판매자 문의 이메일로 표시돼요.',
          })}
        </div>
      </section>
      <section className="my-profile__panel seller-application__panel" aria-labelledby="seller-settlement-title">
        <h2 id="seller-settlement-title">정산 계좌</h2>
        <div className="seller-application__fields seller-application__fields--bank">
          <div className="seller-application__field">
            <label htmlFor="seller-bank">은행</label>
            <select id="seller-bank" name="bank" defaultValue={previous?.bank ?? ''} required>
              <option value="">은행 선택</option>
              {settlementBanks.map((bank) => <option key={bank}>{bank}</option>)}
            </select>
          </div>
          {field('accountNumber', '계좌번호', { placeholder: '숫자만 입력', inputMode: 'numeric' })}
          {field('accountHolder', '예금주', { placeholder: '홍길동' })}
        </div>
        <p className="seller-application__help">예금주는 개인사업자면 대표자명, 법인이면 법인명과 같아야 해요.</p>
        {previous && <p className="seller-application__help">사업자등록번호나 계좌번호를 변경할 때는 전체 번호를 입력해 주세요.</p>}
      </section>
      {formMessage && <p className="seller-application__error" role="alert">{formMessage}</p>}
      <button className="my-profile__button my-profile__button--primary seller-application__primary-action" type="submit">
        {previous ? '고쳐서 다시 신청' : '신청서 제출'}
      </button>
    </form>
  )
}
