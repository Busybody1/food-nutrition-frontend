import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildSignupAttribution } from './attribution-core.ts'
import { buildFirstTouch, parseFirstTouch, serializeFirstTouch } from './first-touch-core.ts'

test('an organic visit keeps the page and the referring site, never the query', () => {
  assert.deepEqual(
    buildFirstTouch('https://calorieapi.com/blog/claude-personal-trainer?email=a%40b.co#top', 'https://www.google.com/search?q=secret'),
    {
      landing_host: 'calorieapi.com',
      landing_path: '/blog/claude-personal-trainer',
      paid: false,
      referrer_host: 'google.com',
    }
  )
})

test('a direct visit has no referrer', () => {
  assert.deepEqual(buildFirstTouch('https://calorieapi.com/mcp', ''), {
    landing_host: 'calorieapi.com',
    landing_path: '/mcp',
    paid: false,
  })
})

test('click ids and paid mediums mark the visit as paid without storing them', () => {
  for (const query of ['?oppref=abc', '?fbclid=abc', '?gclid=abc', '?utm_medium=CPC', '?utm_medium=paid_social']) {
    const touch = buildFirstTouch(`https://landing.calorieapi.com/${query}`, 'https://chatgpt.com/')
    assert.equal(touch.paid, true, query)
    assert.equal(JSON.stringify(touch).includes('abc'), false)
  }
  assert.equal(buildFirstTouch('https://calorieapi.com/?utm_medium=email', '').paid, false)
})

test('moving between our own hosts keeps the host where the visit began', () => {
  assert.deepEqual(buildFirstTouch('https://calorieapi.com/auth/register', 'https://mcp.calorieapi.com/'), {
    landing_host: 'mcp.calorieapi.com',
    landing_path: '/',
    paid: false,
  })
  assert.equal(buildFirstTouch('https://calorieapi.com/pricing', 'https://calorieapi.com/docs?x=1').landing_path, '/docs')
})

test('app and broken referrers are ignored', () => {
  assert.equal(buildFirstTouch('https://calorieapi.com/', 'android-app://com.google.android.gm').referrer_host, undefined)
  assert.equal(buildFirstTouch('not a url', ''), null)
})

test('the stored value survives a round trip and rejects junk', () => {
  const touch = buildFirstTouch('https://calorieapi.com/mcp', 'https://chatgpt.com/')
  assert.deepEqual(parseFirstTouch(decodeURIComponent(serializeFirstTouch(touch))), touch)
  for (const raw of [null, '', 'nope', '[]', '{"landing_path":"/"}']) assert.equal(parseFirstTouch(raw), null)
})

test('sign-up sends the first page with or without ad consent', () => {
  const base = { stored: null, cookieOppref: 'x', cookieObref: null, intent: 'mcp', nextPath: null }
  const firstTouch = buildFirstTouch('https://calorieapi.com/mcp', 'https://www.google.com/')
  assert.deepEqual(buildSignupAttribution({ ...base, adConsent: false, firstTouch }), {
    intent: 'mcp',
    ad_consent: false,
    first_touch: firstTouch,
  })
  assert.deepEqual(buildSignupAttribution({ ...base, adConsent: true, firstTouch }).first_touch, firstTouch)
  assert.equal('first_touch' in buildSignupAttribution({ ...base, adConsent: false, firstTouch: null }), false)
})

test('the first-touch cookie is only written with consent and is in the cookie policy', () => {
  const source = readFileSync(new URL('./first-touch.ts', import.meta.url), 'utf8')
  assert.match(source, /if \(!consent\) \{\s+if \(browserCookie\(FIRST_TOUCH_COOKIE\) !== null\) writeCookie\('', 0\)/)
  const policy = readFileSync(new URL('../../content/legal/cookies.ts', import.meta.url), 'utf8')
  assert.match(policy, /cal_ft/)
})
