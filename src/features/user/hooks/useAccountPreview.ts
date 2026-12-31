import { useEffect, useLayoutEffect, useState } from 'react'
import { useLocation, useMatch } from 'react-router'
import { setDevUser } from '@/api/auth'

export const demoPreviewEnabled = import.meta.env.DEV || import.meta.env.MODE === 'demo'

type PreviewRole = 'buyer' | 'seller'

type PreviewSession = {
  role: PreviewRole | null
  entryKey: string | null
}

const previewRoleKey = 'zari-demo-account'

function readPreviewRole(): PreviewRole | null {
  if (!demoPreviewEnabled) return null

  try {
    const role = window.sessionStorage.getItem(previewRoleKey)
    return role === 'buyer' || role === 'seller' ? role : null
  } catch {
    return null
  }
}

function savePreviewRole(role: PreviewRole | null) {
  try {
    if (role) window.sessionStorage.setItem(previewRoleKey, role)
    else window.sessionStorage.removeItem(previewRoleKey)
  } catch {
    // In-memory preview still works if the browser blocks session storage.
  }
}

export function useAccountPreview(searchParams: URLSearchParams) {
  const sellerEntry = useMatch('/seller') !== null
  const { key } = useLocation()
  const [session, setSession] = useState<PreviewSession>(() => ({ role: readPreviewRole(), entryKey: null }))
  const query = demoPreviewEnabled ? searchParams.get('preview') : null
  const queryRole = query === 'account-header-seller' ? 'seller' : query === 'account-header' ? 'buyer' : null
  const entryRole = demoPreviewEnabled && !queryRole && sellerEntry ? 'seller' : null
  const role = queryRole ?? entryRole ?? session.role

  if (entryRole && session.entryKey !== key) {
    setSession({ role: entryRole, entryKey: key })
  }

  useEffect(() => {
    if (demoPreviewEnabled) savePreviewRole(session.role)
  }, [session.role])

  // 자식의 useEffect가 부모보다 먼저 실행돼서, useEffect로 하면 화면의 첫 요청에 헤더가 빠진다.
  useLayoutEffect(() => {
    if (!role) return

    setDevUser({ userId: 1, role: role === 'seller' ? 'SELLER' : 'BUYER' })
    return () => setDevUser(null)
  }, [role])

  return {
    role,
    reset: () => {
      setSession((current) => ({ ...current, role: null }))
      if (demoPreviewEnabled) savePreviewRole(null)
    },
  }
}
