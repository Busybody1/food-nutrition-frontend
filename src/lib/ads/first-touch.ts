import { browserCookie, hasAdConsent } from './consent'
import { sharedCookieDomain } from './consent-rules'
import {
  FIRST_TOUCH_COOKIE,
  FIRST_TOUCH_MAX_AGE_SECONDS,
  buildFirstTouch,
  parseFirstTouch,
  serializeFirstTouch,
  type FirstTouch,
} from './first-touch-core'

let current: FirstTouch | null = null

function writeCookie(value: string, maxAge: number): void {
  const parts = [`${FIRST_TOUCH_COOKIE}=${value}`, 'path=/', `max-age=${maxAge}`, 'samesite=lax']
  const domain = sharedCookieDomain(window.location.hostname)
  if (domain) parts.push(`domain=${domain}`)
  if (window.location.protocol === 'https:') parts.push('secure')
  document.cookie = parts.join('; ')
}

export function captureFirstTouch(): FirstTouch | null {
  if (typeof window === 'undefined') return null
  const consent = hasAdConsent()
  const stored = consent ? parseFirstTouch(browserCookie(FIRST_TOUCH_COOKIE)) : null
  current = stored ?? current ?? buildFirstTouch(window.location.href, document.referrer)
  if (!consent) {
    if (browserCookie(FIRST_TOUCH_COOKIE) !== null) writeCookie('', 0)
  } else if (!stored && current) {
    writeCookie(serializeFirstTouch(current), FIRST_TOUCH_MAX_AGE_SECONDS)
  }
  return current
}
