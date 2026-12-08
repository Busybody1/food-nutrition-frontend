export type LandingFaqItem = { q: string; a: string }

export function LandingFaq({ items }: { items: readonly LandingFaqItem[] }) {
  return (
    <section aria-labelledby="landing-faq" className="border-t border-mk-hair py-16">
      <h2 id="landing-faq" className="text-center text-3xl font-semibold tracking-tight">
        Questions
      </h2>
      <div className="mx-auto mt-10 max-w-2xl divide-y divide-mk-hair border-y border-mk-hair">
        {items.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold">
              {item.q}
              <span aria-hidden="true" className="text-xl text-mk-muted transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-mk-muted">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
