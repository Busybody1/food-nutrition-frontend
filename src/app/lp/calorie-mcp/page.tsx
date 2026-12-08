import type { Metadata } from 'next'
import type { ComponentType } from 'react'
import {
  BarcodeIcon,
  CameraIcon,
  CheckCircleIcon,
  CheckIcon,
  CookingPotIcon,
  ListMagnifyingGlassIcon,
  MagnifyingGlassIcon,
  RobotIcon,
  ScalesIcon,
  StorefrontIcon,
  TargetIcon,
  TextAaIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react/ssr'
import { MCP_ANNUAL_USD, MCP_MONTHLY_USD, MCP_PAID_LIMITS, annualAsMonthlyUsd, annualSavingsUsd } from '@/lib/mcp/catalog'
import { mcpCheckoutPath } from '@/lib/mcp/checkout-intent'
import { FOOD_DATABASE_SIZE_LABEL, SITE_URL } from '@/lib/site'
import { LandingFaq, type LandingFaqItem } from '../_components/faq'
import { LandingLink } from '../_components/landing-link'
import { fetchLandingPlans } from '../_components/plans'
import { Reveal } from '../_components/reveal'
import { LandingReviews } from '../_components/reviews'
import { LandingFooter, LandingTopBar } from '../_components/shell'
import { ChatDemo } from './chat-demo'

export const revalidate = 3600

export const metadata: Metadata = {
  title: { absolute: 'Turn your AI agent into a personal trainer | Calorie MCP' },
  description: `Calorie MCP gives Claude Code and Cursor exact calories and macros from ${FOOD_DATABASE_SIZE_LABEL}, including branded and restaurant items.`,
  robots: { index: false, follow: false },
}

const SITE = SITE_URL.replace(/\/$/, '')
const MONTHLY_HREF = `${SITE}${mcpCheckoutPath('month')}`
const ANNUAL_HREF = `${SITE}${mcpCheckoutPath('year')}`
const CTA_LABEL = 'Get your personal trainer'
const CTA_CLASS = 'btn-brand h-12 px-6 text-[16px]'

type Icon = ComponentType<{ size?: number; weight?: 'regular' | 'bold' | 'duotone'; className?: string; 'aria-hidden'?: boolean }>

const BENEFITS: { icon: Icon; title: string; body: string }[] = [
  {
    icon: TargetIcon,
    title: 'Stay on target',
    body: 'Losing fat or building muscle comes down to eating the right amount. Exact numbers make your daily target easier to hit.',
  },
  {
    icon: StorefrontIcon,
    title: 'Restaurant and branded food',
    body: 'Big Macs, protein bars and supermarket brands are looked up by name or barcode, not estimated.',
  },
  {
    icon: RobotIcon,
    title: 'Ask any time',
    body: 'Your assistant totals your day, plans meals and checks your macros whenever you ask, inside Claude Code or Cursor.',
  },
]

const FEATURES: { icon: Icon; title: string; body: string }[] = [
  { icon: MagnifyingGlassIcon, title: 'Search foods', body: 'Find any food by name, with calories and macros per 100 g.' },
  { icon: ListMagnifyingGlassIcon, title: 'Full nutrient panel', body: 'Vitamins, minerals, fibre and sugar for any food.' },
  { icon: TextAaIcon, title: 'Autocomplete', body: 'Quick suggestions while you type a food name.' },
  { icon: BarcodeIcon, title: 'Barcode lookup', body: 'Send a UPC or EAN code and get the product’s nutrition.' },
  { icon: ScalesIcon, title: 'Portions in grams', body: 'Scale any food to the amount you actually ate.' },
  { icon: CookingPotIcon, title: 'Recipe totals', body: 'Add up a recipe and split it into servings.' },
  { icon: TargetIcon, title: 'Daily targets', body: 'Calorie and macro targets from your age, weight, height, activity and goal.' },
  { icon: CameraIcon, title: 'Food photo estimate', body: 'Send a meal photo and get an estimate of what is on the plate.' },
]

const FAQS: readonly LandingFaqItem[] = [
  {
    q: 'Which AI apps does it work with?',
    a: 'Claude Code and Cursor, connected with an API key from your dashboard. Browser sign-in for the Claude apps is not switched on yet.',
  },
  {
    q: 'How does the free trial work?',
    a: 'You start the trial with a card. Cancel before it ends and you pay nothing. Otherwise the plan continues at the monthly or annual price you chose.',
  },
  {
    q: 'Does it keep a food diary?',
    a: 'No. Calorie MCP looks foods up. Your assistant can keep your log in a file in your project.',
  },
  {
    q: 'Where does the nutrition data come from?',
    a: `${FOOD_DATABASE_SIZE_LABEL}: generic foods, supermarket brands and restaurant items. Barcodes we do not have are checked against Open Food Facts.`,
  },
  {
    q: 'How long does setup take?',
    a: 'A few minutes. Start the trial, copy your key from the dashboard and add the server to Claude Code or Cursor. The setup guide walks you through it.',
  },
  {
    q: 'Can I use it for my business or app?',
    a: 'Calorie MCP is for personal use. For apps and businesses, use the Calorie API.',
  },
]

async function mcpPrices() {
  const plans = await fetchLandingPlans('mcp')
  const plan = plans.find((item) => item.plan_tier === 'mcp')
  const monthly = plan && plan.monthly_price > 0 ? plan.monthly_price : MCP_MONTHLY_USD
  const annual = plan?.annual_price && plan.annual_price > 0 ? plan.annual_price : MCP_ANNUAL_USD
  return { monthly, annual, annualMonthly: annualAsMonthlyUsd(annual), savings: annualSavingsUsd(monthly, annual) }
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

export default async function CalorieMcpLandingPage() {
  const price = await mcpPrices()
  const included = [
    `${MCP_PAID_LIMITS.perMonth.toLocaleString('en-US')} food lookups a month`,
    `${MCP_PAID_LIMITS.results} foods per search`,
    `${MCP_PAID_LIMITS.visionMonth} food photos a month`,
    'Works in Claude Code and Cursor',
    'Free trial, cancel any time',
  ]
  const trialNote = `Free trial. Card required, cancel before it ends and you pay nothing. Then $${price.monthly} a month.`

  return (
    <div className="min-h-full bg-white text-mk-ink">
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-5 outline-none">
        <LandingTopBar productName="Calorie MCP" />

        <section className="grid gap-12 py-12 md:grid-cols-[1fr_1.05fr] md:items-center md:py-16">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#067a88]">
              Calorie MCP for Claude Code and Cursor
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-tight md:text-[56px]">
              Turn your AI agent into a personal trainer
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-mk-muted">
              Your assistant looks up every food in {FOOD_DATABASE_SIZE_LABEL}, including branded and restaurant
              items, so the calories and macros it gives you are exact, not guessed.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3">
              <LandingLink href={MONTHLY_HREF} className={CTA_CLASS}>
                {CTA_LABEL}
              </LandingLink>
              <p className="max-w-md text-[14px] text-mk-muted">{trialNote}</p>
            </div>
          </div>
          <ChatDemo />
        </section>

        <LandingReviews title="What people say" />

        <section className="border-t border-mk-hair py-16">
          <SectionTitle eyebrow="Why it works" title="Hit your goal with numbers you can trust" />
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
            title="AI assistants guess calories"
            lead="Claude, ChatGPT and Grok answer from general training data. They don’t know the exact item on a menu or the brand in your fridge, so the numbers drift, and so does your progress."
          />
          <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
            <Reveal className="rounded-2xl bg-mk-stage p-6">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-mk-muted">
                <WarningCircleIcon size={20} weight="bold" aria-hidden /> Without Calorie MCP
              </p>
              <p className="mt-4 text-lg leading-relaxed">“A Big Mac and large fries is roughly 1,000 to 1,200 calories.”</p>
              <p className="mt-3 text-[13px] text-mk-muted">A typical estimate from general knowledge.</p>
            </Reveal>
            <Reveal className="rounded-2xl bg-[#e6fafc] p-6" delayMs={120}>
              <p className="flex items-center gap-2 text-[14px] font-semibold text-[#067a88]">
                <CheckCircleIcon size={20} weight="bold" aria-hidden /> With Calorie MCP
              </p>
              <p className="mt-4 text-lg leading-relaxed">
                “Big Mac 580 kcal, large fries 480 kcal: 1,060 kcal, with protein, carbs and fat for each.”
              </p>
              <p className="mt-3 text-[13px] text-mk-muted">Looked up in the Calorie MCP database.</p>
            </Reveal>
          </div>
          <p className="mx-auto mt-10 max-w-2xl text-center text-lg leading-relaxed text-mk-muted">
            Calorie MCP connects your assistant to {FOOD_DATABASE_SIZE_LABEL} with a large branded database, so it
            can tell you exactly what you ate and keep your weight loss or muscle gain on track.
          </p>
        </section>

        <section className="border-t border-mk-hair py-16">
          <SectionTitle eyebrow="Features" title="Everything your assistant can do" />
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

        <section className="border-t border-mk-hair py-16" aria-labelledby="mcp-landing-pricing">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#067a88]">Pricing</p>
            <h2 id="mcp-landing-pricing" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              One plan, two ways to pay
            </h2>
          </div>
          <div className="mx-auto mt-12 grid max-w-3xl gap-5 md:grid-cols-2">
            <div className="flex flex-col rounded-2xl border border-mk-hair p-6">
              <h3 className="font-semibold">Monthly</h3>
              <p className="mt-3">
                <span className="text-4xl font-semibold tracking-tight">${price.monthly}</span>
                <span className="text-mk-muted"> / month</span>
              </p>
              <LandingLink href={MONTHLY_HREF} className="btn-brand mt-6 h-11 w-full">
                {CTA_LABEL}
              </LandingLink>
            </div>
            <div className="relative flex flex-col rounded-2xl border-2 border-[#0ac5d7] p-6">
              <span className="absolute -top-3 right-5 rounded-full bg-[#0ac5d7] px-3 py-0.5 text-[12px] font-semibold text-white">
                Best value
              </span>
              <h3 className="font-semibold">Annual</h3>
              <p className="mt-3">
                <span className="text-4xl font-semibold tracking-tight">${price.annualMonthly}</span>
                <span className="text-mk-muted"> / month</span>
              </p>
              <p className="mt-1 text-[14px] text-mk-muted">
                ${price.annual} a year{price.savings > 0 ? `, save $${price.savings}` : ''}
              </p>
              <LandingLink href={ANNUAL_HREF} className="btn-brand mt-6 h-11 w-full">
                Get the annual plan
              </LandingLink>
            </div>
          </div>
          <ul className="mx-auto mt-8 grid max-w-3xl gap-2 sm:grid-cols-2">
            {included.map((line) => (
              <li key={line} className="flex items-center gap-2 text-[15px] text-mk-muted">
                <CheckIcon size={16} weight="bold" className="text-[#067a88]" aria-hidden /> {line}
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-6 max-w-3xl text-[13px] text-mk-muted">
            Personal use. Building an app? Use the{' '}
            <a href={`${SITE}/nutrition-api`} className="underline underline-offset-2">
              Calorie API
            </a>
            .
          </p>
        </section>

        <LandingFaq items={FAQS} />

        <section className="flex flex-col items-center gap-4 border-t border-mk-hair py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Get your personal trainer</h2>
          <p className="max-w-md text-mk-muted">{trialNote}</p>
          <LandingLink href={MONTHLY_HREF} className={CTA_CLASS}>
            {CTA_LABEL}
          </LandingLink>
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}
