export const LANDING_PAGES: Record<string, string> = {
  landing: '/lp/calorie-api',
  mcp: '/lp/calorie-mcp',
}

export function landingPageUrl(subdomain: string, siteUrl: string): string {
  const host = new URL(siteUrl).hostname.replace(/^www\./, '')
  return `https://${subdomain}.${host}/`
}

export type LandingAction =
  | { type: 'rewrite'; pathname: string }
  | { type: 'redirect'; url: string }

type LandingInput = {
  pathname: string
  search: string
  protocol: string
  host: string | null
  forwardedProto: string | null
  canonicalHost: string | null
  pages?: Record<string, string>
}

export function getLandingAction(input: LandingInput): LandingAction | null {
  if (!input.canonicalHost) return null
  const requestHost = input.host?.split(':')[0]?.toLowerCase() ?? ''
  const pages = input.pages ?? LANDING_PAGES
  if (requestHost === input.canonicalHost) {
    const owner = Object.keys(pages).find((key) => pages[key] === input.pathname)
    return owner ? { type: 'redirect', url: `https://${owner}.${input.canonicalHost}/${input.search}` } : null
  }
  const suffix = `.${input.canonicalHost}`
  if (!requestHost.endsWith(suffix)) return null
  const subdomain = requestHost.slice(0, -suffix.length)
  const landingPath = Object.prototype.hasOwnProperty.call(pages, subdomain) ? pages[subdomain] : null
  if (!landingPath) return null

  const isHttps = input.forwardedProto === 'https' || input.protocol === 'https:'
  if (!isHttps) {
    return { type: 'redirect', url: `https://${requestHost}${input.pathname}${input.search}` }
  }
  if (input.pathname === '/') return { type: 'rewrite', pathname: landingPath }
  if (input.pathname === landingPath) {
    return { type: 'redirect', url: `https://${requestHost}/${input.search}` }
  }
  return { type: 'redirect', url: `https://${input.canonicalHost}${input.pathname}${input.search}` }
}
