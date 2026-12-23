import assert from 'node:assert/strict'
import test from 'node:test'
import {
  adConsentGranted,
  consentRequired,
  normalizeCountry,
  parseConsentChoice,
  readCookieValue,
  sharedCookieDomain,
} from './consent-rules.ts'
import {
  ATTRIBUTION_TTL_MS,
  activeAttribution,
  attributionFromUrl,
  buildSignupAttribution,
  forwardedAdParams,
  mergeAttribution,
  parseStoredAttribution,
  resolveSignupIntent,
} from './attribution-core.ts'
import { pixelProductsForPath, pixelProductsForRoute } from './pixel-routing.ts'
import { META_PIXEL_IDS, metaEventName } from './meta-events.ts'
import { gaEventName } from './ga-events.ts'

const NOW = 1_800_000_000_000

test('consent is required in the EU, EEA, UK, Switzerland and for unknown countries', () => {
  for (const code of ['DE', 'fr', 'GB', 'CH', 'NO', 'XX', 'T1']) {
    assert.equal(consentRequired(code), true, code)
  }
  for (const code of ['US', 'PH', 'CA', 'AU', null, '', 'not-a-code']) {
    assert.equal(consentRequired(code), false, String(code))
  }
})

test('a stored choice wins over the country default', () => {
  assert.equal(adConsentGranted(null, 'US'), true)
  assert.equal(adConsentGranted(null, 'DE'), false)
  assert.equal(adConsentGranted('granted', 'DE'), true)
  assert.equal(adConsentGranted('denied', 'US'), false)
  assert.equal(parseConsentChoice('granted'), 'granted')
  assert.equal(parseConsentChoice('yes'), null)
  assert.equal(normalizeCountry(' de '), 'DE')
})

test('cookies are read by name and shared across calorieapi.com subdomains', () => {
  const header = 'a=1; __oppref=gAAA%3Dclick; cookie_consent=granted'
  assert.equal(readCookieValue(header, '__oppref'), 'gAAA=click')
  assert.equal(readCookieValue(header, 'cookie_consent'), 'granted')
  assert.equal(readCookieValue(header, 'missing'), null)
  assert.equal(sharedCookieDomain('landing.calorieapi.com'), '.calorieapi.com')
  assert.equal(sharedCookieDomain('calorieapi.com'), '.calorieapi.com')
  assert.equal(sharedCookieDomain('localhost'), null)
})

test('only ad links are captured, with the click id and UTM tags', () => {
  assert.equal(attributionFromUrl('https://calorieapi.com/pricing', NOW), null)
  const found = attributionFromUrl(
    'https://landing.calorieapi.com/?oppref=gAAAclick&utm_source=chatgpt&utm_campaign=api&other=1',
    NOW
  )
  assert.deepEqual(found, {
    captured_at: NOW,
    oppref: 'gAAAclick',
    utm_source: 'chatgpt',
    utm_campaign: 'api',
    landing_url: 'https://landing.calorieapi.com/',
  })
})

test('stored attribution expires after 30 days and a new ad click replaces it', () => {
  const old = { captured_at: NOW - ATTRIBUTION_TTL_MS - 1, oppref: 'old' }
  const recent = { captured_at: NOW - 1000, oppref: 'recent' }
  assert.equal(activeAttribution(old, NOW), null)
  assert.equal(activeAttribution(recent, NOW), recent)
  const fresh = { captured_at: NOW, oppref: 'new' }
  assert.equal(mergeAttribution(recent, fresh, NOW), fresh)
  assert.equal(mergeAttribution(recent, null, NOW), recent)
  assert.equal(parseStoredAttribution('not json'), null)
  assert.deepEqual(parseStoredAttribution(JSON.stringify(recent)), recent)
})

test('sign-up intent is MCP only when the visitor came from an MCP page', () => {
  assert.equal(resolveSignupIntent(null, null), 'api')
  assert.equal(resolveSignupIntent('mcp', null), 'mcp')
  assert.equal(resolveSignupIntent(null, '/mcp/pricing'), 'mcp')
  assert.equal(resolveSignupIntent(null, '/dashboard/api-keys?mcp=connected'), 'mcp')
  assert.equal(resolveSignupIntent(null, '/dashboard'), 'api')
})

test('sign-up attribution prefers the pixel cookie and sends nothing personal without consent', () => {
  const stored = { captured_at: NOW, oppref: 'from-url', utm_source: 'chatgpt', landing_url: 'https://landing.calorieapi.com/' }
  const granted = buildSignupAttribution({
    stored,
    cookieOppref: 'from-cookie',
    cookieObref: 'browser',
    intent: 'api',
    nextPath: null,
    adConsent: true,
  })
  assert.deepEqual(granted, {
    intent: 'api',
    ad_consent: true,
    oppref: 'from-cookie',
    obref: 'browser',
    utm_source: 'chatgpt',
    landing_url: 'https://landing.calorieapi.com/',
  })
  const denied = buildSignupAttribution({
    stored,
    cookieOppref: 'from-cookie',
    cookieObref: 'browser',
    intent: 'mcp',
    nextPath: '/mcp/pricing',
    adConsent: false,
  })
  assert.deepEqual(denied, { intent: 'mcp', ad_consent: false, next_path: '/mcp/pricing' })
})

test('the landing CTA forwards only the click id and UTM tags', () => {
  assert.equal(
    forwardedAdParams('?oppref=abc&utm_source=chatgpt&ref=x&utm_term='),
    'oppref=abc&utm_source=chatgpt'
  )
  assert.equal(forwardedAdParams(''), '')
})

test('each page loads only its product pixel and never the dashboard', () => {
  assert.deepEqual(pixelProductsForPath('/'), ['calorie_api'])
  assert.deepEqual(pixelProductsForPath('/lp/calorie-api'), ['calorie_api'])
  assert.deepEqual(pixelProductsForPath('/pricing'), ['calorie_api'])
  assert.deepEqual(pixelProductsForPath('/mcp'), ['calorie_mcp'])
  assert.deepEqual(pixelProductsForPath('/mcp/started'), ['calorie_mcp'])
  assert.deepEqual(pixelProductsForPath('/docs/mcp/setup'), ['calorie_mcp'])
  assert.deepEqual(pixelProductsForPath('/auth/register'), ['calorie_api', 'calorie_mcp'])
  assert.deepEqual(pixelProductsForPath('/checkout/welcome'), ['calorie_api', 'calorie_mcp'])
  for (const path of ['/dashboard', '/dashboard/api-keys', '/admin/users', '/checkout', '/checkout/start', '/oauth/consent', '/team/join']) {
    assert.deepEqual(pixelProductsForPath(path), [], path)
  }
  assert.deepEqual(pixelProductsForPath('/mcpx'), ['calorie_api'])
})

test('the MCP started page counts a trial only for a real trial checkout', async () => {
  const { mcpStartedConversion } = await import('./mcp-started.ts')
  assert.deepEqual(mcpStartedConversion('?session_id=cs_test_a1B2c3D4e5&trial=1'), {
    eventId: 'mcp-trial-cs_test_a1B2c3D4e5',
  })
  assert.equal(mcpStartedConversion('?session_id=cs_test_a1B2c3D4e5'), null)
  assert.equal(mcpStartedConversion('?session_id={CHECKOUT_SESSION_ID}&trial=1'), null)
  assert.equal(mcpStartedConversion('?session_id=evil&trial=1'), null)
})

test('landing pages pick their pixel from the rendered route, not the browser path', () => {
  assert.deepEqual(pixelProductsForRoute('/', ['lp', 'calorie-mcp']), ['calorie_mcp'])
  assert.deepEqual(pixelProductsForRoute('/', ['lp', 'calorie-api']), ['calorie_api'])
  assert.deepEqual(pixelProductsForRoute('/', ['lp', 'unknown']), [])
  assert.deepEqual(pixelProductsForRoute('/dashboard', ['dashboard']), [])
  assert.deepEqual(pixelProductsForRoute('/mcp', ['mcp']), ['calorie_mcp'])
})

test('Meta click ids are captured, forwarded and sent only with consent', () => {
  const stored = attributionFromUrl('https://landing.calorieapi.com/?fbclid=AbC123&x=1', NOW)
  assert.equal(stored.fbclid, 'AbC123')
  assert.equal(forwardedAdParams('?fbclid=AbC123&ref=x'), 'fbclid=AbC123')
  const base = { cookieOppref: null, cookieObref: null, intent: 'mcp', nextPath: null }
  const fromClick = buildSignupAttribution({ ...base, stored, adConsent: true })
  assert.equal(fromClick.fbc, `fb.1.${NOW}.AbC123`)
  const fromCookies = buildSignupAttribution({
    ...base,
    stored,
    adConsent: true,
    cookieFbc: 'fb.1.1.cookie',
    cookieFbp: 'fb.1.1.browser',
  })
  assert.equal(fromCookies.fbc, 'fb.1.1.cookie')
  assert.equal(fromCookies.fbp, 'fb.1.1.browser')
  const refused = buildSignupAttribution({ ...base, stored, adConsent: false, cookieFbc: 'x', cookieFbp: 'y' })
  assert.equal(refused.fbc, undefined)
  assert.equal(refused.fbp, undefined)
})

test('each product has its own Meta pixel and events map to Meta names', () => {
  assert.equal(META_PIXEL_IDS.calorie_api, '1163324809767200')
  assert.equal(META_PIXEL_IDS.calorie_mcp, '2388253151935946')
  assert.equal(metaEventName('calorie_mcp', 'trial_started'), 'StartTrial')
  assert.equal(metaEventName('calorie_api', 'trial_started'), 'CompleteRegistration')
  assert.equal(metaEventName('calorie_api', 'order_created'), 'Purchase')
  assert.deepEqual(pixelProductsForRoute('/plans', ['lp', 'calorie-api', 'plans']), ['calorie_api'])
  assert.deepEqual(pixelProductsForPath('/checkout/start'), [])
})

test('Google Analytics tells an API sign-up apart from a Calorie MCP trial', () => {
  assert.equal(gaEventName('calorie_api', 'trial_started'), 'sign_up')
  assert.equal(gaEventName('calorie_mcp', 'trial_started'), 'start_trial')
  assert.equal(gaEventName('calorie_api', 'order_created'), null)
})
