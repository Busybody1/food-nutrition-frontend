import assert from 'node:assert/strict'
import test from 'node:test'
import {
  checkoutCancelUrl,
  cleanEmailCode,
  emailToVerify,
  isSecureCheckoutUrl,
  parsePendingVerify,
  parseCheckoutStart,
  welcomeConversions,
  welcomeDestination,
  welcomeSessionId,
} from './guest-checkout.ts'

test('start links name the MCP plan or an API plan id', () => {
  assert.deepEqual(parseCheckoutStart('?product=mcp&interval=year'), { product: 'mcp', interval: 'year' })
  assert.deepEqual(parseCheckoutStart('product=mcp'), { product: 'mcp', interval: 'month' })
  assert.deepEqual(parseCheckoutStart('?plan_id=3&interval=month&oppref=x'), { product: 'api', planId: 3, interval: 'month' })
  assert.deepEqual(parseCheckoutStart('?plan_id=3&interval=weekly'), { product: 'api', planId: 3, interval: 'month' })
  assert.equal(parseCheckoutStart('?plan_id=abc'), null)
  assert.equal(parseCheckoutStart('?plan_id=0'), null)
  assert.equal(parseCheckoutStart(''), null)
})

test('cancel goes back to the page that sent the visitor, if it is ours', () => {
  const mcp = { product: 'mcp', interval: 'month' }
  const api = { product: 'api', planId: 3, interval: 'month' }
  const origin = 'https://calorieapi.com'
  assert.equal(checkoutCancelUrl('https://mcp.calorieapi.com/?utm_source=openai', origin, mcp), 'https://mcp.calorieapi.com/?utm_source=openai')
  assert.equal(checkoutCancelUrl('https://landing.calorieapi.com/', origin, api), 'https://landing.calorieapi.com/')
  assert.equal(checkoutCancelUrl('https://evil.example/', origin, mcp), 'https://calorieapi.com/mcp/pricing')
  assert.equal(checkoutCancelUrl('http://calorieapi.com/', origin, api), 'https://calorieapi.com/pricing')
  assert.equal(checkoutCancelUrl('https://calorieapi.com/checkout/start?product=mcp', origin, mcp), 'https://calorieapi.com/mcp/pricing')
  assert.equal(checkoutCancelUrl('', origin, api), 'https://calorieapi.com/pricing')
  assert.equal(checkoutCancelUrl('not a url', origin, api), 'https://calorieapi.com/pricing')
})

test('only https checkout URLs are followed', () => {
  assert.equal(isSecureCheckoutUrl('https://checkout.stripe.com/c/pay/cs_test_1'), true)
  assert.equal(isSecureCheckoutUrl('http://checkout.stripe.com/c/pay/cs_test_1'), false)
  assert.equal(isSecureCheckoutUrl('javascript:alert(1)'), false)
  assert.equal(isSecureCheckoutUrl('https://user:pass@checkout.stripe.com/'), false)
  assert.equal(isSecureCheckoutUrl(''), false)
})

test('the welcome page only accepts real checkout session ids', () => {
  assert.equal(welcomeSessionId('?session_id=cs_test_a1B2c3D4e5'), 'cs_test_a1B2c3D4e5')
  assert.equal(welcomeSessionId('?session_id={CHECKOUT_SESSION_ID}'), null)
  assert.equal(welcomeSessionId('?session_id=cs_test_a1/../x'), null)
  assert.equal(welcomeSessionId(''), null)
})

test('MCP buyers land on setup, API buyers on their keys', () => {
  assert.equal(welcomeDestination('calorie_mcp'), '/dashboard/api-keys?mcp=connected')
  assert.equal(welcomeDestination('calorie_api'), '/dashboard/api-keys')
  assert.equal(welcomeDestination(null), '/dashboard/api-keys')
})

test('browser conversions reuse the server event ids', () => {
  const session = 'cs_test_a1B2c3D4e5'
  const mcp = welcomeConversions({ status: 'signed_in', product: 'calorie_mcp', trial: true, new_account: true, user: { id: 5 } }, session)
  assert.deepEqual(mcp.map((item) => item.eventId), ['mcp-trial-cs_test_a1B2c3D4e5'])
  const mcpByEmail = welcomeConversions({ status: 'check_email', product: 'calorie_mcp', trial: true }, session)
  assert.equal(mcpByEmail.length, 1)
  const api = welcomeConversions({ status: 'signed_in', product: 'calorie_api', trial: false, new_account: true, user: { id: 77 } }, session)
  assert.deepEqual(api.map((item) => [item.product, item.eventId]), [['calorie_api', 'api-signup-77']])
  assert.deepEqual(welcomeConversions({ status: 'log_in', product: 'calorie_api', new_account: false }, session), [])
  assert.deepEqual(welcomeConversions({ status: 'pending', product: 'calorie_mcp', trial: true }, session), [])
})

test('new API buyers confirm their email before the dashboard', () => {
  const signedIn = { status: 'signed_in', product: 'calorie_api', access_token: 't' }
  assert.equal(emailToVerify({ ...signedIn, user: { id: 5, email: 'dev@example.com', email_verified: false } }), 'dev@example.com')
  assert.equal(emailToVerify({ ...signedIn, user: { id: 5, email: 'dev@example.com', email_verified: true } }), null)
  assert.equal(emailToVerify({ ...signedIn, user: { id: 5, email: 'dev@example.com' } }), null)
  assert.equal(emailToVerify({ ...signedIn, user: { id: 5, email: '', email_verified: false } }), null)
  assert.equal(emailToVerify({ ...signedIn, product: 'calorie_mcp', user: { id: 5, email: 'dev@example.com', email_verified: false } }), null)
  assert.equal(emailToVerify({ status: 'check_email', product: 'calorie_api', user: { id: 5, email: 'dev@example.com', email_verified: false } }), null)
})

test('the code box keeps six digits only', () => {
  assert.equal(cleanEmailCode('48 29 15'), '482915')
  assert.equal(cleanEmailCode('4829151234'), '482915')
  assert.equal(cleanEmailCode('abc'), '')
})

test('a saved code step only resumes to a known page', () => {
  assert.deepEqual(parsePendingVerify(JSON.stringify({ email: 'dev@example.com', destination: '/dashboard/api-keys' })), {
    email: 'dev@example.com',
    destination: '/dashboard/api-keys',
  })
  assert.equal(parsePendingVerify(JSON.stringify({ email: 'dev@example.com', destination: 'https://evil.example/' })), null)
  assert.equal(parsePendingVerify(JSON.stringify({ destination: '/dashboard/api-keys' })), null)
  assert.equal(parsePendingVerify('not json'), null)
  assert.equal(parsePendingVerify(null), null)
})
