export type CheckoutInterval = 'month' | 'year'

export const CHECKOUT_START_PARAM = 'start'
export const CHECKOUT_START_PATH = '/checkout/start'

export function checkoutIntervalFromSearch(search: string): CheckoutInterval | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const value = params.get(CHECKOUT_START_PARAM)
  return value === 'month' || value === 'year' ? value : null
}

export function mcpCheckoutPath(interval: CheckoutInterval): string {
  return `${CHECKOUT_START_PATH}?product=mcp&interval=${interval}`
}

export function mcpSignupPath(interval: CheckoutInterval): string {
  return `/auth/register?intent=mcp&next=${encodeURIComponent(mcpCheckoutPath(interval))}`
}

export function apiCheckoutSignupPath(planId: number, interval: CheckoutInterval = 'month'): string {
  return `${CHECKOUT_START_PATH}?plan_id=${planId}&interval=${interval}`
}
