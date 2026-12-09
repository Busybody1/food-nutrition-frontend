import type { Metadata } from 'next'
import Image from 'next/image'
import {
  BarbellIcon,
  BarcodeIcon,
  BowlFoodIcon,
  CameraIcon,
  DatabaseIcon,
  HamburgerIcon,
  ScalesIcon,
  SparkleIcon,
  StorefrontIcon,
  TargetIcon,
} from '@phosphor-icons/react/ssr'
import type { OrbitMark } from '@/components/marketing/home-hero'
import { MarketingHighlightStats, MarketingSectionHeader } from '@/components/marketing/marketing-shell'
import { MarketingSheet } from '@/components/marketing/marketing-sheet'
import { MCP_ANNUAL_USD, MCP_MONTHLY_USD, MCP_PAID_LIMITS, annualAsMonthlyUsd, annualSavingsUsd, mcpOauthConnectEnabled } from '@/lib/mcp/catalog'
import { mcpCheckoutPath } from '@/lib/mcp/checkout-intent'
import { FOOD_DATABASE_SIZE_LABEL, SITE_URL } from '@/lib/site'
import { LANDING_CTA_CLASS } from '../_components/cta-class'
import { FeatureGrid, type FeatureItem } from '../_components/feature-demos'
import { LandingFaq, type LandingFaqItem } from '../_components/faq'
import { LandingEndCta, LandingHero } from '../_components/hero'
import { LandingLink } from '../_components/landing-link'
import { landingMetadata } from '../_components/landing-metadata'
import { PhotoTiles, type PhotoTileItem } from '../_components/photo-tiles'
import { fetchLandingPlans } from '../_components/plans'
import { LandingReviews } from '../_components/reviews'
import { LandingFooter } from '../_components/shell'
import { END_CTA_ID, StickyCta } from '../_components/sticky-cta'
import styles from '../_components/landing.module.css'
import { LANDING_VIEWPORT } from '../_components/viewport'
import { ChatDemo } from './chat-demo'
import { McpPlanCard } from './plan-card'

export const revalidate = 3600

export const viewport = LANDING_VIEWPORT

export const metadata: Metadata = landingMetadata({
  subdomain: 'mcp',
  title: 'Turn your AI agent into a personal trainer | Calorie MCP',
  description: `Calorie MCP gives your AI exact calories and macros from ${FOOD_DATABASE_SIZE_LABEL}, including restaurant and supermarket brands.`,
  siteName: 'Calorie MCP',
})

const SITE = SITE_URL.replace(/\/$/, '')
const MONTHLY_HREF = `${SITE}${mcpCheckoutPath('month')}`
const ANNUAL_HREF = `${SITE}${mcpCheckoutPath('year')}`
const CTA_LABEL = 'Get your personal trainer'
const FOOD_COUNT = FOOD_DATABASE_SIZE_LABEL.replace(/\s*foods?$/i, '')
const OAUTH = mcpOauthConnectEnabled()
const APPS = OAUTH
  ? 'Works in Claude, ChatGPT, Gemini, Grok, Claude Code, Cursor and any MCP app'
  : 'Works in Claude Code and Cursor'

const MARKS: readonly OrbitMark[] = [
  { icon: HamburgerIcon, ring: 2, angle: 200, tone: 'coral' },
  { icon: BarcodeIcon, ring: 2, angle: 340, tone: 'blue' },
  { icon: CameraIcon, ring: 2, angle: 110, tone: 'violet' },
  { icon: ScalesIcon, ring: 2, angle: 270, tone: 'green' },
  { icon: BarbellIcon, ring: 3, angle: 235, tone: 'violet' },
  { icon: SparkleIcon, ring: 3, angle: 5, tone: 'blue' },
  { icon: BowlFoodIcon, ring: 3, angle: 150, tone: 'coral' },
  { icon: TargetIcon, ring: 3, angle: 60, tone: 'green' },
]

const STATS = [
  { icon: DatabaseIcon, value: FOOD_COUNT, label: 'foods in database' },
  { icon: HamburgerIcon, value: 'Restaurants', label: 'menu items included' },
  { icon: StorefrontIcon, value: 'Brands', label: 'supermarket products' },
  { icon: BarcodeIcon, value: 'UPC + EAN', label: 'barcode lookup' },
]

const BENEFITS: readonly PhotoTileItem[] = [
  { photo: 'salad-plate', title: 'Lose fat', line: 'Stay under your calories, every day.' },
  { photo: 'steak-plate', title: 'Build muscle', line: 'Hit your protein, every day.' },
  { photo: 'pizza', title: 'Eat out', line: 'Restaurant meals, counted right.' },
]

const FEATURES: readonly FeatureItem[] = [
  { key: 'search', title: 'Search any food' },
  { key: 'barcode', title: 'Barcode lookup' },
  { key: 'photo', title: 'Calories from photos' },
  { key: 'portion', title: 'Any portion size' },
  { key: 'suggest', title: 'Autocomplete' },
  { key: 'recipe', title: 'Recipe totals' },
  { key: 'targets', title: 'Daily targets' },
  { key: 'nutrients', title: 'Full nutrition facts' },
]

const FAQS: readonly LandingFaqItem[] = [
  {
    q: 'Which apps does it work with?',
    a: OAUTH
      ? 'Claude, ChatGPT, Gemini, Grok, Claude Code, Cursor and any other app that supports MCP.'
      : 'Claude Code and Cursor.',
  },
  {
    q: 'How does the free trial work?',
    a: 'Pick yearly and you get 7 days free. Cancel before it ends and you pay nothing. Monthly starts right away.',
  },
  { q: 'Where do the numbers come from?', a: `Our database of ${FOOD_DATABASE_SIZE_LABEL}, not the AI’s memory.` },
  {
    q: 'How long does setup take?',
    a: OAUTH
      ? 'About two minutes. Add one link to your AI app and sign in.'
      : 'About two minutes. Copy your key into Claude Code or Cursor.',
  },
  { q: 'Can I cancel any time?', a: 'Yes. Cancel from your account and you won’t be charged again.' },
]

async function mcpPrices() {
  const plans = await fetchLandingPlans('mcp')
  const plan = plans.find((item) => item.plan_tier === 'mcp')
  const monthly = plan && plan.monthly_price > 0 ? plan.monthly_price : MCP_MONTHLY_USD
  const annual = plan?.annual_price && plan.annual_price > 0 ? plan.annual_price : MCP_ANNUAL_USD
  return { monthly, annual, annualMonthly: annualAsMonthlyUsd(annual), savings: annualSavingsUsd(monthly, annual) }
}

function GuessVsExact() {
  return (
    <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] border border-mk-hair bg-white shadow-card md:col-span-2 md:aspect-[16/7] lg:col-span-1 lg:aspect-auto lg:min-h-[260px]">
        <Image
          src="/images/lp/burger-wide.webp"
          alt=""
          fill
          sizes="(min-width: 1024px) 330px, (min-width: 768px) 720px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="rounded-[22px] border border-mk-hair bg-white p-7 shadow-card">
        <p className="text-sm font-semibold text-mk-muted">Your AI on its own</p>
        <p className="mt-5 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-mk-muted">
          “Around 1,000 to 1,200 calories.”
        </p>
        <div className="mt-8 h-2 rounded-full bg-mk-stage">
          <div className="ml-[18%] h-full w-[46%] rounded-full bg-[linear-gradient(90deg,transparent,#c5cad3_30%,#c5cad3_70%,transparent)]" />
        </div>
        <p className="mt-2 text-[13px] text-mk-muted">A guess</p>
      </div>
      <div className="rounded-[22px] border-2 border-brand bg-[#F0FCFD] p-7">
        <p className="text-sm font-semibold text-brand-strong">With Calorie MCP</p>
        <p className="mt-5 text-[44px] font-bold leading-none tracking-[-0.035em] text-mk-ink tabular-nums">1,060 kcal</p>
        <p className="mt-3 text-[15px] text-mk-body">Big Mac 580 + large fries 480</p>
        <p className="mt-6 text-[13px] text-mk-muted">Looked up, not guessed</p>
      </div>
    </div>
  )
}

export default async function CalorieMcpLandingPage() {
  const price = await mcpPrices()
  const included = [
    'All 8 tools',
    `${MCP_PAID_LIMITS.perMonth.toLocaleString('en-US')} lookups a month`,
    `${MCP_PAID_LIMITS.visionMonth} food photos a month`,
  ]

  return (
    <div className={`marketing-page ${styles.page}`}>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <LandingHero
          productName="Calorie MCP"
          title="Turn your AI agent into a personal trainer"
          lead="Exact calories for everything you eat."
          ctaHref={ANNUAL_HREF}
          ctaLabel={CTA_LABEL}
          trust={['7 days free', `Then $${price.annualMonthly} a month, billed yearly`, 'Cancel any time']}
          marks={MARKS}
        >
          <ChatDemo apps={APPS} />
        </LandingHero>

        <LandingReviews title="People love it" />

        <MarketingSheet band aria-labelledby="mcp-goal-heading">
          <div className="container-narrow">
            <MarketingSectionHeader id="mcp-goal-heading" title="Reach your goal faster" />
            <PhotoTiles items={BENEFITS} />
          </div>
        </MarketingSheet>

        <MarketingSheet aria-labelledby="mcp-problem-heading">
          <div className="container-narrow">
            <MarketingSectionHeader
              id="mcp-problem-heading"
              title={
                <>
                  Your AI guesses.
                  <br />
                  Calorie MCP knows.
                </>
              }
              description="Your AI guesses every food, and each guess can be 100 calories off or more. By the end of the day, you might eat 500 calories more than it told you. To lose weight, you need exact numbers. Give your AI the tools that have them."
            />
            <GuessVsExact />
            <MarketingHighlightStats stats={STATS} className="mt-14 md:mt-20" />
          </div>
        </MarketingSheet>

        <MarketingSheet band aria-labelledby="mcp-features-heading">
          <div className="container-narrow">
            <MarketingSectionHeader id="mcp-features-heading" title="Everything it can do" />
            <FeatureGrid items={FEATURES} />
          </div>
        </MarketingSheet>

        <MarketingSheet aria-labelledby="mcp-pricing-heading">
          <div className="container-narrow">
            <MarketingSectionHeader id="mcp-pricing-heading" title="Start your free week" />
            <McpPlanCard
              monthly={price.monthly}
              annual={price.annual}
              annualMonthly={price.annualMonthly}
              savings={price.savings}
              monthlyHref={MONTHLY_HREF}
              annualHref={ANNUAL_HREF}
              included={included}
              trialLine="7 days free, cancel any time"
              monthlyLine="Cancel any time"
              ctaLabel={CTA_LABEL}
            />
          </div>
        </MarketingSheet>

        <LandingFaq items={FAQS} />

        <LandingEndCta
          id={END_CTA_ID}
          title="Get your personal trainer"
          description={`7 days free, then $${price.annualMonthly} a month, billed yearly. Cancel any time.`}
          ctaHref={ANNUAL_HREF}
          ctaLabel={CTA_LABEL}
        />
      </main>
      <LandingFooter />
      <StickyCta>
        <LandingLink href={ANNUAL_HREF} className={`${LANDING_CTA_CLASS} w-full`}>
          {CTA_LABEL}
        </LandingLink>
      </StickyCta>
    </div>
  )
}
