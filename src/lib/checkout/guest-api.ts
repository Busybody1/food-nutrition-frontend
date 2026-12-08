import type { SignupAttribution } from '@/lib/ads/attribution-core'
import type { CheckoutInterval, ClaimReply } from './guest-checkout'

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export class GuestApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'GuestApiError'
    this.status = status
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = typeof data?.detail === 'string' ? data.detail : `HTTP ${response.status}`
    throw new GuestApiError(detail, response.status)
  }
  return data as T
}

export function createGuestCheckout(input: {
  product: 'mcp' | 'api'
  plan_id?: number
  billing_interval: CheckoutInterval
  cancel_url: string
  attribution: SignupAttribution
}): Promise<{ id: string; url: string }> {
  return postJson('/api/v1/billing/guest-checkout', input)
}

export function claimGuestCheckout(sessionId: string): Promise<ClaimReply> {
  return postJson('/api/v1/billing/guest-checkout/claim', { session_id: sessionId })
}

export function verifyCheckoutEmail(email: string, code: string): Promise<{ verified?: boolean }> {
  return postJson('/api/v1/auth/verify-email-code', { email, code })
}

export function resendCheckoutCode(email: string): Promise<{ message?: string }> {
  return postJson('/api/v1/auth/resend-verification-code', { email })
}

export async function fetchMcpPlanId(): Promise<number | null> {
  try {
    const response = await fetch(`${API_BASE}/api/v1/billing/plans/public?tier=mcp`)
    if (!response.ok) return null
    const rows = (await response.json()) as { id?: unknown; plan_tier?: unknown }[]
    const plan = rows.find((row) => String(row.plan_tier ?? '').toLowerCase() === 'mcp')
    const id = Number(plan?.id)
    return Number.isInteger(id) && id > 0 ? id : null
  } catch {
    return null
  }
}
