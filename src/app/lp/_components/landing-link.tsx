'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { forwardedAdParams } from '@/lib/ads/attribution-core'

function withAdParams(href: string, search: string): string {
  const extra = forwardedAdParams(search)
  if (!extra) return href
  return `${href}${href.includes('?') ? '&' : '?'}${extra}`
}

export function LandingLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  const [target, setTarget] = useState(href)

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setTarget(withAdParams(href, window.location.search))
  }, [href])

  return (
    <a href={target} className={className}>
      {children}
    </a>
  )
}
