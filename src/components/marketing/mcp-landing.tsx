import Link from 'next/link'
import { BarcodeIcon, CameraIcon, ForkKnifeIcon, MagnifyingGlassIcon, ScalesIcon, TargetIcon } from '@phosphor-icons/react/ssr'
import type { MarketingIcon } from '@/components/marketing/marketing-shell'
import {
  MarketingCtaBand,
  MarketingFeatureGrid,
  MarketingIconDisc,
  MarketingSectionHeader,
  MarketingTrustPills,
} from '@/components/marketing/marketing-shell'
import {
  MarketingSheet,
  MarketingSheetHero,
  MarketingSplit,
  MarketingSplitCopy,
} from '@/components/marketing/marketing-sheet'
import { MarketingFloatCard } from '@/components/marketing/marketing-cards'
import { Reveal, RevealGroup } from '@/components/marketing/reveal'
import { FaqList } from '@/components/marketing/faq-section'
import { McpConnectPanel } from '@/components/marketing/mcp-connect-panel'
import { McpEndpointBar } from '@/components/marketing/mcp-endpoint-bar'
import { McpTrialBar } from '@/components/marketing/mcp-trial-bar'
import { McpDayExample } from '@/components/marketing/mcp-day-example'
import {
  MCP_ANNUAL_USD,
  MCP_CONNECT_STEPS,
  MCP_FEATURE_TITLES,
  MCP_LANDING_H1,
  MCP_MONTHLY_USD,
  MCP_PAGE_FAQS,
  mcpLandingLead,
  MCP_PAID_LIMITS,
  MCP_TRIAL_LIMITS,
  annualAsMonthlyUsd,
  annualSavingsUsd,
  mcpEndpoint,
  foodLogSentence,
  mcpAppsChoiceLabel,
  mcpAppsLabel,
  mcpOauthConnectEnabled,
} from '@/lib/mcp/catalog'
import { FOOD_DATABASE_SIZE_LABEL } from '@/lib/site'
import type { HeroMark } from '@/components/marketing/hero-backdrop'

const USES: { icon: MarketingIcon; title: string; description: string }[] = [
  { icon: MagnifyingGlassIcon, title: MCP_FEATURE_TITLES[0], description: 'Ask "How much protein is in cottage cheese?" and get the catalog figure per 100 g.' },
  { icon: CameraIcon, title: MCP_FEATURE_TITLES[1], description: 'In Claude Code, point it at a photo file. A picture dropped into the chat is not sent.' },
  { icon: ScalesIcon, title: MCP_FEATURE_TITLES[2], description: 'Ask "What is in 150 g of grilled salmon?" and it scales the food to your grams.' },
  { icon: ForkKnifeIcon, title: MCP_FEATURE_TITLES[3], description: 'List the ingredients and grams. Get the total and each serving.' },
  { icon: BarcodeIcon, title: MCP_FEATURE_TITLES[4], description: 'Type the digits under the barcode. It checks the catalog, then Open Food Facts.' },
  { icon: TargetIcon, title: MCP_FEATURE_TITLES[5], description: 'Give your age, sex, height, weight, activity, and goal. Get a daily target.' },
]

const INLINE_LINK_CLASS =
  'rounded-sm font-medium text-brand-strong underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2'

const MCP_HERO_MARKS: HeroMark[] = [
  { icon: MagnifyingGlassIcon, tone: 'blue' },
  { icon: CameraIcon, tone: 'coral' },
  { icon: ScalesIcon, tone: 'violet' },
  { icon: TargetIcon, tone: 'green' },
]

export function McpLanding() {
  const endpoint = mcpEndpoint()
  const savings = annualSavingsUsd(MCP_MONTHLY_USD, MCP_ANNUAL_USD)
  const annualMonthly = annualAsMonthlyUsd(MCP_ANNUAL_USD)
  const faqs = MCP_PAGE_FAQS

  return (
    <div className="marketing-page pb-24 lg:pb-0">
      <MarketingSheetHero
        marks={MCP_HERO_MARKS}
        badge="Calorie MCP"
        title={MCP_LANDING_H1}
        lead={mcpLandingLead(FOOD_DATABASE_SIZE_LABEL)}
        leadId="mcp-answer"
        leadClassName="aeo-answer"
        actions={
          <Link href="/mcp/pricing" className="btn-brand">
            Start 7-day trial
          </Link>
        }
      >
        <McpEndpointBar endpoint={endpoint} />
        <div className="mt-6">
          <MarketingTrustPills
            items={[mcpAppsLabel(), 'Cancel anytime']}
          />
        </div>
      </MarketingSheetHero>

      <MarketingSheet aria-labelledby="mcp-session-heading">
        <div className="container-narrow">
          <MarketingSectionHeader
            id="mcp-session-heading"
            title="Track calories with Claude from a catalog lookup"
            description="Say what you ate and how much. Claude looks up each food, adds up the day, and tells you what is left."
          />
          <McpDayExample />
        </div>
      </MarketingSheet>

      <MarketingSheet aria-labelledby="mcp-steps-heading">
        <div className="container-narrow">
          <MarketingSectionHeader id="mcp-steps-heading" title="How to connect a calorie MCP server" />
          <RevealGroup className="grid gap-x-10 gap-y-10 md:grid-cols-3" itemClassName="h-full min-w-0">
            {MCP_CONNECT_STEPS.map((step, index) => (
              <div key={step.name} className="h-full">
                <span className="marketing-step-number h-9 w-9">{index + 1}</span>
                <h3 className="mt-4 text-base font-semibold tracking-[-0.01em] text-mk-ink">{step.name}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-mk-muted">{step.text}</p>
              </div>
            ))}
          </RevealGroup>
        </div>
      </MarketingSheet>

      <section id="connect" className="marketing-canvas-pad" aria-labelledby="mcp-connect-heading">
        <div className="container-narrow">
          <MarketingSectionHeader
            id="mcp-connect-heading"
            title={`Connect ${mcpAppsLabel()}`}
            description={
              mcpOauthConnectEnabled()
                ? 'Claude.ai, Claude Desktop, and Claude mobile sign in, with no key to paste. For Claude Code or Cursor, replace YOUR_KEY after checkout.'
                : 'Paste this calorie MCP config into Claude Code or Cursor. Replace YOUR_KEY after checkout.'
            }
          />
          <Reveal className="mx-auto max-w-3xl">
            <McpConnectPanel initialTab={mcpOauthConnectEnabled() ? 'claude' : 'claude-code'} appearance="marketing" />
          </Reveal>
        </div>
      </section>

      <MarketingSheet aria-labelledby="mcp-uses-heading">
        <div className="container-narrow">
          <MarketingSectionHeader
            id="mcp-uses-heading"
            title="Calorie MCP server tools"
            description={
              <>
                Eight calls. The{' '}
                <Link
                  href="/docs/mcp"
                  className="rounded-sm font-medium text-brand-strong underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                  docs
                </Link>{' '}
                list every argument.
              </>
            }
          />
          <MarketingFeatureGrid items={USES} />
        </div>
      </MarketingSheet>

      <section className="marketing-canvas-pad" aria-labelledby="mcp-tracker-heading">
        <div className="container-narrow">
          <MarketingSectionHeader
            id="mcp-tracker-heading"
            title={`Calorie tracker MCP for ${mcpAppsLabel()}`}
            description={
              <>
                Use Calorie MCP as your calorie tracker. Tell {mcpAppsChoiceLabel()}{' '}
                what you ate, like
                &quot;150 g chicken breast and 200 g cooked rice for lunch&quot;. It looks each food up in{' '}
                {FOOD_DATABASE_SIZE_LABEL} and scales it to your grams. {foodLogSentence()}{' '}
                The numbers come from the catalog, not the model&apos;s memory, and the log stays with you, not on our
                servers. ${MCP_MONTHLY_USD} a month or
                ${MCP_ANNUAL_USD} a year. See{' '}
                <Link href="/mcp/pricing" className={INLINE_LINK_CLASS}>
                  Calorie MCP server pricing
                </Link>
                . Moving off MyFitnessPal? Read{' '}
                <Link href="/blog/myfitnesspal-alternative-claude" className={INLINE_LINK_CLASS}>
                  how to log food in Claude instead of MyFitnessPal
                </Link>
                .
              </>
            }
          />
        </div>
      </section>

      <MarketingSheet aria-labelledby="mcp-photo-heading">
        <div className="container-narrow">
          <MarketingSplit
            reverse
            copy={
              <MarketingSplitCopy
                titleId="mcp-photo-heading"
                title="Estimate calories from a food photo."
                description="Dropping a picture into the chat does not send it. Pass raw base64, no data: prefix. JPEG, PNG, or WebP, up to 2 MB."
              />
            }
            aside={
              <Reveal>
                <div className="marketing-callout px-4 py-8 sm:px-8 md:py-10">
                  <MarketingFloatCard className="mx-auto max-w-md p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <MarketingIconDisc icon={CameraIcon} tone="violet" />
                      <h3 className="font-mono text-[15px] font-semibold text-mk-ink">analyze_food_photo</h3>
                    </div>
                    <pre className="overflow-x-auto rounded-xl bg-[#0f172a] px-4 py-3 font-mono text-xs leading-relaxed text-slate-200">
                      {`{
  "image_base64": "<raw base64>",
  "content_type": "image/jpeg"
}`}
                    </pre>
                  </MarketingFloatCard>
                </div>
              </Reveal>
            }
          />
        </div>
      </MarketingSheet>

      <section className="marketing-canvas-pad" aria-labelledby="mcp-limits-heading">
        <div className="container-narrow">
          <MarketingSectionHeader id="mcp-limits-heading" title="Calorie MCP server limits" />
          <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
            <div className="flex h-full flex-col rounded-[22px] border border-mk-hair bg-white p-6 shadow-card-strong md:p-8">
              <p className="text-base font-semibold text-mk-ink">7-day trial</p>
              <ul className="mt-4 flex-1 space-y-2.5 text-[15px] text-mk-ink">
                <li>{MCP_TRIAL_LIMITS.perMinute} calls per minute</li>
                <li>{MCP_TRIAL_LIMITS.totalCalls} calls total</li>
                <li>{MCP_TRIAL_LIMITS.results} foods per search</li>
                <li>{MCP_TRIAL_LIMITS.visionTotal} photos</li>
              </ul>
              <Link href="/mcp/pricing" className="btn-brand mt-6 w-full">
                Start 7-day trial
              </Link>
            </div>
            <div className="flex h-full flex-col rounded-[22px] border border-mk-hair bg-white p-6 shadow-card md:p-8">
              <p className="text-base font-semibold text-mk-ink">After the trial</p>
              <ul className="mt-4 space-y-2.5 text-[15px] text-mk-ink">
                <li>{MCP_PAID_LIMITS.perMinute} calls per minute</li>
                <li>{MCP_PAID_LIMITS.perMonth.toLocaleString('en-US')} calls a month</li>
                <li>{MCP_PAID_LIMITS.results} foods per search</li>
                <li>
                  {MCP_PAID_LIMITS.visionMonth} photos a month, {MCP_PAID_LIMITS.visionDay} a day
                </li>
              </ul>
              <p className="mt-6 text-[15px] leading-relaxed text-mk-muted">
                An app or a resale needs{' '}
                <Link
                  href="/pricing"
                  className="rounded-sm font-medium text-brand-strong underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                  a REST plan
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-14 md:pb-20" id="faq" aria-labelledby="mcp-faq-heading">
        <div className="container-narrow">
          <MarketingSectionHeader id="mcp-faq-heading" title="Calorie MCP questions" />
          <FaqList items={faqs} />
        </div>
      </section>

      <MarketingCtaBand
        title="Start a calorie MCP trial"
        description={
          <>
            ${MCP_MONTHLY_USD}/month or ${annualMonthly}/month.
            {savings > 0 ? (
              <span className="font-semibold text-red-700"> ${savings} USD Off.</span>
            ) : null}{' '}
            Card required.
          </>
        }
        primaryHref="/mcp/pricing"
        primaryLabel="Start 7-day trial"
        secondaryHref="/docs/mcp"
        secondaryLabel="Read the docs"
      />
      <McpTrialBar />
    </div>
  )
}
