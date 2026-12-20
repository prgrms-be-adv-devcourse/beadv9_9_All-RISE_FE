import { useRef, useState } from 'react'
import type { FormEvent } from 'react'

export default function SignupForm() {
  const confirmationRef = useRef<HTMLInputElement>(null)
  const [passwordMismatch, setPasswordMismatch] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const mismatch = values.get('password') !== values.get('passwordConfirmation')
    setPasswordMismatch(mismatch)
    setSubmitted(!mismatch)

    if (mismatch) confirmationRef.current?.focus()
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <p className="auth-form__intro">이메일과 휴대폰 번호는 계정마다 하나씩만 쓸 수 있습니다.</p>
      <label className="auth-form__field">
        이메일
        <input
          type="email"
          name="email"
          autoComplete="email"
          placeholder="name@example.com"
          aria-describedby="signup-email-help"
          required
        />
        <span className="auth-form__hint" id="signup-email-help">로그인 아이디로 사용합니다.</span>
      </label>
      <div className="auth-form__row">
        <label className="auth-form__field">
          비밀번호
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="8자 이상"
            pattern="(?=.*[A-Za-z])(?=.*[0-9]).{8,}"
            aria-describedby="signup-password-help"
            onChange={() => setPasswordMismatch(false)}
            required
          />
          <span className="auth-form__hint" id="signup-password-help">영문과 숫자 포함 8자 이상</span>
        </label>
        <label className="auth-form__field">
          비밀번호 확인
          <input
            type="password"
            name="passwordConfirmation"
            autoComplete="new-password"
            placeholder="한 번 더 입력"
            ref={confirmationRef}
            aria-invalid={passwordMismatch || undefined}
            aria-describedby={passwordMismatch ? 'signup-password-error' : undefined}
            onChange={() => setPasswordMismatch(false)}
            required
          />
          {passwordMismatch && (
            <span className="auth-form__error" id="signup-password-error" role="alert">비밀번호가 일치하지 않습니다.</span>
          )}
        </label>
      </div>
      <div className="auth-form__row">
        <label className="auth-form__field">
          이름
          <input type="text" name="name" autoComplete="name" placeholder="김민지" aria-describedby="signup-name-help" required />
          <span className="auth-form__hint" id="signup-name-help">티켓에 표시되고 가입 후 바꿀 수 없습니다.</span>
        </label>
        <label className="auth-form__field">
          휴대폰 번호
          <input type="tel" name="phone" autoComplete="tel" placeholder="010-1234-5678" required />
        </label>
      </div>
      <div className="auth-form__agreements">
        <label>
          <input type="checkbox" name="termsAgreed" required />
          <span>이용약관 동의</span>
          <strong>필수</strong>
        </label>
        <label>
          <input type="checkbox" name="minimumAgeConfirmed" required />
          <span>만 14세 이상입니다</span>
          <strong>필수</strong>
        </label>
      </div>
      {submitted && <p className="auth-form__status" role="status">회원가입 연동을 준비 중이에요.</p>}
      <button className="auth-form__submit" type="submit">가입하기</button>
    </form>
  )
}
