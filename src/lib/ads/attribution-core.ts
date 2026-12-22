import type { FirstTouch } from './first-touch-core'

export const ATTRIBUTION_STORAGE_KEY = 'cal_ad_attr'
export const ATTRIBUTION_TTL_MS = 30 * 24 * 60 * 60 * 1000
export const CLICK_PARAM = 'oppref'
export const META_CLICK_PARAM = 'fbclid'
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
const FIELD_MAX = 512
const URL_MAX = 1024

export type UtmKey = (typeof UTM_KEYS)[number]
export type SignupIntent = 'api' | 'mcp'

export type StoredAttribution = {
  oppref?: string
  fbclid?: string
  landing_url?: string
  captured_at: number
} & Partial<Record<UtmKey, string>>

export type SignupAttribution = {
  intent: SignupIntent
  next_path?: string
  ad_consent: boolean
  oppref?: string
  obref?: string
  landing_url?: string
  fbc?: string
  fbp?: string
  first_touch?: FirstTouch
} & Partial<Record<UtmKey, string>>

function clip(value: string | null | undefined, max = FIELD_MAX): string | undefined {
  const text = (value || '').trim()
  return text ? text.slice(0, max) : undefined
}

export function attributionFromUrl(href: string, now: number): StoredAttribution | null {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return null
  }
  const found: StoredAttribution = { captured_at: now }
  const oppref = clip(url.searchParams.get(CLICK_PARAM))
  if (oppref) found.oppref = oppref
  const fbclid = clip(url.searchParams.get(META_CLICK_PARAM))
  if (fbclid) found.fbclid = fbclid
  for (const key of UTM_KEYS) {
    const value = clip(url.searchParams.get(key))
    if (value) found[key] = value
  }
  if (!found.oppref && !found.fbclid && !UTM_KEYS.some((key) => found[key])) return null
  found.landing_url = clip(`${url.origin}${url.pathname}`, URL_MAX)
  return found
}

export function activeAttribution(stored: StoredAttribution | null, now: number): StoredAttribution | null {
  if (!stored || typeof stored.captured_at !== 'number') return null
  return now - stored.captured_at <= ATTRIBUTION_TTL_MS ? stored : null
}

export function mergeAttribution(
  stored: StoredAttribution | null,
  fresh: StoredAttribution | null,
  now: number
): StoredAttribution | null {
  if (fresh) return fresh
  return activeAttribution(stored, now)
}

export function parseStoredAttribution(raw: string | null): StoredAttribution | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    return value && typeof value === 'object' && typeof value.captured_at === 'number' ? value : null
  } catch {
    return null
  }
}

export function resolveSignupIntent(explicit: string | null | undefined, nextPath: string | null | undefined): SignupIntent {
  if ((explicit || '').trim().toLowerCase() === 'mcp') return 'mcp'
  const path = (nextPath || '').trim().toLowerCase()
  if (path.startsWith('/mcp') || path.includes('mcp=')) return 'mcp'
  return 'api'
}

export function metaClickId(stored: StoredAttribution | null): string | undefined {
  if (!stored?.fbclid) return undefined
  return clip(`fb.1.${stored.captured_at}.${stored.fbclid}`)
}

export function buildSignupAttribution(input: {
  stored: StoredAttribution | null
  cookieOppref: string | null
  cookieObref: string | null
  cookieFbc?: string | null
  cookieFbp?: string | null
  intent: SignupIntent
  nextPath: string | null
  adConsent: boolean
  firstTouch?: FirstTouch | null
}): SignupAttribution {
  const result: SignupAttribution = { intent: input.intent, ad_consent: input.adConsent }
  const nextPath = clip(input.nextPath)
  if (nextPath) result.next_path = nextPath
  if (input.firstTouch) result.first_touch = input.firstTouch
  if (!input.adConsent) return result
  const oppref = clip(input.cookieOppref) || input.stored?.oppref
  if (oppref) result.oppref = oppref
  const obref = clip(input.cookieObref)
  if (obref) result.obref = obref
  for (const key of UTM_KEYS) {
    const value = input.stored?.[key]
    if (value) result[key] = value
  }
  if (input.stored?.landing_url) result.landing_url = input.stored.landing_url
  const fbc = clip(input.cookieFbc) || metaClickId(input.stored)
  if (fbc) result.fbc = fbc
  const fbp = clip(input.cookieFbp)
  if (fbp) result.fbp = fbp
  return result
}

export function forwardedAdParams(search: string): string {
  const source = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const kept = new URLSearchParams()
  for (const key of [CLICK_PARAM, META_CLICK_PARAM, ...UTM_KEYS]) {
    const value = clip(source.get(key))
    if (value) kept.set(key, value)
  }
  return kept.toString()
}
