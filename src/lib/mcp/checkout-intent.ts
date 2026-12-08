export type CheckoutInterval = 'month' | 'year'

export const CHECKOUT_START_PARAM = 'start'

export function checkoutIntervalFromSearch(search: string): CheckoutInterval | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const value = params.get(CHECKOUT_START_PARAM)
  return value === 'month' || value === 'year' ? value : null
}

export function mcpCheckoutPath(interval: CheckoutInterval): string {
  return `/mcp/pricing?${CHECKOUT_START_PARAM}=${interval}`
}

export function mcpSignupPath(interval: CheckoutInterval): string {
  return `/auth/register?intent=mcp&next=${encodeURIComponent(mcpCheckoutPath(interval))}`
}

export function apiCheckoutSignupPath(planId: number): string {
  return `/auth/register?intent=api&next=${encodeURIComponent(`/checkout?plan_id=${planId}`)}`
}
