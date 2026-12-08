import { hasAdConsent } from './consent'
import type { AdProduct } from './pixel-routing'

const SDK_URL = 'https://bzrcdn.openai.com/sdk/oaiq.min.js'
const DEBUG = process.env.NEXT_PUBLIC_OPENAI_PIXEL_DEBUG === '1'

export const OPENAI_PIXEL_IDS: Record<AdProduct, string> = {
  calorie_api: process.env.NEXT_PUBLIC_OPENAI_PIXEL_CALORIE_API?.trim() || '',
  calorie_mcp: process.env.NEXT_PUBLIC_OPENAI_PIXEL_CALORIE_MCP?.trim() || '',
}

type OaiqFn = ((...args: unknown[]) => void) & { q?: unknown[][] }

declare global {
  interface Window {
    oaiq?: OaiqFn
  }
}

const initialized = new Set<string>()

function loadSdk(): OaiqFn {
  if (window.oaiq) return window.oaiq
  const queue: OaiqFn = (...args: unknown[]) => {
    queue.q?.push(args)
  }
  queue.q = []
  window.oaiq = queue
  const script = document.createElement('script')
  script.async = true
  script.src = SDK_URL
  document.head.appendChild(script)
  return queue
}

function pixelIds(products: AdProduct[]): string[] {
  return products.map((product) => OPENAI_PIXEL_IDS[product]).filter(Boolean)
}

export function applyPixels(products: AdProduct[], consentGranted: boolean): void {
  if (typeof window === 'undefined') return
  if (!consentGranted) {
    window.oaiq?.('consent', false)
    return
  }
  const ids = pixelIds(products)
  if (!ids.length) return
  const oaiq = loadSdk()
  oaiq('consent', true)
  for (const id of ids) {
    if (initialized.has(id)) continue
    oaiq('init', { pixelId: id, debug: DEBUG })
    initialized.add(id)
  }
}

export function trackPageView(products: AdProduct[]): void {
  if (typeof window === 'undefined' || !window.oaiq) return
  for (const id of pixelIds(products)) {
    if (initialized.has(id)) window.oaiq('measureSingle', id, 'page_viewed', { type: 'contents' })
  }
}

export function trackAdConversion(
  product: AdProduct,
  eventName: 'trial_started' | 'order_created',
  eventId: string,
  data: Record<string, unknown>
): boolean {
  if (typeof window === 'undefined') return false
  const id = OPENAI_PIXEL_IDS[product]
  if (!id) return false
  applyPixels([product], hasAdConsent())
  if (!initialized.has(id) || !window.oaiq) return false
  window.oaiq('measureSingle', id, eventName, data, { event_id: eventId })
  return true
}
