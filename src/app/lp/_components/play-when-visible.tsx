'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import styles from './landing.module.css'

export function PlayWhenVisible({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (!('IntersectionObserver' in window)) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setPlaying(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting), {
      rootMargin: '0px 0px -12% 0px',
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} data-play={playing ? 'on' : 'off'} className={`${styles.stage} ${className ?? ''}`}>
      {children}
    </div>
  )
}
