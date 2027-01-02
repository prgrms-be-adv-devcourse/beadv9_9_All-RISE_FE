import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

// Use Vite to load the TypeScript policy module, as the API client tests do.
const vite = await createServer({
  envFile: false,
  logLevel: 'silent',
  mode: 'test',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null },
})

after(() => vite.close())

const { getChargeAmountError, parseChargeAmount } = await vite.ssrLoadModule('/src/features/payment/walletChargePolicy.ts')

const enough = 1_000_000

test('충전 금액 입력값을 숫자로 바꾼다', () => {
  assert.equal(parseChargeAmount('50,000'), 50_000)
  assert.equal(parseChargeAmount(' 10000 '), 10_000)
  assert.equal(parseChargeAmount(''), null)
  assert.equal(parseChargeAmount('5만'), null)
  assert.equal(parseChargeAmount('-10000'), null)
})

test('규칙에 맞는 금액은 충전할 수 있다', () => {
  assert.equal(getChargeAmountError(10_000, enough), undefined)
  assert.equal(getChargeAmountError(300_000, enough), undefined)
  assert.equal(getChargeAmountError(123_000, enough), undefined)
})

test('최소 금액보다 적으면 충전할 수 없다', () => {
  assert.equal(getChargeAmountError(9_000, enough), '10,000원부터 충전할 수 있습니다.')
})

test('1회 최대 금액을 넘으면 충전할 수 없다', () => {
  assert.equal(getChargeAmountError(301_000, enough), '1회 최대 300,000원까지 충전할 수 있습니다.')
})

test('1,000원 단위가 아니면 충전할 수 없다', () => {
  assert.equal(getChargeAmountError(10_500, enough), '1,000원 단위로 입력해 주십시오.')
})

test('충전 가능 금액을 넘으면 충전할 수 없다', () => {
  assert.equal(getChargeAmountError(50_000, 40_000), '충전 가능 금액 40,000원을 넘었습니다.')
  assert.equal(getChargeAmountError(40_000, 40_000), undefined)
})

test('숫자가 아니면 안내 문구를 돌려준다', () => {
  assert.equal(getChargeAmountError(null, enough), '충전 금액을 숫자로 입력해 주십시오.')
})
