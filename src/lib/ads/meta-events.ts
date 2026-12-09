import type { AdProduct } from './pixel-routing'

export const META_PIXEL_IDS: Record<AdProduct, string> = {
  calorie_api: process.env.NEXT_PUBLIC_META_PIXEL_CALORIE_API?.trim() || '1163324809767200',
  calorie_mcp: process.env.NEXT_PUBLIC_META_PIXEL_CALORIE_MCP?.trim() || '2388253151935946',
}

export type MetaEventName = 'StartTrial' | 'CompleteRegistration' | 'Purchase'

export function metaEventName(product: AdProduct, event: 'trial_started' | 'order_created'): MetaEventName {
  if (event === 'order_created') return 'Purchase'
  return product === 'calorie_mcp' ? 'StartTrial' : 'CompleteRegistration'
}
