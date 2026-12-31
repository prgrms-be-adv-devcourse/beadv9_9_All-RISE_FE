import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const backendUrl = 'https://backend.example.test'

// Use Vite to load the API client with its import.meta.env values.
const vite = await createServer({
  envFile: false,
  logLevel: 'silent',
  mode: 'test',
  define: {
    'import.meta.env.DEV': 'false',
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify(backendUrl + '/'),
  },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null },
})

after(() => vite.close())

const { requestApi, subscribeApiErrors } = await vite.ssrLoadModule('/src/api/client.ts')
const { setAuth, setDevUser } = await vite.ssrLoadModule('/src/api/auth.ts')

const auth = { accessToken: 'test-token', user: { userId: 9, name: '홍길동', role: 'SELLER' } }

function mockResponse(context, body, status = 200) {
  context.mock.method(globalThis, 'fetch', async () => Response.json(body, { status }))
}

async function getSentHeaders(context, options) {
  mockResponse(context, { errNo: 0 })
  await requestApi('/api/ping', options)
  const [, { headers }] = fetch.mock.calls[0].arguments
  return Object.fromEntries(new Headers(headers))
}

function collectFeedback(context) {
  const received = []
  const unsubscribe = subscribeApiErrors(({ severity, message }) => {
    received.push({ severity, message })
  })
  context.after(unsubscribe)
  return received
}

test('백엔드 주소와 도메인 경로로 요청하고 성공 응답 본문을 반환한다', async (context) => {
  const body = { errNo: 0, data: { balance: 10000 } }
  mockResponse(context, body)
  const feedback = collectFeedback(context)

  assert.deepEqual(await requestApi('/wallet/balance'), body)
  assert.equal(fetch.mock.calls[0].arguments[0], backendUrl + '/wallet/balance')
  assert.deepEqual(feedback, [])
})

test('개발 프록시는 백엔드 경로와 쿼리 문자열을 보존한다', () => {
  const proxy = vite.config.server.proxy['/__backend/']
  for (const path of ['/carts/items?cartItemIds=1', '/performances/posters', '/api/ping?count=1']) {
    assert.equal(proxy.rewrite('/__backend' + path), path)
  }
})

test('입력값 오류에는 서버가 보낸 안내 문구를 표시한다', async (context) => {
  const warning = { severity: 'warning', message: 'count는 1 이상이어야 해요.' }
  mockResponse(context, { errNo: 11, errMsg: warning.message }, 400)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping?count=0'), {
    name: 'ApiError',
    errNo: 11,
    httpStatus: 400,
    ...warning,
  })
  assert.deepEqual(feedback, [warning])
})

test('인증 실패 응답에는 서버가 보낸 안내 문구를 표시한다', async (context) => {
  const warning = { severity: 'warning', message: '인증에 실패했어요. 로그인 정보를 확인해 주세요.' }
  mockResponse(context, { errNo: 501, errMsg: warning.message }, 401)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping'), {
    name: 'ApiError',
    errNo: 501,
    httpStatus: 401,
    ...warning,
  })
  assert.deepEqual(feedback, [warning])
})

test('토큰 오류에 서버 문구가 비어 있으면 만료 안내를 표시한다', async (context) => {
  const warning = { severity: 'warning', message: '로그인 시간이 만료됐어요. 다시 로그인해 주세요.' }
  mockResponse(context, { errNo: 1 }, 401)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping'), {
    name: 'ApiError',
    errNo: 1,
    httpStatus: 401,
    ...warning,
  })
  assert.deepEqual(feedback, [warning])
})

test('공통 서버 오류 응답에는 백엔드의 안내 문구를 표시한다', async (context) => {
  const serverError = { severity: 'error', message: '서비스 응답이 지연되고 있어요. 잠시 후 다시 시도해 주세요.' }
  mockResponse(context, { errNo: 500, errMsg: serverError.message }, 500)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping'), {
    name: 'ApiError',
    errNo: 500,
    httpStatus: 500,
    ...serverError,
  })
  assert.deepEqual(feedback, [serverError])
})

test('프록시 오류 응답에는 프론트 기본 안내를 표시한다', async (context) => {
  const fallback = { severity: 'error', message: '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.' }
  context.mock.method(globalThis, 'fetch', async () => new Response('Bad Gateway', { status: 502 }))
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping'), {
    name: 'ApiError',
    httpStatus: 502,
    ...fallback,
  })
  assert.deepEqual(feedback, [fallback])
})

test('알림을 끈 요청은 기본 문구를 담은 예외만 전달한다', async (context) => {
  mockResponse(context, { errNo: 11, errMsg: '  ' }, 400)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping', { showErrorAlert: false }), {
    name: 'ApiError',
    errNo: 11,
    message: '요청 내용을 다시 확인해 주세요.',
  })
  assert.deepEqual(feedback, [])
})

test('로그인하면 토큰과 호출부가 넣은 헤더를 함께 보낸다', async (context) => {
  context.after(() => setAuth(null))
  setAuth(auth)

  assert.deepEqual(
    await getSentHeaders(context, { method: 'POST', headers: { 'Idempotency-Key': 'order-1' } }),
    { authorization: 'Bearer test-token', 'idempotency-key': 'order-1' },
  )
})

test('로그아웃하면 토큰을 보내지 않는다', async (context) => {
  setAuth(auth)
  setAuth(null)

  assert.deepEqual(await getSentHeaders(context), {})
})

test('개발 서버가 아니면 개발용 회원을 보내지 않는다', async (context) => {
  context.after(() => setDevUser(null))
  setDevUser({ userId: 1, role: 'SELLER' })

  assert.deepEqual(await getSentHeaders(context), {})
})
