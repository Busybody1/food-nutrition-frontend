import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_SECONDS,
  COUNTRY_COOKIE,
  adConsentGranted,
  consentRequired,
  parseConsentChoice,
  readCookieValue,
  sharedCookieDomain,
  type ConsentChoice,
} from './consent-rules'

const CHANGE_EVENT = 'cal:consent-change'
const OPEN_EVENT = 'cal:consent-open'

export function browserCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  return readCookieValue(document.cookie, name)
}

export function storedConsent(): ConsentChoice | null {
  return parseConsentChoice(browserCookie(CONSENT_COOKIE))
}

export function hasAdConsent(): boolean {
  if (typeof document === 'undefined') return false
  return adConsentGranted(storedConsent(), browserCookie(COUNTRY_COOKIE))
}

export function needsConsentPrompt(): boolean {
  return consentRequired(browserCookie(COUNTRY_COOKIE)) && storedConsent() === null
}

export function saveConsent(choice: ConsentChoice): void {
  const parts = [`${CONSENT_COOKIE}=${choice}`, 'path=/', `max-age=${CONSENT_MAX_AGE_SECONDS}`, 'samesite=lax']
  const domain = sharedCookieDomain(window.location.hostname)
  if (domain) parts.push(`domain=${domain}`)
  if (window.location.protocol === 'https:') parts.push('secure')
  document.cookie = parts.join('; ')
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function onConsentChange(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener)
  return () => window.removeEventListener(CHANGE_EVENT, listener)
}

export function openConsentSettings(): void {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

export function onConsentSettingsOpen(listener: () => void): () => void {
  window.addEventListener(OPEN_EVENT, listener)
  return () => window.removeEventListener(OPEN_EVENT, listener)
}
