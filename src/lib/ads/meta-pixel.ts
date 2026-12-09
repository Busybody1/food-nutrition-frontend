import { hasAdConsent } from './consent'
import { META_PIXEL_IDS, metaEventName } from './meta-events'
import type { AdProduct } from './pixel-routing'

const SDK_URL = 'https://connect.facebook.net/en_US/fbevents.js'

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: FbqFn
  loaded: boolean
  version: string
  disablePushState?: boolean
}

declare global {
  interface Window {
    fbq?: FbqFn
    _fbq?: FbqFn
  }
}

const initialized = new Set<string>()

function loadSdk(): FbqFn {
  if (window.fbq) return window.fbq
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  } as FbqFn
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  fbq.disablePushState = true
  window.fbq = fbq
  if (!window._fbq) window._fbq = fbq
  const script = document.createElement('script')
  script.async = true
  script.src = SDK_URL
  document.head.appendChild(script)
  return fbq
}

function pixelIds(products: AdProduct[]): string[] {
  return products.map((product) => META_PIXEL_IDS[product]).filter(Boolean)
}

export function applyMetaPixels(products: AdProduct[], consentGranted: boolean): void {
  if (typeof window === 'undefined') return
  if (!consentGranted) {
    window.fbq?.('consent', 'revoke')
    return
  }
  const ids = pixelIds(products)
  if (!ids.length) return
  const fbq = loadSdk()
  fbq('consent', 'grant')
  for (const id of ids) {
    if (initialized.has(id)) continue
    fbq('init', id)
    initialized.add(id)
  }
}

export function trackMetaPageView(products: AdProduct[]): void {
  if (typeof window === 'undefined' || !window.fbq) return
  for (const id of pixelIds(products)) {
    if (initialized.has(id)) window.fbq('trackSingle', id, 'PageView')
  }
}

export function trackMetaConversion(
  product: AdProduct,
  event: 'trial_started' | 'order_created',
  eventId: string,
  data: Record<string, unknown> = {}
): boolean {
  if (typeof window === 'undefined') return false
  const id = META_PIXEL_IDS[product]
  if (!id) return false
  applyMetaPixels([product], hasAdConsent())
  if (!initialized.has(id) || !window.fbq) return false
  window.fbq('trackSingle', id, metaEventName(product, event), data, { eventID: eventId })
  return true
}
