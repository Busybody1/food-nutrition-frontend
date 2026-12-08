export const CONSENT_COOKIE = 'cookie_consent'
export const COUNTRY_COOKIE = 'cal_cc'
export const CONSENT_MAX_AGE_SECONDS = 365 * 24 * 60 * 60
export const UNKNOWN_COUNTRY = 'XX'

export type ConsentChoice = 'granted' | 'denied'

const CONSENT_REQUIRED_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO',
  'GB', 'CH',
  UNKNOWN_COUNTRY, 'T1',
])

export function normalizeCountry(value: string | null | undefined): string | null {
  const code = (value || '').trim().toUpperCase()
  return /^[A-Z0-9]{2}$/.test(code) ? code : null
}

export function consentRequired(country: string | null | undefined): boolean {
  const code = normalizeCountry(country)
  return code !== null && CONSENT_REQUIRED_COUNTRIES.has(code)
}

export function parseConsentChoice(value: string | null | undefined): ConsentChoice | null {
  return value === 'granted' || value === 'denied' ? value : null
}

export function adConsentGranted(choice: ConsentChoice | null, country: string | null | undefined): boolean {
  if (choice) return choice === 'granted'
  return !consentRequired(country)
}

export function readCookieValue(cookieHeader: string | null | undefined, name: string): string | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const index = part.indexOf('=')
    if (index === -1) continue
    if (part.slice(0, index).trim() === name) {
      try {
        return decodeURIComponent(part.slice(index + 1).trim())
      } catch {
        return part.slice(index + 1).trim()
      }
    }
  }
  return null
}

export function sharedCookieDomain(hostname: string | null | undefined): string | null {
  const host = (hostname || '').toLowerCase()
  if (host === 'calorieapi.com' || host.endsWith('.calorieapi.com')) return '.calorieapi.com'
  return null
}
