import type { AdProduct } from './pixel-routing'

export type GaEventName = 'sign_up' | 'start_trial'

export function gaEventName(product: AdProduct, event: 'trial_started' | 'order_created'): GaEventName | null {
  if (event !== 'trial_started') return null
  return product === 'calorie_mcp' ? 'start_trial' : 'sign_up'
}
