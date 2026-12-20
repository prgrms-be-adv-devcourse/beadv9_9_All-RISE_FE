import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { formatProfileDateTime } from '@/features/user/hooks/useProfilePreview'
import type { ProfilePreview, ProfileUpdate } from '@/features/user/hooks/useProfilePreview'

type ProfileEditFormProps = {
  details: ProfilePreview['details']
  onClose: () => void
  onSave: (update: ProfileUpdate) => void
}

const phoneMessages = {
  idle: '010으로 시작하는 휴대폰 번호를 입력해 주세요.',
  available: '미리보기에서 사용할 수 있는 번호입니다.',
  invalid: '010-1234-5678 형식의 휴대폰 번호를 입력해 주세요.',
  unchecked: '변경한 휴대폰 번호의 중복 확인을 해 주세요.',
}

function formatMobilePhone(value: string) {
  const digits = value.replace(/[\s-]/g, '')
  if (!/^010\d{8}$/.test(digits)) return null

  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
}

export default function ProfileEditForm({ details, onClose, onSave }: ProfileEditFormProps) {
  const [phone, setPhone] = useState(details.phone)
  const [marketingOptIn, setMarketingOptIn] = useState(details.marketingOptIn)
  const [phoneStatus, setPhoneStatus] = useState<keyof typeof phoneMessages>('idle')
  const phoneRef = useRef<HTMLInputElement>(null)
  const checkRef = useRef<HTMLButtonElement>(null)

  function checkPhone() {
    if (!formatMobilePhone(phone)) {
      setPhoneStatus('invalid')
      phoneRef.current?.focus()
      return
    }

    setPhoneStatus('available')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formattedPhone = formatMobilePhone(phone)

    if (!formattedPhone) {
      setPhoneStatus('invalid')
      phoneRef.current?.focus()
      return
    }

    if (formattedPhone !== details.phone && phoneStatus !== 'available') {
      setPhoneStatus('unchecked')
      checkRef.current?.focus()
      return
    }

    onSave({ phone: formattedPhone, marketingOptIn })
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-form__field">
        <label htmlFor="profile-edit-email">이메일</label>
        <input id="profile-edit-email" type="email" value={details.email} readOnly aria-describedby="profile-email-help" />
        <span className="auth-form__hint" id="profile-email-help">로그인 아이디라 바꿀 수 없습니다.</span>
      </div>

      <div className="auth-form__field">
        <label htmlFor="profile-edit-name">이름</label>
        <input id="profile-edit-name" type="text" value={details.name} readOnly aria-describedby="profile-name-help" />
        <span className="auth-form__hint" id="profile-name-help">티켓에 표시되는 이름이라 바꿀 수 없습니다.</span>
      </div>

      <div className="auth-form__field">
        <label htmlFor="profile-edit-phone">휴대폰 번호</label>
        <div className="profile-dialog__phone">
          <input
            id="profile-edit-phone"
            ref={phoneRef}
            type="tel"
            autoComplete="tel"
            value={phone}
            aria-invalid={phoneStatus === 'invalid' || undefined}
            aria-describedby="profile-phone-status"
            required
            onChange={(event) => {
              setPhone(event.target.value)
              setPhoneStatus('idle')
            }}
          />
          <button className="profile-dialog__secondary" type="button" ref={checkRef} onClick={checkPhone}>
            중복 확인
          </button>
        </div>
        <div className="auth-form__hint profile-dialog__feedback" id="profile-phone-status" role="status" data-status={phoneStatus}>
          {phoneStatus === 'available' && <span aria-hidden="true">✓ </span>}
          {phoneMessages[phoneStatus]}
        </div>
      </div>

      <div className="profile-dialog__consent">
        <p><strong>마케팅 정보 수신</strong> <span className="auth-form__hint">(선택)</span></p>
        <label htmlFor="profile-edit-marketing">
          <input
            id="profile-edit-marketing"
            type="checkbox"
            checked={marketingOptIn}
            aria-describedby="profile-marketing-help"
            onChange={(event) => setMarketingOptIn(event.target.checked)}
          />
          공연 소식·할인 혜택을 이메일·문자로 받겠습니다
        </label>
        <p className="auth-form__hint" id="profile-marketing-help">
          바꾸면 변경 시각이 저장됩니다 · 마지막 변경 {formatProfileDateTime(details.marketingChangedAt)}
        </p>
      </div>

      <div className="profile-dialog__actions">
        <button className="profile-dialog__secondary" type="button" onClick={onClose}>취소</button>
        <button className="auth-form__submit" type="submit">저장</button>
      </div>
    </form>
  )
}
