import { useId, useLayoutEffect, useRef } from 'react'
import type { PropsWithChildren } from 'react'
import './AuthDialog.css'
import './ProfileDialog.css'

type ProfileDialogProps = PropsWithChildren<{
  title: string
  description: string
  onClose: () => void
}>

export default function ProfileDialog({ title, description, onClose, children }: ProfileDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.showModal()
    titleRef.current?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog profile-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <button className="auth-dialog__close" type="button" aria-label="닫기" onClick={onClose}>
        <span aria-hidden="true">×</span>
      </button>
      <div className="auth-dialog__content">
        <h2 ref={titleRef} id={titleId} className="auth-dialog__title" tabIndex={-1}>{title}</h2>
        <p className="auth-form__intro profile-dialog__description" id={descriptionId}>{description}</p>
        {children}
      </div>
    </dialog>
  )
}
