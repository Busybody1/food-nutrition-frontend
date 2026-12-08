export type AdProduct = 'calorie_api' | 'calorie_mcp'

const NO_PIXEL_PREFIXES = ['/dashboard', '/admin', '/checkout', '/oauth', '/team', '/feedback']
const MCP_PREFIXES = ['/mcp', '/docs/mcp']
const SHARED_PREFIXES = ['/auth', '/checkout/welcome']

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function pixelProductsForPath(pathname: string | null | undefined): AdProduct[] {
  const path = (pathname || '/').split('?')[0]
  if (SHARED_PREFIXES.some((prefix) => matches(path, prefix))) return ['calorie_api', 'calorie_mcp']
  if (NO_PIXEL_PREFIXES.some((prefix) => matches(path, prefix))) return []
  if (MCP_PREFIXES.some((prefix) => matches(path, prefix))) return ['calorie_mcp']
  return ['calorie_api']
}

const LANDING_PRODUCTS: Record<string, AdProduct> = {
  'calorie-api': 'calorie_api',
  'calorie-mcp': 'calorie_mcp',
}

export function pixelProductsForRoute(
  pathname: string | null | undefined,
  segments: readonly string[] | null | undefined
): AdProduct[] {
  if (segments && segments[0] === 'lp') {
    const product = segments[1] ? LANDING_PRODUCTS[segments[1]] : undefined
    return product ? [product] : []
  }
  return pixelProductsForPath(pathname)
}
