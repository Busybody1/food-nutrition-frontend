import { FaqList } from '@/components/marketing/faq-section'
import { MarketingSectionHeader } from '@/components/marketing/marketing-shell'

export type LandingFaqItem = { q: string; a: string }

export function LandingFaq({ items }: { items: readonly LandingFaqItem[] }) {
  return (
    <section aria-labelledby="landing-faq" className="marketing-sheet marketing-band marketing-sheet-pad">
      <div className="container-prose">
        <MarketingSectionHeader id="landing-faq" title="Questions" />
        <FaqList items={items} />
      </div>
    </section>
  )
}
