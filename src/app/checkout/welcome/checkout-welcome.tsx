'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { trackAdConversion } from '@/lib/ads/openai-pixel'
import { claimGuestCheckout } from '@/lib/checkout/guest-api'
import {
  CLAIM_POLL_ATTEMPTS,
  CLAIM_POLL_INTERVAL_MS,
  emailToVerify,
  parsePendingVerify,
  welcomeConversions,
  welcomeDestination,
  welcomeSessionId,
  type ClaimReply,
} from '@/lib/checkout/guest-checkout'
import { EmailCodeStep } from './email-code-step'

type View =
  | { kind: 'working' }
  | { kind: 'signed_in'; destination: string }
  | { kind: 'verify'; email: string; destination: string; sessionId: string }
  | { kind: 'check_email'; emailHint: string | null; destination: string }
  | { kind: 'log_in'; emailHint: string | null; destination: string }
  | { kind: 'error' }

const REDIRECT_DELAY_MS = 900
const DONE_KEY = 'guest_welcome_done:'
const TRACKED_KEY = 'guest_welcome_tracked:'
const VERIFY_KEY = 'guest_welcome_verify:'

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function remember(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value)
  } catch {}
}

function recall(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function forget(key: string) {
  try {
    window.sessionStorage.removeItem(key)
  } catch {}
}

function trackOnce(reply: ClaimReply, sessionId: string) {
  if (recall(`${TRACKED_KEY}${sessionId}`)) return
  const conversions = welcomeConversions(reply, sessionId)
  if (!conversions.length) return
  for (const item of conversions) trackAdConversion(item.product, item.event, item.eventId, item.data)
  remember(`${TRACKED_KEY}${sessionId}`, '1')
}

async function claimUntilReady(sessionId: string): Promise<ClaimReply> {
  let reply: ClaimReply = { status: 'pending' }
  for (let attempt = 0; attempt < CLAIM_POLL_ATTEMPTS; attempt += 1) {
    reply = await claimGuestCheckout(sessionId)
    if (reply.status !== 'pending') return reply
    await wait(CLAIM_POLL_INTERVAL_MS)
  }
  return reply
}

export function CheckoutWelcome() {
  const [view, setView] = useState<View>({ kind: 'working' })
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    const sessionId = welcomeSessionId(window.location.search)
    if (!sessionId) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setView({ kind: 'error' })
      return
    }
    const signedIn = !!window.localStorage.getItem('access_token')
    const pending = parsePendingVerify(recall(`${VERIFY_KEY}${sessionId}`))
    if (pending && signedIn) {
      setView({ kind: 'verify', ...pending, sessionId })
      return
    }
    const finished = recall(`${DONE_KEY}${sessionId}`)
    if (finished && signedIn) {
      window.location.replace(finished)
      return
    }
    claimUntilReady(sessionId)
      .then(async (reply) => {
        const destination = welcomeDestination(reply.product)
        trackOnce(reply, sessionId)
        if (reply.status === 'signed_in' && reply.access_token) {
          window.localStorage.setItem('access_token', reply.access_token)
          if (reply.refresh_token) window.localStorage.setItem('refresh_token', reply.refresh_token)
          const email = emailToVerify(reply)
          if (email) {
            remember(`${VERIFY_KEY}${sessionId}`, JSON.stringify({ email, destination }))
            setView({ kind: 'verify', email, destination, sessionId })
            return
          }
          remember(`${DONE_KEY}${sessionId}`, destination)
          setView({ kind: 'signed_in', destination })
          await wait(REDIRECT_DELAY_MS)
          window.location.replace(destination)
          return
        }
        if (reply.status === 'check_email' || reply.status === 'pending') {
          setView({ kind: 'check_email', emailHint: reply.email_hint ?? null, destination })
          return
        }
        if (reply.status === 'log_in') {
          setView({ kind: 'log_in', emailHint: reply.email_hint ?? null, destination })
          return
        }
        setView({ kind: 'error' })
      })
      .catch(() => setView({ kind: 'error' }))
  }, [])

  const verified = async (sessionId: string, destination: string) => {
    forget(`${VERIFY_KEY}${sessionId}`)
    remember(`${DONE_KEY}${sessionId}`, destination)
    setView({ kind: 'signed_in', destination })
    await wait(REDIRECT_DELAY_MS)
    window.location.replace(destination)
  }

  return (
    <main
      id="main-content"
      className="flex min-h-[100svh] flex-col items-center justify-center gap-4 bg-white px-6 text-center text-mk-ink"
    >
      {view.kind === 'working' || view.kind === 'signed_in' ? (
        <>
          <Loader2 className="h-6 w-6 animate-spin text-mk-muted" aria-hidden="true" />
          <h1 className="text-2xl font-semibold">{view.kind === 'signed_in' ? 'You’re in' : 'Setting up your account'}</h1>
          <p className="text-mk-muted" role="status">
            {view.kind === 'signed_in' ? 'Taking you to your dashboard.' : 'This takes a few seconds.'}
          </p>
          {view.kind === 'signed_in' ? (
            <a href={view.destination} className="btn-brand">
              Continue
            </a>
          ) : null}
        </>
      ) : null}

      {view.kind === 'verify' ? (
        <EmailCodeStep email={view.email} onVerified={() => verified(view.sessionId, view.destination)} />
      ) : null}

      {view.kind === 'check_email' ? (
        <>
          <h1 className="text-2xl font-semibold">Your account is ready</h1>
          <p className="max-w-sm text-mk-muted">
            We sent a link to {view.emailHint ?? 'your email'} to set your password. Then log in to see your plan.
          </p>
          <Link href={`/auth/login?next=${encodeURIComponent(view.destination)}`} className="btn-brand">
            Log in
          </Link>
        </>
      ) : null}

      {view.kind === 'log_in' ? (
        <>
          <h1 className="text-2xl font-semibold">Payment done</h1>
          <p className="max-w-sm text-mk-muted">
            {view.emailHint ? `${view.emailHint} already has an account.` : 'You already have an account.'} Log in to
            see your plan.
          </p>
          <Link href={`/auth/login?next=${encodeURIComponent(view.destination)}`} className="btn-brand">
            Log in
          </Link>
        </>
      ) : null}

      {view.kind === 'error' ? (
        <>
          <h1 className="text-2xl font-semibold">We couldn’t find that checkout</h1>
          <p className="max-w-sm text-mk-muted">
            If you paid, check your email for a link to set your password, or log in.
          </p>
          <Link href="/auth/login" className="btn-brand">
            Log in
          </Link>
        </>
      ) : null}
    </main>
  )
}
