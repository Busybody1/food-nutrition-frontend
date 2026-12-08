'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { GuestApiError, resendCheckoutCode, verifyCheckoutEmail } from '@/lib/checkout/guest-api'
import { EMAIL_CODE_LENGTH, RESEND_COOLDOWN_SECONDS, cleanEmailCode } from '@/lib/checkout/guest-checkout'

type Note = { tone: 'error' | 'info'; text: string }

export function EmailCodeStep({ email, onVerified }: { email: string; onVerified: () => void }) {
  const [code, setCode] = useState('')
  const [checking, setChecking] = useState(false)
  const [sending, setSending] = useState(false)
  const [note, setNote] = useState<Note | null>(null)
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    input.current?.focus()
  }, [])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((left) => Math.max(0, left - 1)), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const ready = code.length === EMAIL_CODE_LENGTH

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!ready || checking) return
    setChecking(true)
    setNote(null)
    try {
      await verifyCheckoutEmail(email, code)
      onVerified()
    } catch (error) {
      const tooMany = error instanceof GuestApiError && error.status === 429
      setNote({
        tone: 'error',
        text: tooMany ? 'Too many tries. Send a new code.' : 'That code didn’t work. Check it or send a new one.',
      })
      setChecking(false)
    }
  }

  const resend = async () => {
    if (cooldown > 0 || sending) return
    setSending(true)
    setNote(null)
    try {
      await resendCheckoutCode(email)
      setCode('')
      setNote({ tone: 'info', text: 'New code sent.' })
      input.current?.focus()
    } catch {
      setNote({ tone: 'error', text: 'Couldn’t send a code. Try again in a minute.' })
    } finally {
      setCooldown(RESEND_COOLDOWN_SECONDS)
      setSending(false)
    }
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">Check your email</h1>
      <p className="max-w-sm text-mk-muted">
        Enter the code we sent to
        <span className="block font-medium text-mk-ink [overflow-wrap:anywhere]">{email}</span>
      </p>
      <form onSubmit={submit} className="mt-2 flex w-full max-w-xs flex-col gap-3">
        <label htmlFor="checkout-email-code" className="sr-only">
          Code
        </label>
        <input
          ref={input}
          id="checkout-email-code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={EMAIL_CODE_LENGTH}
          placeholder="000000"
          value={code}
          onChange={(event) => {
            setCode(cleanEmailCode(event.target.value))
            setNote(null)
          }}
          className="marketing-input h-14 pl-[0.5em] text-center font-mono text-2xl tracking-[0.5em]"
        />
        {note ? (
          <p
            role={note.tone === 'error' ? 'alert' : 'status'}
            className={`text-sm ${note.tone === 'error' ? 'text-error-500' : 'text-mk-muted'}`}
          >
            {note.text}
          </p>
        ) : null}
        <button type="submit" className="btn-brand w-full" disabled={!ready || checking}>
          {checking ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Checking" /> : 'Continue'}
        </button>
      </form>
      <button
        type="button"
        onClick={resend}
        disabled={cooldown > 0 || sending}
        className="text-sm font-medium text-brand-strong disabled:text-mk-muted"
      >
        {cooldown > 0 ? `Send a new code in ${cooldown}s` : 'Send a new code'}
      </button>
    </>
  )
}
