import { useEffect, useState } from 'react'
import { useLocation, useMatch } from 'react-router'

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

  if (entryRole && session.entryKey !== key) {
    setSession({ role: entryRole, entryKey: key })
  }

  useEffect(() => {
    if (demoPreviewEnabled) savePreviewRole(session.role)
  }, [session.role])

  return {
    role: queryRole ?? entryRole ?? session.role,
    reset: () => {
      setSession((current) => ({ ...current, role: null }))
      if (demoPreviewEnabled) savePreviewRole(null)
    },
  }
}
