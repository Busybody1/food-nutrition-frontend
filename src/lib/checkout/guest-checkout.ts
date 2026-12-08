export type CheckoutInterval = 'month' | 'year'

export type CheckoutStart =
  | { product: 'mcp'; interval: CheckoutInterval }
  | { product: 'api'; planId: number; interval: CheckoutInterval }

export type ClaimStatus = 'signed_in' | 'pending' | 'check_email' | 'log_in' | 'not_found'

export type ClaimReply = {
  status: ClaimStatus
  product?: 'calorie_api' | 'calorie_mcp' | null
  trial?: boolean
  new_account?: boolean
  email_hint?: string | null
  access_token?: string | null
  refresh_token?: string | null
  user?: { id: number; email?: string | null; email_verified?: boolean | null } | null
}

export type BrowserConversion = {
  product: 'calorie_api' | 'calorie_mcp'
  event: 'trial_started'
  eventId: string
  data: Record<string, string>
}

const SESSION_ID_PATTERN = /^cs_(test|live)_[A-Za-z0-9]{8,200}$/
const SAME_SITE_HOSTS = new Set([
  'calorieapi.com',
  'www.calorieapi.com',
  'landing.calorieapi.com',
  'mcp.calorieapi.com',
  'localhost',
  '127.0.0.1',
])
const MCP_DESTINATION = '/dashboard/api-keys?mcp=connected'
const API_DESTINATION = '/dashboard/api-keys'

function params(search: string): URLSearchParams {
  return new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
}

function interval(raw: string | null): CheckoutInterval {
  return raw === 'year' ? 'year' : 'month'
}

export function parseCheckoutStart(search: string): CheckoutStart | null {
  const query = params(search)
  if (query.get('product') === 'mcp') return { product: 'mcp', interval: interval(query.get('interval')) }
  const raw = (query.get('plan_id') || '').trim()
  if (!/^\d{1,9}$/.test(raw)) return null
  const planId = Number(raw)
  if (planId < 1) return null
  return { product: 'api', planId, interval: interval(query.get('interval')) }
}

export function checkoutCancelUrl(referrer: string, origin: string, start: CheckoutStart): string {
  const fallback = `${origin}${start.product === 'mcp' ? '/mcp/pricing' : '/pricing'}`
  if (!referrer) return fallback
  let url: URL
  try {
    url = new URL(referrer)
  } catch {
    return fallback
  }
  const localHost = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
  if (url.protocol !== 'https:' && !(localHost && url.protocol === 'http:')) return fallback
  if (!SAME_SITE_HOSTS.has(url.hostname) || url.username || url.password) return fallback
  if (url.pathname.startsWith('/checkout')) return fallback
  return url.toString()
}

export function isSecureCheckoutUrl(raw: string | null | undefined): boolean {
  if (!raw) return false
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}

export function welcomeSessionId(search: string): string | null {
  const value = (params(search).get('session_id') || '').trim()
  return SESSION_ID_PATTERN.test(value) ? value : null
}

export function welcomeDestination(product: ClaimReply['product']): string {
  return product === 'calorie_mcp' ? MCP_DESTINATION : API_DESTINATION
}

export function welcomeConversions(reply: ClaimReply, sessionId: string): BrowserConversion[] {
  const found: BrowserConversion[] = []
  if (reply.status === 'pending' || reply.status === 'not_found') return found
  if (reply.product === 'calorie_mcp' && reply.trial) {
    found.push({
      product: 'calorie_mcp',
      event: 'trial_started',
      eventId: `mcp-trial-${sessionId}`,
      data: { type: 'plan_enrollment', plan_id: 'calorie_mcp' },
    })
  }
  if (reply.product === 'calorie_api' && reply.new_account && reply.status === 'signed_in' && reply.user?.id) {
    found.push({
      product: 'calorie_api',
      event: 'trial_started',
      eventId: `api-signup-${reply.user.id}`,
      data: { type: 'plan_enrollment' },
    })
  }
  return found
}

export const CLAIM_POLL_ATTEMPTS = 12
export const CLAIM_POLL_INTERVAL_MS = 1500
export const EMAIL_CODE_LENGTH = 6
export const RESEND_COOLDOWN_SECONDS = 60

export type PendingVerify = { email: string; destination: string }

export function emailToVerify(reply: ClaimReply): string | null {
  if (reply.status !== 'signed_in' || reply.product !== 'calorie_api') return null
  if (reply.user?.email_verified !== false) return null
  const email = (reply.user.email || '').trim()
  return email || null
}

export function cleanEmailCode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, EMAIL_CODE_LENGTH)
}

export function parsePendingVerify(raw: string | null): PendingVerify | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<PendingVerify>
    const email = typeof value.email === 'string' ? value.email.trim() : ''
    const destination = value.destination
    if (!email || (destination !== API_DESTINATION && destination !== MCP_DESTINATION)) return null
    return { email, destination }
  } catch {
    return null
  }
}
