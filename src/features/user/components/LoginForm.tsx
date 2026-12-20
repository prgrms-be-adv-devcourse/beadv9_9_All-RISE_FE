import { useState } from 'react'

export default function LoginForm() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <form
      className="auth-form"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
      }}
    >
      <p className="auth-form__intro">예매, 장바구니, 교환은 로그인 후 이용할 수 있습니다.</p>
      <label className="auth-form__field">
        이메일
        <input type="email" name="email" autoComplete="username" placeholder="name@example.com" required />
      </label>
      <label className="auth-form__field">
        비밀번호
        <input type="password" name="password" autoComplete="current-password" placeholder="비밀번호 입력" required />
      </label>
      {submitted && <p className="auth-form__status" role="status">로그인 연동을 준비 중이에요.</p>}
      <button className="auth-form__submit" type="submit">로그인</button>
    </form>
  )
}
