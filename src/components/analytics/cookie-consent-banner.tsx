'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  needsConsentPrompt,
  onConsentSettingsOpen,
  openConsentSettings,
  saveConsent,
} from '@/lib/ads/consent'
import type { ConsentChoice } from '@/lib/ads/consent-rules'

export function CookieConsentBanner() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setOpen(needsConsentPrompt())
    return onConsentSettingsOpen(() => setOpen(true))
  }, [])

  if (!open) return null

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice)
    setOpen(false)
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie settings"
      className="fixed inset-x-0 bottom-0 z-[70] px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-mk-hair bg-white p-4 shadow-lg sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[14px] leading-relaxed text-mk-ink">
          We use cookies to measure site traffic and our ads.{' '}
          <Link href="/cookies" className="underline underline-offset-2">
            Cookie policy
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="btn-brand-outline" onClick={() => choose('denied')}>
            Reject
          </button>
          <button type="button" className="btn-brand" onClick={() => choose('granted')}>
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={openConsentSettings}
    >
      Cookie settings
    </button>
  )
}
