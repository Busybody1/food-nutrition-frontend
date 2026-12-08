import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { BarcodeIcon, BracketsCurlyIcon, DatabaseIcon, PulseIcon } from '@phosphor-icons/react/ssr'
import { MarketingHighlightStats, MarketingSectionHeader } from '@/components/marketing/marketing-shell'
import { MarketingSheet } from '@/components/marketing/marketing-sheet'
import { apiCheckoutSignupPath } from '@/lib/mcp/checkout-intent'
import { FOOD_DATABASE_SIZE_LABEL, SITE_URL } from '@/lib/site'
import { LANDING_CTA_CLASS } from '../_components/cta-class'
import { FeatureGrid, type FeatureItem } from '../_components/feature-demos'
import { LandingFaq, type LandingFaqItem } from '../_components/faq'
import { LandingEndCta, LandingHero } from '../_components/hero'
import { LandingLink } from '../_components/landing-link'
import { landingMetadata } from '../_components/landing-metadata'
import { PhotoTiles, type PhotoTileItem } from '../_components/photo-tiles'
import { fetchLandingPlans, type LandingPlan } from '../_components/plans'
import { PlayWhenVisible } from '../_components/play-when-visible'
import { LandingReviews } from '../_components/reviews'
import { LandingFooter } from '../_components/shell'
import { END_CTA_ID, StickyCta } from '../_components/sticky-cta'
import styles from '../_components/landing.module.css'
import { LANDING_VIEWPORT } from '../_components/viewport'
import { CodeDemo } from './code-demo'

export const revalidate = 3600

export const viewport = LANDING_VIEWPORT

export const metadata: Metadata = landingMetadata({
  subdomain: 'landing',
  title: 'Nutrition API for your app | Calorie API',
  description: `Calories and macros for ${FOOD_DATABASE_SIZE_LABEL} in one call. Food search, barcodes, restaurant meals and supermarket brands.`,
  siteName: 'Calorie API',
})

const SITE = SITE_URL.replace(/\/$/, '')
const PRICING_HREF = `${SITE}/pricing`
const CTA_LABEL = 'Get your API key'
const FOOD_COUNT = FOOD_DATABASE_SIZE_LABEL.replace(/\s*foods?$/i, '')

const STATS = [
  { icon: DatabaseIcon, value: FOOD_COUNT, label: 'foods in database' },
  { icon: BarcodeIcon, value: 'UPC + EAN', label: 'barcode lookup' },
  { icon: BracketsCurlyIcon, value: 'REST + JSON', label: 'any language' },
  { icon: PulseIcon, value: '99.9%', label: 'uptime target' },
]

const COVERAGE: readonly PhotoTileItem[] = [
  { photo: 'burger-plate', title: 'Restaurant meals', line: 'Menu items, ready to log.' },
  { photo: 'yogurt-bowl', title: 'Supermarket brands', line: 'Search by name or barcode.' },
  { photo: 'salad-plate', title: 'Fresh food', line: 'Verified values per 100 g.' },
]

const FEATURES: readonly FeatureItem[] = [
  { key: 'search', title: 'Food search', endpoint: 'GET /search/foods' },
  { key: 'barcode', title: 'Barcode lookup', endpoint: 'GET /search/barcode/{upc}' },
  { key: 'photo', title: 'Food photos', endpoint: 'POST /vision/calories', badge: 'Enterprise' },
  { key: 'portion', title: 'Any portion size', endpoint: 'GET /calc/portion' },
  { key: 'suggest', title: 'Autocomplete', endpoint: 'GET /search/suggest' },
  { key: 'recipe', title: 'Recipe totals', endpoint: 'POST /calc/recipe' },
  { key: 'targets', title: 'Daily targets', endpoint: 'GET /calc/macros' },
  { key: 'nutrients', title: 'Full nutrition facts', endpoint: 'GET /foods/{id}' },
]

const FAQS: readonly LandingFaqItem[] = [
  { q: 'How do I start?', a: 'Pick a plan and pay. Enter the code we email you, then copy your key.' },
  { q: 'Can I use it in a commercial app?', a: 'Yes, on the Plus or Enterprise plan.' },
  { q: 'Which foods are included?', a: `${FOOD_DATABASE_SIZE_LABEL}: fresh food, supermarket brands and restaurant meals.` },
  { q: 'Do you have barcode lookup?', a: 'Yes. Send a UPC or EAN code and get the product back.' },
  { q: 'Can I cancel any time?', a: 'Yes. Cancel from your account and you won’t be charged again.' },
]

const SPEED = [
  { name: 'Calorie API', calls: 1, time: '0.33 s', fill: 0.21, highlight: true },
  { name: 'Another popular nutrition API', calls: 4, time: '1.14 to 1.56 s', fill: 1, highlight: false },
]

function paidPlans(plans: LandingPlan[]): LandingPlan[] {
  return plans
    .filter(
      (plan) =>
        plan.id > 0 &&
        plan.plan_tier !== 'mcp' &&
        plan.monthly_price > 0 &&
        plan.monthly_price < 900 &&
        !['custom', 'enterprise'].includes(plan.name.toLowerCase())
    )
    .sort((a, b) => a.monthly_price - b.monthly_price)
    .slice(0, 3)
}

function usd(amount: number): string {
  return `$${Math.round(amount)}`
}

function calls(plan: LandingPlan): string {
  return plan.monthly_quota.toLocaleString('en-US')
}

function checkoutHref(plan: LandingPlan): string {
  return `${SITE}${apiCheckoutSignupPath(plan.id)}`
}

function PlanList({ plans }: { plans: LandingPlan[] }) {
  return (
    <ul className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-3 md:gap-5">
      {plans.map((plan, index) => (
        <li key={plan.id} className="flex flex-col rounded-[22px] border border-mk-hair bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-3 sm:block">
            <h3 className="text-base font-semibold text-mk-ink">{plan.name}</h3>
            <p className="flex items-end gap-1.5 sm:mt-4">
              <span className="text-[28px] font-bold leading-none tracking-[-0.03em] text-mk-ink tabular-nums sm:text-[44px] sm:tracking-[-0.035em]">
                {usd(plan.monthly_price)}
              </span>
              <span className="text-[13px] text-mk-muted sm:pb-1 sm:text-[15px]">/ month</span>
            </p>
          </div>
          <p className="mt-1 text-[13px] text-mk-muted sm:mt-2 sm:text-sm">{calls(plan)} calls a month</p>
          <div className="mt-4 sm:mt-auto sm:pt-6">
            <LandingLink
              href={checkoutHref(plan)}
              className={`${index === 0 ? 'btn-brand' : 'btn-brand-outline'} h-11 w-full px-2 text-[15px] font-semibold`}
            >
              {`Get ${plan.name}`}
            </LandingLink>
          </div>
        </li>
      ))}
    </ul>
  )
}

function SpeedRace() {
  return (
    <PlayWhenVisible className="mx-auto max-w-3xl">
      <ul className="space-y-4">
        {SPEED.map((row) => (
          <li
            key={row.name}
            className={`rounded-[22px] p-6 md:p-7 ${row.highlight ? 'border-2 border-brand bg-[#F0FCFD]' : 'border border-mk-hair bg-white shadow-card'}`}
          >
            <p className="flex items-baseline justify-between gap-4">
              <span className={`text-sm font-semibold sm:text-base ${row.highlight ? 'text-mk-ink' : 'text-mk-muted'}`}>{row.name}</span>
              <span className="whitespace-nowrap text-[20px] font-bold tracking-[-0.02em] text-mk-ink tabular-nums md:text-[28px]">
                {row.time}
              </span>
            </p>
            <span className={`mt-4 block h-3 overflow-hidden rounded-full ${row.highlight ? 'bg-white' : 'bg-mk-stage'}`}>
              <span className={`flex h-full gap-[3px] ${styles.grow}`} style={{ '--fill': row.fill } as CSSProperties}>
                {Array.from({ length: row.calls }, (_, index) => (
                  <span key={index} className={`h-full flex-1 rounded-full ${row.highlight ? 'bg-brand' : 'bg-[#c5cad3]'}`} />
                ))}
              </span>
            </span>
            <p className="mt-3 text-sm text-mk-muted">{row.calls === 1 ? '1 call' : `${row.calls} calls`}</p>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-center text-[13px] text-mk-muted">
        Time to show calories for 3 search results. Same computer, same foods, 8 Dec 2026.
      </p>
    </PlayWhenVisible>
  )
}

export default async function CalorieApiLandingPage() {
  const plans = paidPlans(await fetchLandingPlans())
  const entry = plans[0]
  const ctaHref = entry ? checkoutHref(entry) : PRICING_HREF
  const trust = entry ? [`${usd(entry.monthly_price)} a month`, `${calls(entry)} calls`, 'Cancel any time'] : ['Cancel any time']

  return (
    <div className={`marketing-page ${styles.page}`}>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <LandingHero
          productName="Calorie API"
          title="Nutrition API for your app"
          lead={`Calories and macros for ${FOOD_COUNT} foods, in one call.`}
          ctaHref={ctaHref}
          ctaLabel={CTA_LABEL}
          trust={trust}
        >
          <CodeDemo />
        </LandingHero>

        <LandingReviews title="Developers love it" />

        <MarketingSheet band aria-labelledby="api-coverage-heading">
          <div className="container-narrow">
            <MarketingSectionHeader id="api-coverage-heading" title="Every food your users eat" />
            <PhotoTiles items={COVERAGE} />
            <MarketingHighlightStats stats={STATS} className="mt-14 md:mt-20" />
          </div>
        </MarketingSheet>

        <MarketingSheet aria-labelledby="api-speed-heading">
          <div className="container-narrow">
            <MarketingSectionHeader id="api-speed-heading" title="1 call, not 4" />
            <SpeedRace />
          </div>
        </MarketingSheet>

        <MarketingSheet band aria-labelledby="api-features-heading">
          <div className="container-narrow">
            <MarketingSectionHeader id="api-features-heading" title="Everything your app needs" />
            <FeatureGrid items={FEATURES} />
          </div>
        </MarketingSheet>

        {plans.length ? (
          <MarketingSheet aria-labelledby="api-pricing-heading">
            <div className="container-narrow">
              <MarketingSectionHeader id="api-pricing-heading" title="Pick a plan" />
              <PlanList plans={plans} />
              <p className="mt-6 text-center text-sm text-mk-muted">
                Commercial apps need Plus or Enterprise.{' '}
                <a href={PRICING_HREF} className="whitespace-nowrap font-medium text-brand-strong underline underline-offset-4">
                  See all plans
                </a>
              </p>
            </div>
          </MarketingSheet>
        ) : null}

        <LandingFaq items={FAQS} />

        <LandingEndCta
          id={END_CTA_ID}
          title="Get your API key"
          description={entry ? `${calls(entry)} calls a month for ${usd(entry.monthly_price)}. Cancel any time.` : 'Cancel any time.'}
          ctaHref={ctaHref}
          ctaLabel={CTA_LABEL}
        />
      </main>
      <LandingFooter />
      <StickyCta>
        <LandingLink href={ctaHref} className={`${LANDING_CTA_CLASS} w-full`}>
          {CTA_LABEL}
        </LandingLink>
      </StickyCta>
    </div>
  )
}
