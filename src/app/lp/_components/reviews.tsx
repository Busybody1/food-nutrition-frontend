import styles from './landing.module.css'

type Review = {
  quote: string
  author_name: string
  author_role?: string | null
  company?: string | null
}

const MAX_REVIEWS = 11

async function fetchReviews(): Promise<Review[]> {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '')
  if (!base) return []
  try {
    const res = await fetch(`${base}/api/v1/public/testimonials`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const data = (await res.json()) as { items?: Review[] }
    return Array.isArray(data.items) ? data.items.filter((item) => item.quote).slice(0, MAX_REVIEWS) : []
  } catch {
    return []
  }
}

export async function LandingReviews({ title }: { title: string }) {
  const reviews = await fetchReviews()
  if (!reviews.length) return null
  const loop = [...reviews, ...reviews]

  return (
    <section aria-labelledby="landing-reviews" className="border-t border-mk-hair py-14">
      <h2 id="landing-reviews" className="mb-8 px-5 text-center text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className={styles.marquee}>
        <div className={styles.marqueeTrack}>
          {loop.map((review, index) => (
            <figure
              key={`${review.author_name}-${index}`}
              className={styles.reviewCard}
              aria-hidden={index >= reviews.length ? true : undefined}
            >
              <blockquote className="text-[15px] leading-relaxed text-mk-ink">“{review.quote}”</blockquote>
              <figcaption className="mt-4 text-[13px] text-mk-muted">
                <span className="font-semibold text-mk-ink">{review.author_name}</span>
                {review.author_role || review.company
                  ? `, ${[review.author_role, review.company].filter(Boolean).join(', ')}`
                  : ''}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
