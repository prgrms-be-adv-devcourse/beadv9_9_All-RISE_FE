import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

// request-api.test.mjs와 동시에 실행돼서, 같은 Vite 캐시를 만들다 부딪히지 않게 설정 파일을 읽지 않는다.
const vite = await createServer({
  configFile: false,
  envFile: false,
  logLevel: 'silent',
  mode: 'test',
  define: { 'import.meta.env.DEV': 'true' },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null },
})

after(() => vite.close())

const { requestApi } = await vite.ssrLoadModule('/src/api/client.ts')
const { setAuth, setDevUser } = await vite.ssrLoadModule('/src/api/auth.ts')

test('개발 서버에서는 도메인 경로를 내부 프록시로 요청한다', async (context) => {
  const fetchMock = context.mock.method(globalThis, 'fetch', async () => Response.json({ errNo: 0 }))

  await requestApi('/wallet/balance')
  await requestApi('/api/ping?count=1')

  assert.deepEqual(
    fetchMock.mock.calls.map(call => call.arguments[0]),
    ['/__backend/wallet/balance', '/__backend/api/ping?count=1'],
  )
})

async function getSentHeaders(context) {
  context.mock.method(globalThis, 'fetch', async () => Response.json({ errNo: 0 }))
  await requestApi('/api/ping')
  const [, { headers }] = fetch.mock.calls[0].arguments
  return Object.fromEntries(new Headers(headers))
}

test('개발 서버에서는 개발용 회원의 ID와 권한을 보낸다', async (context) => {
  context.after(() => setDevUser(null))
  setDevUser({ userId: 1, role: 'SELLER' })

  assert.deepEqual(await getSentHeaders(context), { 'x-user-id': '1', 'x-user-role': 'SELLER' })
})

test('개발 서버에서도 로그인했으면 토큰만 보낸다', async (context) => {
  context.after(() => {
    setAuth(null)
    setDevUser(null)
  })
  setDevUser({ userId: 1, role: 'BUYER' })
  setAuth({ accessToken: 'test-token', user: { userId: 9, name: '홍길동', role: 'SELLER' } })

  assert.deepEqual(await getSentHeaders(context), { authorization: 'Bearer test-token' })
})
