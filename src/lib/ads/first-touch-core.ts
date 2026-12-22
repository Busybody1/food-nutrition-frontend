export const FIRST_TOUCH_COOKIE = 'cal_ft'
export const FIRST_TOUCH_MAX_AGE_SECONDS = 30 * 24 * 60 * 60
const OUR_HOSTS = new Set(['calorieapi.com', 'landing.calorieapi.com', 'mcp.calorieapi.com'])
const CLICK_ID_PARAMS = ['oppref', 'fbclid', 'gclid', 'msclkid', 'ttclid'] as const
const PAID_MEDIUMS = new Set(['cpc', 'ppc', 'cpm', 'paid', 'paid_social', 'paid-social', 'paidsocial', 'paid_search', 'display', 'ad', 'ads'])
const PATH_MAX = 200

export type FirstTouch = {
  landing_host: string
  landing_path: string
  referrer_host?: string
  paid: boolean
}

function parseUrl(value: string | null | undefined): URL | null {
  try {
    const url = new URL(value || '')
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

function hostOf(url: URL): string {
  return url.hostname.toLowerCase().replace(/^www\./, '')
}

function isPaid(url: URL): boolean {
  if (CLICK_ID_PARAMS.some((key) => url.searchParams.get(key))) return true
  return PAID_MEDIUMS.has((url.searchParams.get('utm_medium') || '').trim().toLowerCase())
}

export function buildFirstTouch(href: string, referrer: string | null | undefined): FirstTouch | null {
  const page = parseUrl(href)
  if (!page) return null
  const from = parseUrl(referrer)
  const fromHost = from ? hostOf(from) : null
  const cameFromUs = fromHost !== null && (OUR_HOSTS.has(fromHost) || fromHost === hostOf(page))
  const landing = cameFromUs && from ? from : page
  const touch: FirstTouch = {
    landing_host: hostOf(landing),
    landing_path: landing.pathname.slice(0, PATH_MAX),
    paid: isPaid(page) || isPaid(landing),
  }
  if (fromHost && !cameFromUs) touch.referrer_host = fromHost
  return touch
}

export function parseFirstTouch(raw: string | null | undefined): FirstTouch | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    if (!value || typeof value !== 'object') return null
    if (typeof value.landing_host !== 'string' || typeof value.landing_path !== 'string') return null
    const touch: FirstTouch = {
      landing_host: value.landing_host,
      landing_path: value.landing_path,
      paid: value.paid === true,
    }
    if (typeof value.referrer_host === 'string') touch.referrer_host = value.referrer_host
    return touch
  } catch {
    return null
  }
}

export function serializeFirstTouch(touch: FirstTouch): string {
  return encodeURIComponent(JSON.stringify(touch))
}
