'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { trackAdConversion } from '@/lib/ads/openai-pixel'
import { mcpStartedConversion } from '@/lib/ads/mcp-started'

const DASHBOARD_PATH = '/dashboard/api-keys?mcp=connected'
const REDIRECT_DELAY_MS = 1200

export function McpStarted() {
  const router = useRouter()

  useEffect(() => {
    const conversion = mcpStartedConversion(window.location.search)
    if (conversion) {
      trackAdConversion('calorie_mcp', 'trial_started', conversion.eventId, {
        type: 'plan_enrollment',
        plan_id: 'calorie_mcp',
      })
    }
    const timer = window.setTimeout(() => router.replace(DASHBOARD_PATH), REDIRECT_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [router])

  return (
    <section className="container-narrow flex min-h-[50vh] flex-col items-center justify-center gap-4 py-16 text-center">
      <Loader2 className="h-6 w-6 animate-spin text-mk-muted" aria-hidden="true" />
      <h1 className="text-2xl font-semibold text-mk-ink">Your Calorie MCP trial has started</h1>
      <p className="text-mk-muted">Taking you to your API key and setup steps.</p>
      <Link href={DASHBOARD_PATH} className="btn-brand">
        Continue
      </Link>
    </section>
  )
}
