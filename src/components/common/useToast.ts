import { createContext, useContext } from 'react'

export type ToastStatus = 'info' | 'success' | 'warning' | 'error'

export type AlertOptions = {
  title: string
  message?: string
  status?: ToastStatus
}

type ToastControls = {
  showAlert: (options: AlertOptions) => Promise<void>
}

export const ToastContext = createContext<ToastControls | null>(null)

export function useToast() {
  const controls = useContext(ToastContext)

  if (!controls) {
    throw new Error('useToast은 ToastProvider 안에서 사용해야 합니다.')
  }

  return controls
}
