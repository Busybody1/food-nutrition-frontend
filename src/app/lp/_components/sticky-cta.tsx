'use client'

import { useEffect, useState, type ReactNode } from 'react'
import styles from './landing.module.css'

export const HERO_CTA_ID = 'lp-hero-cta'
export const END_CTA_ID = 'lp-end-cta'

export function StickyCta({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const hero = document.getElementById(HERO_CTA_ID)
    const end = document.getElementById(END_CTA_ID)
    if (!hero || !('IntersectionObserver' in window)) return
    let heroPassed = false
    let endInView = false
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroPassed = !entry.isIntersecting && entry.boundingClientRect.top < 0
        if (entry.target === end) endInView = entry.isIntersecting
      }
      setShown(heroPassed && !endInView)
    })
    observer.observe(hero)
    if (end) observer.observe(end)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`${styles.stickyBar} ${shown ? styles.stickyBarShown : ''} md:hidden`} inert={!shown}>
      {children}
    </div>
  )
}
