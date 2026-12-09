export const LANDING_PAGES: Record<string, string> = {
  landing: '/lp/calorie-api',
  mcp: '/lp/calorie-mcp',
}

export const LANDING_SUBPAGES: Record<string, readonly string[]> = {
  landing: ['/plans'],
}

export function landingPageUrl(subdomain: string, siteUrl: string): string {
  const host = new URL(siteUrl).hostname.replace(/^www\./, '')
  return `https://${subdomain}.${host}/`
}

export function landingHref(subdomain: string, path: string, siteUrl: string): string {
  const site = new URL(siteUrl)
  const base = LANDING_PAGES[subdomain] ?? ''
  if (site.protocol !== 'https:') return `${site.origin}${base}${path}`
  return `https://${subdomain}.${site.hostname.replace(/^www\./, '')}${path}`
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
  subpages?: Record<string, readonly string[]>
}

function subpageOf(pathname: string, base: string, allowed: readonly string[] | undefined): string | null {
  if (!allowed || !pathname.startsWith(`${base}/`)) return null
  const rest = pathname.slice(base.length)
  return allowed.includes(rest) ? rest : null
}

export function getLandingAction(input: LandingInput): LandingAction | null {
  if (!input.canonicalHost) return null
  const requestHost = input.host?.split(':')[0]?.toLowerCase() ?? ''
  const pages = input.pages ?? LANDING_PAGES
  const subpages = input.subpages ?? LANDING_SUBPAGES
  if (requestHost === input.canonicalHost) {
    for (const owner of Object.keys(pages)) {
      if (pages[owner] === input.pathname) {
        return { type: 'redirect', url: `https://${owner}.${input.canonicalHost}/${input.search}` }
      }
      const sub = subpageOf(input.pathname, pages[owner], subpages[owner])
      if (sub) return { type: 'redirect', url: `https://${owner}.${input.canonicalHost}${sub}${input.search}` }
    }
    return null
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
  if (subpages[subdomain]?.includes(input.pathname)) {
    return { type: 'rewrite', pathname: `${landingPath}${input.pathname}` }
  }
  if (input.pathname === landingPath) {
    return { type: 'redirect', url: `https://${requestHost}/${input.search}` }
  }
  const ownSub = subpageOf(input.pathname, landingPath, subpages[subdomain])
  if (ownSub) return { type: 'redirect', url: `https://${requestHost}${ownSub}${input.search}` }
  return { type: 'redirect', url: `https://${input.canonicalHost}${input.pathname}${input.search}` }
}
