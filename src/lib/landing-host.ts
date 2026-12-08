export const LANDING_PAGES: Record<string, string> = {
  landing: '/lp/calorie-api',
  mcp: '/lp/calorie-mcp',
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
  const suffix = `.${input.canonicalHost}`
  if (!requestHost.endsWith(suffix)) return null
  const subdomain = requestHost.slice(0, -suffix.length)
  const pages = input.pages ?? LANDING_PAGES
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
