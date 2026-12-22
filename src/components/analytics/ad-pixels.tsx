'use client'

import { useEffect, useState } from 'react'
import { usePathname, useSelectedLayoutSegments } from 'next/navigation'
import { captureAdAttribution, clearAdAttribution } from '@/lib/ads/attribution'
import { hasAdConsent, onConsentChange } from '@/lib/ads/consent'
import { captureFirstTouch } from '@/lib/ads/first-touch'
import { applyMetaPixels, trackMetaPageView } from '@/lib/ads/meta-pixel'
import { applyPixels, trackPageView } from '@/lib/ads/openai-pixel'
import { pixelProductsForRoute } from '@/lib/ads/pixel-routing'

export function AdPixels() {
  const pathname = usePathname()
  const segments = useSelectedLayoutSegments()
  const routeKey = segments.join('/')
  const [consent, setConsent] = useState<boolean | null>(null)

  useEffect(() => {
    const update = () => setConsent(hasAdConsent())
    update()
    return onConsentChange(update)
  }, [])

  useEffect(() => {
    captureFirstTouch()
    if (consent === null) return
    if (!consent) {
      clearAdAttribution()
      applyPixels([], false)
      applyMetaPixels([], false)
      return
    }
    captureAdAttribution()
    const products = pixelProductsForRoute(pathname, routeKey.split('/'))
    applyPixels(products, true)
    trackPageView(products)
    applyMetaPixels(products, true)
    trackMetaPageView(products)
  }, [pathname, routeKey, consent])

  return null
}
