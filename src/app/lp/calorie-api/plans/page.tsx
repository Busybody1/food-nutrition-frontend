import type { Metadata } from 'next'
import { landingHref } from '@/lib/landing-host'
import { SITE_URL } from '@/lib/site'
import { fetchLandingPlans } from '../../_components/plans'
import { LandingFooter, LandingTopBar } from '../../_components/shell'
import styles from '../../_components/landing.module.css'
import { LANDING_VIEWPORT } from '../../_components/viewport'
import { PlanList, paidPlans } from '../plan-list'

export const revalidate = 3600

export const viewport = LANDING_VIEWPORT

export const metadata: Metadata = {
  title: { absolute: 'Pick a plan | Calorie API' },
  description: 'Pick a Calorie API plan and get your API key in minutes.',
  alternates: { canonical: landingHref('landing', '/plans', SITE_URL) },
  robots: { index: false, follow: true },
}

const PRICING_HREF = `${SITE_URL.replace(/\/$/, '')}/pricing`

export default async function CalorieApiPlansPage() {
  const plans = paidPlans(await fetchLandingPlans())

  return (
    <div className={`marketing-page ${styles.page}`}>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className="marketing-sheet marketing-sheet--hero pt-0">
          <div className="container-narrow">
            <LandingTopBar productName="Calorie API" />
          </div>
          <div className="container-narrow pb-16 pt-12 text-center md:pb-24 md:pt-20">
            <h1 className="marketing-display mx-auto max-w-3xl max-sm:text-[2.125rem]">Pick a plan</h1>
            <p className="marketing-lead mt-3 sm:mt-5">Pay, enter the code we email you, and copy your key.</p>
            <div className="mt-10 text-left md:mt-14">
              {plans.length ? (
                <PlanList plans={plans} />
              ) : (
                <p className="text-center">
                  <a href={PRICING_HREF} className="btn-brand">
                    See plans
                  </a>
                </p>
              )}
            </div>
            <p className="mt-8 text-sm text-mk-muted">
              Commercial apps need Plus or Enterprise.{' '}
              <a href={PRICING_HREF} className="whitespace-nowrap font-medium text-brand-strong underline underline-offset-4">
                See all plans
              </a>
            </p>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  )
}
