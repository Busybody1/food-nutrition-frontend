import { trackGaEvent } from './ga-conversions'
import { gaEventName } from './ga-events'
import { trackMetaConversion } from './meta-pixel'
import { trackAdConversion } from './openai-pixel'
import type { AdProduct } from './pixel-routing'

export function trackConversion(
  product: AdProduct,
  event: 'trial_started' | 'order_created',
  eventId: string,
  data: Record<string, unknown>
): boolean {
  const gaName = gaEventName(product, event)
  if (gaName) trackGaEvent(gaName, product)
  const openai = trackAdConversion(product, event, eventId, data)
  const meta = trackMetaConversion(product, event, eventId)
  return openai || meta
}
