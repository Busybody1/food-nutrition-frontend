import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { OrbitBackdrop, type OrbitMark } from '@/components/marketing/home-hero'
import { LANDING_CTA_CLASS } from './cta-class'
import { LandingLink } from './landing-link'
import { LandingTopBar } from './shell'
import { HERO_CTA_ID } from './sticky-cta'

export function LandingHero({
  productName,
  title,
  lead,
  ctaHref,
  ctaLabel,
  trust,
  marks,
  children,
}: {
  productName: string
  title: ReactNode
  lead: ReactNode
  ctaHref: string
  ctaLabel: string
  trust: readonly string[]
  marks?: readonly OrbitMark[]
  children: ReactNode
}) {
  return (
    <section data-sheet-hero="">
      <div className="marketing-sheet marketing-sheet--hero pt-0">
        <div className="container-narrow absolute inset-x-0 top-0 z-20 mx-auto">
          <LandingTopBar productName={productName} />
        </div>
        <div className="container-narrow relative pb-12 pt-[84px] text-center sm:pt-[120px] md:pb-16 md:pt-36">
          <div className="relative">
            <div className="hidden md:block">
              <OrbitBackdrop marks={marks} />
            </div>
            <div className="relative z-10">
              <h1 className="marketing-display mx-auto max-w-3xl animate-rise-paint max-sm:text-[2.125rem]">{title}</h1>
              <p className="marketing-lead mt-3 text-balance animate-rise-paint sm:mt-5">{lead}</p>
              <div id={HERO_CTA_ID} className="mt-6 flex justify-center animate-rise stagger-3 sm:mt-8">
                <LandingLink href={ctaHref} className={LANDING_CTA_CLASS}>
                  {ctaLabel}
                </LandingLink>
              </div>
              <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm text-mk-muted animate-rise stagger-4 sm:mt-5 sm:gap-x-5">
                {trust.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 shrink-0 text-mk-green" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="relative z-10 mt-8 text-left animate-rise stagger-5 md:mt-14">{children}</div>
        </div>
      </div>
    </section>
  )
}

export function LandingEndCta({
  id,
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  id: string
  title: string
  description: string
  ctaHref: string
  ctaLabel: string
}) {
  return (
    <section id={id} className="marketing-cta-band">
      <div className="container-narrow text-center">
        <h2 className="marketing-h2 mx-auto max-w-2xl">{title}</h2>
        <p className="marketing-lead mt-4">{description}</p>
        <div className="mt-8 flex justify-center">
          <LandingLink href={ctaHref} className={LANDING_CTA_CLASS}>
            {ctaLabel}
          </LandingLink>
        </div>
      </div>
    </section>
  )
}
