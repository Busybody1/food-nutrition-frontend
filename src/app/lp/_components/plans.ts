export type LandingPlan = {
  id: number
  name: string
  monthly_price: number
  annual_price: number | null
  monthly_quota: number
  plan_tier: string
  photo_price_usd: number | null
}

export async function fetchLandingPlans(tier?: string): Promise<LandingPlan[]> {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '')
  if (!base) return []
  const query = tier ? `?tier=${encodeURIComponent(tier)}` : ''
  try {
    const res = await fetch(`${base}/api/v1/billing/plans/public${query}`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const rows = (await res.json()) as Record<string, unknown>[]
    return rows.map((row) => ({
      id: Number(row.id),
      name: String(row.name ?? ''),
      monthly_price: Number(row.monthly_price ?? 0),
      annual_price: row.annual_price == null ? null : Number(row.annual_price),
      monthly_quota: Number(row.monthly_quota ?? 0),
      plan_tier: String(row.plan_tier ?? '').toLowerCase(),
      photo_price_usd: Number(row.photo_price_usd) > 0 ? Number(row.photo_price_usd) : null,
    }))
  } catch {
    return []
  }
}
