export type BlogCtaPost = { slug: string; title: string; content: string }

export type BlogCtaOffer = {
  foodCountLabel: string
  mcpApps: string
  mcpMonthlyUsd: number
  mcpAnnualUsd: number
}

export type BlogCta = {
  title: string
  description: string
  primaryHref: string
  primaryLabel: string
  secondaryHref: string
  secondaryLabel: string
}

const ASSISTANT_WORDS = ['mcp', 'ai', 'claude', 'chatgpt', 'gemini', 'grok', 'muse', 'instinct']

const API_PAGES = [
  '/auth/register',
  '/pricing',
  '/nutrition-api',
  '/food-database-api',
  '/barcode-nutrition-api',
  '/docs',
]

function linkedPaths(content: string): string[] {
  return content
    .split('](')
    .slice(1)
    .map((part) => part.split(')')[0].replace('https://calorieapi.com', '').split('#')[0].split('?')[0])
    .filter((path) => path.startsWith('/'))
}

function isUnder(path: string, page: string): boolean {
  return path === page || path.startsWith(`${page}/`)
}

export function isMcpPost(post: BlogCtaPost): boolean {
  const paths = linkedPaths(post.content)
  if (!paths.some((path) => isUnder(path, '/mcp'))) return false
  const words = `${post.slug} ${post.title}`.toLowerCase().split(/[^a-z0-9]+/)
  if (ASSISTANT_WORDS.some((word) => words.includes(word))) return true
  return !paths.some(
    (path) => !isUnder(path, '/docs/mcp') && API_PAGES.some((page) => isUnder(path, page)),
  )
}

export function getBlogCta(post: BlogCtaPost, offer: BlogCtaOffer): BlogCta {
  if (isMcpPost(post)) {
    return {
      title: 'Look food up instead of guessing',
      description: `Calorie MCP connects ${offer.mcpApps} to ${offer.foodCountLabel}. $${offer.mcpMonthlyUsd} a month or $${offer.mcpAnnualUsd} a year. The yearly plan starts with a free trial and needs a card.`,
      primaryHref: '/mcp/pricing',
      primaryLabel: 'Start your Calorie MCP trial',
      secondaryHref: '/mcp',
      secondaryLabel: 'See how it works',
    }
  }
  return {
    title: 'Start building with the Calorie API',
    description: `Get a free API key and access ${offer.foodCountLabel} with search, barcode lookup, and full macro data.`,
    primaryHref: '/auth/register',
    primaryLabel: 'Get your free API key',
    secondaryHref: '/docs',
    secondaryLabel: 'Read the docs',
  }
}
