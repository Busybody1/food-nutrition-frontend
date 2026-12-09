import assert from 'node:assert/strict'
import test from 'node:test'
import { LANDING_PAGES, getLandingAction, landingHref, landingPageUrl } from './landing-host.ts'

const LANDING_PATH = LANDING_PAGES.landing

const base = {
  search: '',
  protocol: 'http:',
  forwardedProto: 'https',
  canonicalHost: 'calorieapi.com',
}

test('the main site is left to the canonical redirect', () => {
  assert.equal(getLandingAction({ ...base, host: 'calorieapi.com', pathname: '/' }), null)
  assert.equal(getLandingAction({ ...base, host: 'www.calorieapi.com', pathname: '/' }), null)
  assert.equal(getLandingAction({ ...base, canonicalHost: null, host: 'landing.calorieapi.com', pathname: '/' }), null)
})

test('the landing root serves the landing page and keeps the ad parameters', () => {
  assert.deepEqual(
    getLandingAction({ ...base, host: 'landing.calorieapi.com', pathname: '/', search: '?oppref=x' }),
    { type: 'rewrite', pathname: LANDING_PATH }
  )
  assert.deepEqual(
    getLandingAction({ ...base, host: 'LANDING.calorieapi.com:443', pathname: '/' }),
    { type: 'rewrite', pathname: LANDING_PATH }
  )
})

test('the landing host forces https and sends other paths to the main site', () => {
  assert.deepEqual(
    getLandingAction({ ...base, forwardedProto: 'http', host: 'landing.calorieapi.com', pathname: '/', search: '?a=1' }),
    { type: 'redirect', url: 'https://landing.calorieapi.com/?a=1' }
  )
  assert.deepEqual(
    getLandingAction({ ...base, host: 'landing.calorieapi.com', pathname: '/pricing', search: '?utm_source=x' }),
    { type: 'redirect', url: 'https://calorieapi.com/pricing?utm_source=x' }
  )
  assert.deepEqual(
    getLandingAction({ ...base, host: 'landing.calorieapi.com', pathname: LANDING_PATH, search: '?oppref=y' }),
    { type: 'redirect', url: 'https://landing.calorieapi.com/?oppref=y' }
  )
})

test('each landing subdomain maps to its own page and unknown subdomains fall through', () => {
  const pages = { landing: '/lp/calorie-api', mcp: '/lp/calorie-mcp' }
  assert.deepEqual(
    getLandingAction({ ...base, pages, host: 'mcp.calorieapi.com', pathname: '/' }),
    { type: 'rewrite', pathname: '/lp/calorie-mcp' }
  )
  assert.equal(getLandingAction({ ...base, pages, host: 'docs.calorieapi.com', pathname: '/' }), null)
  assert.equal(getLandingAction({ ...base, pages, host: 'constructor.calorieapi.com', pathname: '/' }), null)
  assert.equal(getLandingAction({ ...base, pages, host: 'evil-calorieapi.com', pathname: '/' }), null)
})

test('the main site sends its copy of a landing page to the landing host', () => {
  assert.deepEqual(
    getLandingAction({ ...base, host: 'calorieapi.com', pathname: '/lp/calorie-api', search: '?oppref=z' }),
    { type: 'redirect', url: 'https://landing.calorieapi.com/?oppref=z' }
  )
  assert.deepEqual(
    getLandingAction({ ...base, host: 'calorieapi.com', pathname: '/lp/calorie-mcp' }),
    { type: 'redirect', url: 'https://mcp.calorieapi.com/' }
  )
  assert.equal(getLandingAction({ ...base, host: 'calorieapi.com', pathname: '/lp' }), null)
  assert.equal(getLandingAction({ ...base, host: 'localhost', pathname: '/lp/calorie-api' }), null)
})

test('landing page URLs live on their own subdomain', () => {
  assert.equal(landingPageUrl('landing', 'https://calorieapi.com'), 'https://landing.calorieapi.com/')
  assert.equal(landingPageUrl('mcp', 'https://www.calorieapi.com/'), 'https://mcp.calorieapi.com/')
})

test('the plans page lives on the landing host', () => {
  assert.deepEqual(
    getLandingAction({ ...base, host: 'landing.calorieapi.com', pathname: '/plans', search: '?utm_source=x' }),
    { type: 'rewrite', pathname: '/lp/calorie-api/plans' }
  )
  assert.deepEqual(
    getLandingAction({ ...base, host: 'landing.calorieapi.com', pathname: '/lp/calorie-api/plans', search: '?a=1' }),
    { type: 'redirect', url: 'https://landing.calorieapi.com/plans?a=1' }
  )
  assert.deepEqual(
    getLandingAction({ ...base, host: 'calorieapi.com', pathname: '/lp/calorie-api/plans', search: '?oppref=z' }),
    { type: 'redirect', url: 'https://landing.calorieapi.com/plans?oppref=z' }
  )
  assert.deepEqual(
    getLandingAction({ ...base, host: 'mcp.calorieapi.com', pathname: '/plans' }),
    { type: 'redirect', url: 'https://calorieapi.com/plans' }
  )
  assert.equal(getLandingAction({ ...base, host: 'calorieapi.com', pathname: '/lp/calorie-api/other' }), null)
})

test('landing links use the subdomain in production and the plain path locally', () => {
  assert.equal(landingHref('landing', '/plans', 'https://calorieapi.com'), 'https://landing.calorieapi.com/plans')
  assert.equal(landingHref('landing', '/plans', 'http://localhost:3000'), 'http://localhost:3000/lp/calorie-api/plans')
})
