import { apiCheckoutSignupPath } from '@/lib/mcp/checkout-intent'
import { SITE_URL } from '@/lib/site'
import { LandingLink } from '../_components/landing-link'
import type { LandingPlan } from '../_components/plans'

const SITE = SITE_URL.replace(/\/$/, '')

export function paidPlans(plans: LandingPlan[]): LandingPlan[] {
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

export function usd(amount: number): string {
  return `$${Math.round(amount)}`
}

export function calls(plan: LandingPlan): string {
  return plan.monthly_quota.toLocaleString('en-US')
}

export function photoPrice(plans: readonly LandingPlan[]): string | null {
  const price = plans.find((plan) => plan.photo_price_usd != null)?.photo_price_usd
  return price ? `$${price.toFixed(2)}` : null
}

export function checkoutHref(plan: LandingPlan): string {
  return `${SITE}${apiCheckoutSignupPath(plan.id)}`
}

export function PlanList({ plans }: { plans: LandingPlan[] }) {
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
          {plan.photo_price_usd ? (
            <p className="mt-0.5 text-[13px] text-mk-muted sm:text-sm">{`Photos $${plan.photo_price_usd.toFixed(2)} each`}</p>
          ) : null}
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
