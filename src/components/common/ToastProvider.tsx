import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { createPortal } from 'react-dom'
import { subscribeApiErrors } from '@/api/client'
import { ToastContext } from './useToast'
import type { AlertOptions, ToastStatus } from './useToast'
import './Toast.css'

const ALERT_DURATION_MS = 5_000
const ALERT_EXIT_FALLBACK_MS = 240

const statusMarks: Record<ToastStatus, string> = {
  info: 'i',
  success: '✓',
  warning: '!',
  error: '×',
}

type AlertRequest = {
  id: number
  options: AlertOptions
  resolve: () => void
}

function watchDismissal(panel: HTMLElement, dismiss: () => void) {
  const timer = window.setTimeout(dismiss, ALERT_DURATION_MS)

  function handleOutsideClick(event: MouseEvent) {
    if (event.target instanceof Node && !panel.contains(event.target)) {
      dismiss()
    }
  }

  document.addEventListener('click', handleOutsideClick, true)

  return () => {
    window.clearTimeout(timer)
    document.removeEventListener('click', handleOutsideClick, true)
  }
}

export function ToastProvider({ children }: PropsWithChildren) {
  const [active, setActive] = useState<AlertRequest | null>(null)
  const [isLeaving, setIsLeaving] = useState(false)
  const requestsRef = useRef<AlertRequest[]>([])
  const nextId = useRef(0)
  const mounted = useRef(true)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const requests = requestsRef.current
    mounted.current = true

    return () => {
      mounted.current = false

      // StrictMode에서 효과가 바로 다시 실행되는 경우 대기 요청을 유지합니다.
      queueMicrotask(() => {
        if (mounted.current) return
        for (const request of requests.splice(0)) {
          request.resolve()
        }
      })
    }
  }, [])

  const showAlert = useCallback((options: AlertOptions) => {
    if (!mounted.current) return Promise.resolve()

    return new Promise<void>((resolve) => {
      const requests = requestsRef.current
      const request = { id: nextId.current++, options, resolve }

      requests.push(request)
      if (requests.length === 1) setActive(request)
    })
  }, [])

  const dismiss = useCallback((request: AlertRequest) => {
    const requests = requestsRef.current
    if (requests[0] !== request) return

    requests.shift()
    setIsLeaving(false)
    setActive(requests[0] ?? null)
    request.resolve()
  }, [])

  useEffect(() => {
    if (!active) return

    if (isLeaving) {
      const fallback = window.setTimeout(() => dismiss(active), ALERT_EXIT_FALLBACK_MS)
      return () => window.clearTimeout(fallback)
    }

    const panel = panelRef.current
    if (!panel) return

    return watchDismissal(panel, () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        dismiss(active)
        return
      }

      setIsLeaving(true)
    })
  }, [active, dismiss, isLeaving])

  useEffect(
    () => subscribeApiErrors((error) => {
      void showAlert({
        title: error.severity === 'warning' ? '확인해 주세요' : '요청 실패',
        message: error.message,
        status: error.severity,
      })
    }),
    [showAlert],
  )

  const controls = useMemo(() => ({ showAlert }), [showAlert])
  const status = active?.options.status ?? 'info'
  const alert = active && (
    <div
      key={active.id}
      ref={panelRef}
      className="common-alert"
      data-status={status}
    >
      <span className="common-alert__icon" aria-hidden="true">
        <span className="common-alert__icon-mark">{statusMarks[status]}</span>
      </span>

      <div className="common-alert__copy">
        <p className="common-alert__title">{active.options.title}</p>
        {active.options.message && (
          <p className="common-alert__message">{active.options.message}</p>
        )}
      </div>
    </div>
  )

  return (
    <ToastContext.Provider value={controls}>
      {children}

      {typeof document !== 'undefined' && createPortal(
        <div
          className="common-alert-viewport"
          data-leaving={isLeaving || undefined}
          onTransitionEnd={(event) => {
            if (
              active &&
              isLeaving &&
              event.target === event.currentTarget &&
              event.propertyName === 'opacity'
            ) {
              dismiss(active)
            }
          }}
        >
          <div role="status" aria-atomic="true">
            {status !== 'error' && alert}
          </div>
          <div role="alert" aria-atomic="true">
            {status === 'error' && alert}
          </div>
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}
