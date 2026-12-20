import { useLayoutEffect, useRef } from 'react'
import LoginForm from './LoginForm'
import SignupForm from './SignupForm'
import './AuthDialog.css'

export type AuthMode = 'login' | 'signup'

type AuthDialogProps = {
  mode: AuthMode | null
  onModeChange: (mode: AuthMode | null) => void
}

export default function AuthDialog({ mode, onModeChange }: AuthDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const signingUp = mode === 'signup'

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (mode === null) {
      if (dialog.open) dialog.close()
      return
    }

    if (!dialog.open) dialog.showModal()
    if (contentRef.current) contentRef.current.scrollTop = 0
    titleRef.current?.focus()
  }, [mode])

  return (
    <dialog
      ref={dialogRef}
      className={signingUp ? 'auth-dialog auth-dialog--signup' : 'auth-dialog'}
      aria-labelledby="auth-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onModeChange(null)
      }}
    >
      <button className="auth-dialog__close" type="button" aria-label="닫기" onClick={() => onModeChange(null)}>
        <span aria-hidden="true">×</span>
      </button>
      <div className="auth-dialog__content" ref={contentRef}>
        <h2 id="auth-dialog-title" className="auth-dialog__title" tabIndex={-1} ref={titleRef}>
          {signingUp ? '회원가입' : '로그인'}
        </h2>
        {mode === 'login' && <LoginForm />}
        {mode === 'signup' && <SignupForm />}
        <p className="auth-dialog__switch">
          {signingUp ? '이미 계정이 있으신가요?' : '아직 회원이 아니신가요?'}
          <button type="button" onClick={() => onModeChange(signingUp ? 'login' : 'signup')}>
            {signingUp ? '로그인' : '회원가입'}
          </button>
        </p>
      </div>
    </dialog>
  )
}
