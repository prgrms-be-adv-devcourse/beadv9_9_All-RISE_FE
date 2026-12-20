import { useRef, useState } from 'react'
import type { FormEvent } from 'react'

type PasswordChangeFormProps = {
  onClose: () => void
  onComplete: () => void
}

export default function PasswordChangeForm({ onClose, onComplete }: PasswordChangeFormProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [attempted, setAttempted] = useState(false)
  const newPasswordRef = useRef<HTMLInputElement>(null)
  const confirmationRef = useRef<HTMLInputElement>(null)

  const requirements = [
    { label: '8자 이상', met: newPassword.length >= 8 },
    { label: '영문 포함', met: /[a-z]/i.test(newPassword) },
    { label: '숫자 포함', met: /\d/.test(newPassword) },
    {
      label: '현재 비밀번호와 다름',
      met: Boolean(currentPassword && newPassword && currentPassword !== newPassword),
    },
  ]
  const meetsRequirements = requirements.every(({ met }) => met)
  const confirmationMatches = newPassword !== '' && confirmation === newPassword
  const hasConfirmation = confirmation !== ''
  const showRequirementError = attempted && !meetsRequirements

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAttempted(true)

    if (!meetsRequirements) {
      newPasswordRef.current?.focus()
      return
    }

    if (!confirmationMatches) {
      confirmationRef.current?.focus()
      return
    }

    onComplete()
  }

  return (
    <form className="auth-form" method="post" onSubmit={handleSubmit}>
      <label className="auth-form__field">
        현재 비밀번호
        <input
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
        />
      </label>

      <div className="auth-form__field">
        <label htmlFor="profile-password-new">새 비밀번호</label>
        <input
          id="profile-password-new"
          name="newPassword"
          ref={newPasswordRef}
          type="password"
          autoComplete="new-password"
          value={newPassword}
          aria-invalid={showRequirementError || undefined}
          aria-describedby="profile-password-requirements"
          onChange={(event) => setNewPassword(event.target.value)}
          required
        />
        <ul className="profile-dialog__requirements" id="profile-password-requirements">
          {requirements.map(({ label, met }) => (
            <li key={label} data-status={met ? 'available' : attempted ? 'invalid' : 'idle'}>
              <span>{met ? '✓' : '○'}</span> {label}
            </li>
          ))}
        </ul>
        {showRequirementError && (
          <p className="auth-form__error" role="alert">새 비밀번호 조건을 확인해 주세요.</p>
        )}
      </div>

      <div className="auth-form__field">
        <label htmlFor="profile-password-confirmation">새 비밀번호 확인</label>
        <input
          id="profile-password-confirmation"
          name="passwordConfirmation"
          ref={confirmationRef}
          type="password"
          autoComplete="new-password"
          value={confirmation}
          aria-invalid={(hasConfirmation && !confirmationMatches) || undefined}
          aria-describedby="profile-password-confirmation-help"
          onChange={(event) => setConfirmation(event.target.value)}
          required
        />
        <div
          id="profile-password-confirmation-help"
          className="auth-form__hint profile-dialog__feedback"
          role="status"
          data-status={confirmationMatches ? 'available' : 'invalid'}
        >
          {hasConfirmation && (confirmationMatches ? '✓ 새 비밀번호와 같습니다.' : '새 비밀번호가 일치하지 않습니다.')}
        </div>
      </div>

      <p className="profile-dialog__password-note">
        비밀번호가 변경되면 <strong>이 기기를 제외한 다른 기기에서 로그아웃</strong>됩니다.
      </p>

      <div className="profile-dialog__actions">
        <button className="profile-dialog__secondary" type="button" onClick={onClose}>취소</button>
        <button className="auth-form__submit" type="submit">비밀번호 변경</button>
      </div>
    </form>
  )
}
