'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { captureAdAttribution, signupAttribution } from '@/lib/ads/attribution'
import { createGuestCheckout, fetchMcpPlanId } from '@/lib/checkout/guest-api'
import {
  checkoutCancelUrl,
  isSecureCheckoutUrl,
  parseCheckoutStart,
  type CheckoutStart,
} from '@/lib/checkout/guest-checkout'
import { useAuth } from '@/lib/hooks/use-auth'
import { stripeAPI } from '@/lib/stripe/api'

async function signedInCheckoutUrl(start: CheckoutStart, origin: string, cancelUrl: string): Promise<string> {
  if (start.product === 'mcp') {
    const planId = await fetchMcpPlanId()
    if (!planId) throw new Error('Checkout is closed until the MCP plan is active.')
    const offer = start.interval === 'year' ? await stripeAPI.getTrialOffer('mcp').catch(() => null) : null
    const trial = offer?.trial_days && offer.trial_days > 0 ? '&trial=1' : ''
    const session = await stripeAPI.createCheckoutSession({
      plan_id: planId,
      billing_interval: start.interval,
      success_url: `${origin}/mcp/started?session_id={CHECKOUT_SESSION_ID}${trial}`,
      cancel_url: cancelUrl,
    })
    return session.url
  }
  const session = await stripeAPI.createCheckoutSession({
    plan_id: start.planId,
    billing_interval: start.interval,
    success_url: `${origin}/dashboard/billing?success=true`,
    cancel_url: cancelUrl,
  })
  return session.url
}

async function guestCheckoutUrl(start: CheckoutStart, cancelUrl: string): Promise<string> {
  captureAdAttribution()
  const session = await createGuestCheckout({
    product: start.product,
    plan_id: start.product === 'api' ? start.planId : undefined,
    billing_interval: start.interval,
    cancel_url: cancelUrl,
    attribution: signupAttribution(start.product, null),
  })
  return session.url
}

export function StartCheckout() {
  const { isAuthenticated, loading } = useAuth()
  const [error, setError] = useState('')
  const started = useRef(false)

  useEffect(() => {
    if (loading || started.current) return
    started.current = true
    const start = parseCheckoutStart(window.location.search)
    if (!start) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setError('This checkout link is missing a plan.')
      return
    }
    const origin = window.location.origin
    const cancelUrl = checkoutCancelUrl(document.referrer, origin, start)
    const open = isAuthenticated ? signedInCheckoutUrl(start, origin, cancelUrl) : guestCheckoutUrl(start, cancelUrl)
    open
      .then((url) => {
        if (!isSecureCheckoutUrl(url)) throw new Error('Checkout did not return a secure page.')
        window.location.replace(url)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Could not open checkout.')
      })
  }, [loading, isAuthenticated])

  return (
    <main
      id="main-content"
      className="flex min-h-[100svh] flex-col items-center justify-center gap-4 bg-white px-6 text-center text-mk-ink"
    >
      {error ? (
        <>
          <h1 className="text-xl font-semibold">We couldn’t open checkout</h1>
          <p className="max-w-sm text-mk-muted" role="alert">
            {error}
          </p>
          <div className="flex gap-3">
            <button type="button" className="btn-brand" onClick={() => window.location.reload()}>
              Try again
            </button>
            <Link href="/pricing" className="btn-brand-outline">
              See plans
            </Link>
          </div>
        </>
      ) : (
        <>
          <Loader2 className="h-6 w-6 animate-spin text-mk-muted" aria-hidden="true" />
          <p className="text-[15px] text-mk-muted" role="status">
            Opening secure checkout
          </p>
        </>
      )}
    </main>
  )
}
