import { useLayoutEffect, useRef } from 'react'
import './AuthDialog.css'

type SellerRegistrationPreviewProps = {
  onClose: () => void
  onComplete: () => void
}

export default function SellerRegistrationPreview({ onClose, onComplete }: SellerRegistrationPreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby="seller-registration-preview-title"
      aria-describedby="seller-registration-preview-description"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <button className="auth-dialog__close" type="button" aria-label="닫기" onClick={onClose}>
        <span aria-hidden="true">×</span>
      </button>
      <div className="auth-dialog__content">
        <h2 id="seller-registration-preview-title" className="auth-dialog__title">판매자 등록 신청</h2>
        <div className="auth-form">
          <p id="seller-registration-preview-description" className="auth-form__intro">
            예시 계정으로 판매자 등록이 완료된 뒤의 메뉴를 확인할 수 있어요.
          </p>
          <button className="auth-form__submit" type="button" onClick={onComplete}>신청 완료 테스트</button>
        </div>
      </div>
    </dialog>
  )
}
