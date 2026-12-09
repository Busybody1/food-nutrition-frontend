'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { LANDING_CTA_CLASS } from '../_components/cta-class'
import { LandingLink } from '../_components/landing-link'

type Interval = 'month' | 'year'

export function McpPlanCard({
  monthly,
  annual,
  annualMonthly,
  savings,
  monthlyHref,
  annualHref,
  included,
  trialLine,
  monthlyLine,
  ctaLabel,
}: {
  monthly: number
  annual: number
  annualMonthly: number
  savings: number
  monthlyHref: string
  annualHref: string
  included: readonly string[]
  trialLine: string
  monthlyLine: string
  ctaLabel: string
}) {
  const [interval, setBilling] = useState<Interval>('year')
  const yearly = interval === 'year'
  const lines = [...included, yearly ? trialLine : monthlyLine]

  return (
    <div className="mx-auto w-full max-w-[440px] rounded-[22px] border border-mk-hair bg-white shadow-float">
      <div className="p-6 sm:p-8">
        <div className="grid grid-cols-2 rounded-full bg-mk-stage p-1 text-[14px] font-semibold" role="radiogroup" aria-label="Billing">
          {(['month', 'year'] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={interval === option}
              onClick={() => setBilling(option)}
              className={`h-10 rounded-full transition-colors ${interval === option ? 'bg-white text-mk-ink shadow-card' : 'text-mk-muted'}`}
            >
              {option === 'month' ? 'Monthly' : 'Yearly'}
            </button>
          ))}
        </div>

        <p className="mt-8 flex items-end gap-2">
          <span className="text-[56px] font-semibold leading-none tracking-tight tabular-nums">
            ${yearly ? annualMonthly : monthly}
          </span>
          <span className="pb-1.5 text-[16px] text-mk-muted">/ month</span>
        </p>
        <p className="mt-2 h-5 text-[14px] text-mk-muted">
          {yearly ? `$${annual} a year${savings > 0 ? `, save $${savings}` : ''}` : 'Billed monthly'}
        </p>

        <ul className="mt-6 space-y-3">
          {lines.map((line) => (
            <li key={line} className="flex items-center gap-3 text-[15px] text-mk-ink">
              <Check className="h-4 w-4 shrink-0 text-mk-green" aria-hidden />
              {line}
            </li>
          ))}
        </ul>

        <LandingLink href={yearly ? annualHref : monthlyHref} className={`${LANDING_CTA_CLASS} mt-8 w-full`}>
          {ctaLabel}
        </LandingLink>
      </div>
    </div>
  )
}
