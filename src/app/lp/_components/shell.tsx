import Image from 'next/image'
import Link from 'next/link'
import { CookieSettingsButton } from '@/components/analytics/cookie-consent-banner'
import { LOGO_ALT, SITE_URL } from '@/lib/site'

const SITE = SITE_URL.replace(/\/$/, '')

export function LandingTopBar({ productName }: { productName: string }) {
  return (
    <div className="flex justify-end pt-5">
      <span className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-tight">
        <span className="relative h-8 w-8 overflow-hidden rounded-lg border border-mk-hair bg-white">
          <Image src="/logos/busybody-logo.png" alt={LOGO_ALT} fill sizes="32px" className="object-contain p-1.5" priority />
        </span>
        {productName}
      </span>
    </div>
  )
}

export function LandingFooter() {
  return (
    <footer className="border-t border-mk-hair">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-6 text-[13px] text-mk-muted">
        <span>© {new Date().getFullYear()} BusyBody FIT LTD</span>
        <Link href={`${SITE}/privacy`} className="hover:text-mk-ink">
          Privacy
        </Link>
        <Link href={`${SITE}/terms`} className="hover:text-mk-ink">
          Terms
        </Link>
        <CookieSettingsButton className="hover:text-mk-ink" />
      </div>
    </footer>
  )
}
