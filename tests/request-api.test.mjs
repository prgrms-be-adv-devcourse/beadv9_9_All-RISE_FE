import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

// Use Vite to load the API client with its import.meta.env values.
const vite = await createServer({
  envFile: false,
  logLevel: 'silent',
  mode: 'test',
  define: { 'import.meta.env.DEV': 'false' },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null },
})

after(() => vite.close())

const { requestApi, subscribeApiErrors } = await vite.ssrLoadModule('/src/api/client.ts')

function mockResponse(context, body, status = 200) {
  context.mock.method(globalThis, 'fetch', async () => Response.json(body, { status }))
}

function collectFeedback(context) {
  const received = []
  const unsubscribe = subscribeApiErrors(({ severity, message }) => {
    received.push({ severity, message })
  })
  context.after(unsubscribe)
  return received
}

test('성공하면 응답 본문을 반환한다', async (context) => {
  const body = { errNo: 0, data: { pong: true } }
  mockResponse(context, body)
  const feedback = collectFeedback(context)

  assert.deepEqual(await requestApi('/api/ping'), body)
  assert.deepEqual(feedback, [])
})

test('입력값 오류는 한국어 경고를 전달한다', async (context) => {
  const warning = { severity: 'warning', message: '입력한 내용을 확인해 주세요.' }
  mockResponse(context, { errNo: 11, errMsg: 'REQUEST_PARAMETER_ERROR' }, 400)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping'), {
    name: 'ApiError',
    errNo: 11,
    httpStatus: 400,
    ...warning,
  })
  assert.deepEqual(feedback, [warning])
})

test('HTTP 500은 응답 본문의 오류 코드보다 우선한다', async (context) => {
  const serverError = {
    severity: 'error',
    message: '서비스에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
  }
  mockResponse(context, { errNo: 11 }, 500)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping'), {
    name: 'ApiError',
    httpStatus: 500,
    ...serverError,
  })
  assert.deepEqual(feedback, [serverError])
})

test('알림을 끈 요청은 예외만 전달한다', async (context) => {
  mockResponse(context, { errNo: 11 }, 400)
  const feedback = collectFeedback(context)

  await assert.rejects(requestApi('/api/ping', { showErrorAlert: false }), {
    name: 'ApiError',
    errNo: 11,
  })
  assert.deepEqual(feedback, [])
})
