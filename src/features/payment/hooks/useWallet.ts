import { useCallback, useEffect, useState } from 'react'
import { getWallet } from '../api'
import type { WalletSummary } from '../api'

type WalletState = {
  wallet: WalletSummary | null
  status: 'loading' | 'ready' | 'error'
}

// 예치금 잔액은 서버(GET /wallet)에서 가져온다.
export function useWallet(active: boolean) {
  const [state, setState] = useState<WalletState>({ wallet: null, status: 'loading' })

  const load = useCallback((signal?: AbortSignal) => getWallet(signal).then(
    (wallet) => {
      if (!signal?.aborted) setState({ wallet, status: 'ready' })
    },
    () => {
      if (!signal?.aborted) setState((current) => ({ ...current, status: 'error' }))
    },
  ), [])

  useEffect(() => {
    if (!active) return

    const controller = new AbortController()
    void load(controller.signal)
    return () => controller.abort()
  }, [active, load])

  const refresh = useCallback(() => {
    setState((current) => (current.status === 'error' ? { ...current, status: 'loading' } : current))
    return load()
  }, [load])

  return { ...state, refresh }
}
