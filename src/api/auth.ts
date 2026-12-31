export type UserRole = 'BUYER' | 'SELLER' | 'ADMIN'

export type Auth = {
  accessToken: string
  user: {
    userId: number
    name: string
    role: UserRole
  }
}

type DevUser = {
  userId: number
  role: UserRole
}

// 토큰은 메모리에만 둔다. 브라우저 저장소에 넣지 않는다. (서비스 정책 회원 1)
let auth: Auth | null = null

// TODO: 로그인 API를 연결하면 개발용 회원과 X-User-* 헤더를 지운다.
let devUser: DevUser | null = null

const authListeners = new Set<() => void>()

export function getAuth(): Auth | null {
  return auth
}

export function setAuth(next: Auth | null) {
  auth = next
  authListeners.forEach((listener) => listener())
}

export function subscribeAuth(listener: () => void): () => void {
  authListeners.add(listener)

  return () => {
    authListeners.delete(listener)
  }
}

export function setDevUser(next: DevUser | null) {
  devUser = next
}

export function getAuthHeaders(): Record<string, string> {
  if (auth) return { Authorization: `Bearer ${auth.accessToken}` }
  if (import.meta.env.DEV && devUser) {
    return { 'X-User-Id': String(devUser.userId), 'X-User-Role': devUser.role }
  }
  return {}
}
