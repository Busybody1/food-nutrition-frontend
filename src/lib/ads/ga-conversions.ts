import { hasAdConsent } from './consent'
import type { GaEventName } from './ga-events'
import type { AdProduct } from './pixel-routing'

const RETRY_MS = 250
const MAX_TRIES = 40

export function trackGaEvent(name: GaEventName, product: AdProduct): void {
  if (typeof window === 'undefined' || !hasAdConsent()) return
  let tries = 0
  const send = () => {
    if (window.gtag) {
      window.gtag('event', name, { product })
      return
    }
    tries += 1
    if (tries < MAX_TRIES) window.setTimeout(send, RETRY_MS)
  }
  send()
}
