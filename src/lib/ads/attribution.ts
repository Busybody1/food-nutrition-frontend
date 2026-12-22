import {
  ATTRIBUTION_STORAGE_KEY,
  activeAttribution,
  attributionFromUrl,
  buildSignupAttribution,
  mergeAttribution,
  parseStoredAttribution,
  resolveSignupIntent,
  type SignupAttribution,
  type StoredAttribution,
} from './attribution-core'
import { browserCookie, hasAdConsent } from './consent'
import { captureFirstTouch } from './first-touch'

function readStored(): StoredAttribution | null {
  try {
    return parseStoredAttribution(window.localStorage.getItem(ATTRIBUTION_STORAGE_KEY))
  } catch {
    return null
  }
}

export function captureAdAttribution(): void {
  if (!hasAdConsent()) return
  const now = Date.now()
  const merged = mergeAttribution(readStored(), attributionFromUrl(window.location.href, now), now)
  try {
    if (merged) window.localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(merged))
    else window.localStorage.removeItem(ATTRIBUTION_STORAGE_KEY)
  } catch {}
}

export function clearAdAttribution(): void {
  try {
    window.localStorage.removeItem(ATTRIBUTION_STORAGE_KEY)
  } catch {}
}

export function signupAttribution(intentParam: string | null, nextPath: string | null): SignupAttribution {
  const consent = hasAdConsent()
  return buildSignupAttribution({
    stored: consent ? activeAttribution(readStored(), Date.now()) : null,
    cookieOppref: consent ? browserCookie('__oppref') : null,
    cookieObref: consent ? browserCookie('__obref') : null,
    cookieFbc: consent ? browserCookie('_fbc') : null,
    cookieFbp: consent ? browserCookie('_fbp') : null,
    intent: resolveSignupIntent(intentParam, nextPath),
    nextPath,
    adConsent: consent,
    firstTouch: captureFirstTouch(),
  })
}
