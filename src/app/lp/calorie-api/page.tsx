import type { Metadata } from 'next'
import type { ComponentType } from 'react'
import {
  BarcodeIcon,
  CameraIcon,
  CheckCircleIcon,
  CodeIcon,
  CookingPotIcon,
  LightningIcon,
  ListMagnifyingGlassIcon,
  MagnifyingGlassIcon,
  StorefrontIcon,
  TargetIcon,
  TextAaIcon,
  WarningCircleIcon,
  DatabaseIcon,
} from '@phosphor-icons/react/ssr'
import { apiCheckoutSignupPath } from '@/lib/mcp/checkout-intent'
import { ENTRY_PLAN_PRICE_USD, FOOD_DATABASE_SIZE_LABEL, FREE_TIER_CALLS, SITE_URL } from '@/lib/site'
import { LandingFaq, type LandingFaqItem } from '../_components/faq'
import { LandingLink } from '../_components/landing-link'
import { fetchLandingPlans, type LandingPlan } from '../_components/plans'
import { Reveal } from '../_components/reveal'
import { LandingReviews } from '../_components/reviews'
import { LandingFooter, LandingTopBar } from '../_components/shell'
import { CodeDemo } from './code-demo'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Nutrition API for your app',
  description: `Search ${FOOD_DATABASE_SIZE_LABEL} by name or barcode and get calories and macros in one call. ${FREE_TIER_CALLS.toLocaleString('en-US')} free calls a month, no card.`,
  robots: { index: false, follow: false },
}

const SITE = SITE_URL.replace(/\/$/, '')
const SIGNUP_HREF = `${SITE}/auth/register?intent=api`
const CTA_LABEL = 'Get a free API key'
const CTA_CLASS = 'btn-brand h-12 px-6 text-[16px]'
const FREE_NOTE = `${FREE_TIER_CALLS.toLocaleString('en-US')} free calls a month. No card. Paid plans from $${ENTRY_PLAN_PRICE_USD} a month.`

type Icon = ComponentType<{ size?: number; weight?: 'regular' | 'bold' | 'duotone'; className?: string; 'aria-hidden'?: boolean }>

const BENEFITS: { icon: Icon; title: string; body: string }[] = [
  {
    icon: LightningIcon,
    title: 'One call per search',
    body: 'Search results already include calories and macros, so your app never needs a second lookup for every food.',
  },
  {
    icon: StorefrontIcon,
    title: 'Branded and restaurant foods',
    body: `Supermarket brands, restaurant menus and generic foods, in ${FOOD_DATABASE_SIZE_LABEL}.`,
  },
  {
    icon: CodeIcon,
    title: 'Simple REST and JSON',
    body: 'One API key header and plain JSON numbers, per 100 g with real portion sizes.',
  },
]

const FEATURES: { icon: Icon; title: string; body: string }[] = [
  { icon: MagnifyingGlassIcon, title: 'Food search', body: 'Search by name and get calories, protein, carbs and fat in every result.' },
  { icon: TextAaIcon, title: 'Autocomplete', body: 'Fast suggestions for a search-as-you-type box.' },
  { icon: ListMagnifyingGlassIcon, title: 'Food details', body: 'The full nutrient panel and portion sizes for one food.' },
  { icon: BarcodeIcon, title: 'Barcode lookup', body: 'UPC or EAN to nutrition, with Open Food Facts as a fallback.' },
  { icon: CookingPotIcon, title: 'Portions and recipes', body: 'Scale foods to grams and total a recipe per serving.' },
  { icon: TargetIcon, title: 'Macro targets', body: 'Daily calorie and macro targets from body stats and a goal.' },
  { icon: DatabaseIcon, title: FOOD_DATABASE_SIZE_LABEL, body: 'Generic, branded and restaurant foods, not limited to the US.' },
  { icon: CameraIcon, title: 'Food photo calories', body: 'Image to calories for apps on the Enterprise plan.' },
]

const FAQS: readonly LandingFaqItem[] = [
  {
    q: 'Is there a free plan?',
    a: `Yes. ${FREE_TIER_CALLS.toLocaleString('en-US')} calls a month with no card, for testing and non-commercial use.`,
  },
  {
    q: 'Can I use it in a commercial app?',
    a: 'Yes, on the Plus or Enterprise plan. Plus also lets you cache a response for up to 30 days.',
  },
  {
    q: 'What foods are included?',
    a: `${FOOD_DATABASE_SIZE_LABEL}: generic foods, supermarket brands and restaurant items, with portion sizes in grams.`,
  },
  {
    q: 'Can I download the whole database?',
    a: 'No. Calorie API is a query service. Cache the foods your users actually log instead.',
  },
  {
    q: 'Do you have barcode lookup?',
    a: 'Yes. Send a UPC or EAN code. Codes we do not have are checked against Open Food Facts.',
  },
  {
    q: 'How do I get started?',
    a: 'Create a free account, copy your API key from the dashboard and make your first search. The docs have examples in several languages.',
  },
]

const FALLBACK_PLANS: LandingPlan[] = [
  { id: 1, name: 'Free', monthly_price: 0, annual_price: null, monthly_quota: FREE_TIER_CALLS, plan_tier: 'basic' },
]

function visiblePlans(plans: LandingPlan[]): LandingPlan[] {
  const list = plans.filter(
    (plan) => plan.plan_tier !== 'mcp' && plan.monthly_price < 900 && !['custom', 'enterprise'].includes(plan.name.toLowerCase())
  )
  return (list.length ? list : FALLBACK_PLANS).sort((a, b) => a.monthly_price - b.monthly_price).slice(0, 4)
}

function SectionTitle({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow ? <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#067a88]">{eyebrow}</p> : null}
      <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
      {lead ? <p className="mt-4 text-lg leading-relaxed text-mk-muted">{lead}</p> : null}
    </div>
  )
}

export default async function CalorieApiLandingPage() {
  const plans = visiblePlans(await fetchLandingPlans())

  return (
    <div className="min-h-full bg-white text-mk-ink">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-5 outline-none">
        <LandingTopBar productName="Calorie API" />

        <section className="grid gap-12 py-12 md:grid-cols-[1fr_1.05fr] md:items-center md:py-16">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#067a88]">Calorie API</p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-tight md:text-[56px]">
              Nutrition API for your app
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-mk-muted">
              Search {FOOD_DATABASE_SIZE_LABEL} by name or barcode. Every result comes back with calories, protein,
              carbs and fat, in one call.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3">
              <LandingLink href={SIGNUP_HREF} className={CTA_CLASS}>
                {CTA_LABEL}
              </LandingLink>
              <p className="max-w-md text-[14px] text-mk-muted">{FREE_NOTE}</p>
            </div>
          </div>
          <CodeDemo />
        </section>

        <LandingReviews title="What developers say" />

        <section className="border-t border-mk-hair py-16">
          <SectionTitle eyebrow="Why it works" title="Ship nutrition features faster" />
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {BENEFITS.map((item, index) => (
              <Reveal key={item.title} delayMs={index * 90}>
                <item.icon size={28} weight="duotone" className="text-[#067a88]" aria-hidden />
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-mk-muted">{item.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="border-t border-mk-hair py-16">
          <SectionTitle
            eyebrow="The problem"
            title="Food data shouldn’t slow your app down"
            lead="Some nutrition APIs return names only, so your app makes one more call for every result. Free government data has few branded or restaurant items."
          />
          <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
            <Reveal className="rounded-2xl bg-mk-stage p-6">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-mk-muted">
                <WarningCircleIcon size={20} weight="bold" aria-hidden /> A popular recipe and nutrition API
              </p>
              <p className="mt-4 text-lg leading-relaxed">4 calls and 1.14 to 1.56 seconds to show calories for 3 search results.</p>
              <p className="mt-3 text-[13px] text-mk-muted">Search returns names only, then one call per food.</p>
            </Reveal>
            <Reveal className="rounded-2xl bg-[#e6fafc] p-6" delayMs={120}>
              <p className="flex items-center gap-2 text-[14px] font-semibold text-[#067a88]">
                <CheckCircleIcon size={20} weight="bold" aria-hidden /> Calorie API
              </p>
              <p className="mt-4 text-lg leading-relaxed">1 call and 0.33 seconds for the same 3 results, with calories and macros.</p>
              <p className="mt-3 text-[13px] text-mk-muted">Same computer, same foods, tested 8 December 2026.</p>
            </Reveal>
          </div>
        </section>

        <section className="border-t border-mk-hair py-16">
          <SectionTitle eyebrow="Features" title="Everything your app needs for food data" />
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((item, index) => (
              <Reveal key={item.title} delayMs={(index % 4) * 80}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#e6fafc] text-[#067a88]">
                  <item.icon size={22} weight="bold" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-mk-muted">{item.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="border-t border-mk-hair py-16" aria-labelledby="api-landing-pricing">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#067a88]">Pricing</p>
            <h2 id="api-landing-pricing" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              Start free, upgrade when you grow
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => {
              const free = plan.monthly_price <= 0
              return (
                <div key={plan.id} className="flex flex-col rounded-2xl border border-mk-hair p-6">
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="mt-3">
                    <span className="text-4xl font-semibold tracking-tight">${Math.round(plan.monthly_price)}</span>
                    <span className="text-mk-muted"> / month</span>
                  </p>
                  <p className="mt-1 text-[14px] text-mk-muted">
                    {plan.monthly_quota.toLocaleString('en-US')} calls a month{free ? ', no card' : ''}
                  </p>
                  <LandingLink
                    href={free ? SIGNUP_HREF : `${SITE}${apiCheckoutSignupPath(plan.id)}`}
                    className={`${free ? 'btn-brand' : 'btn-brand-outline'} mt-6 h-11 w-full`}
                  >
                    {free ? CTA_LABEL : `Choose ${plan.name}`}
                  </LandingLink>
                </div>
              )
            })}
          </div>
          <p className="mt-6 text-center text-[13px] text-mk-muted">
            Commercial apps need Plus or Enterprise. Need more?{' '}
            <a href={`${SITE}/pricing`} className="underline underline-offset-2">
              See Enterprise
            </a>
            .
          </p>
        </section>

        <LandingFaq items={FAQS} />

        <section className="flex flex-col items-center gap-4 border-t border-mk-hair py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Start with a free key</h2>
          <p className="max-w-md text-mk-muted">{FREE_NOTE}</p>
          <LandingLink href={SIGNUP_HREF} className={CTA_CLASS}>
            {CTA_LABEL}
          </LandingLink>
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}
