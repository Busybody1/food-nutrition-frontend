'use client'

import { useEffect, useRef, useState } from 'react'
import styles from '../_components/landing.module.css'

const REQUEST = 'GET /api/v1/search/foods?q=chicken breast'

const RESPONSE: { text: string; tone?: 'key' | 'num' | 'str' }[][] = [
  [{ text: '{' }],
  [{ text: '  "data": [{' }],
  [{ text: '    "name": ', tone: 'key' }, { text: '"Chicken Breast, Roasted"', tone: 'str' }, { text: ',' }],
  [{ text: '    "calories_100g": ', tone: 'key' }, { text: '165', tone: 'num' }, { text: ',' }],
  [{ text: '    "protein_100g": ', tone: 'key' }, { text: '31', tone: 'num' }, { text: ',' }],
  [{ text: '    "carbs_100g": ', tone: 'key' }, { text: '0', tone: 'num' }, { text: ',' }],
  [{ text: '    "fat_100g": ', tone: 'key' }, { text: '3.77', tone: 'num' }, { text: ',' }],
  [{ text: '    "default_portion": ', tone: 'key' }, { text: '{' }],
  [{ text: '      "grams": ', tone: 'key' }, { text: '170', tone: 'num' }, { text: ',' }],
  [{ text: '      "label": ', tone: 'key' }, { text: '"1 Medium Breast"', tone: 'str' }],
  [{ text: '    }' }],
  [{ text: '  }]' }],
  [{ text: '}' }],
]

const TONES = { key: 'text-[#9ad7df]', num: 'text-[#f2c46d]', str: 'text-[#a6e3a1]' }

const SENT = 1
const STATUS = 2
const FIRST_LINE = 3
const APP_CARD = FIRST_LINE + RESPONSE.length
const LAST_STEP = APP_CARD
const LINE_MS = 90

function shown(on: boolean): string {
  return `${styles.chatItem} ${on ? styles.chatItemShown : ''}`
}

export function CodeDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const [typed, setTyped] = useState(0)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const timers: number[] = []
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setTyped(REQUEST.length)
      setStep(LAST_STEP)
      return
    }
    let started = false
    const play = () => {
      started = true
      let count = 0
      const typeTick = () => {
        count = Math.min(REQUEST.length, count + 2)
        setTyped(count)
        if (count < REQUEST.length) {
          timers.push(window.setTimeout(typeTick, 24))
          return
        }
        timers.push(window.setTimeout(() => setStep(SENT), 200))
        timers.push(window.setTimeout(() => setStep(STATUS), 520))
        RESPONSE.forEach((_, index) => {
          timers.push(window.setTimeout(() => setStep(FIRST_LINE + index), 620 + index * LINE_MS))
        })
        timers.push(window.setTimeout(() => setStep(APP_CARD), 820 + RESPONSE.length * LINE_MS))
      }
      timers.push(window.setTimeout(typeTick, 400))
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) play()
      },
      { threshold: 0.35 }
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  return (
    <figure ref={ref} className="relative mx-auto w-full max-w-[760px] pb-24 sm:pb-10">
      <div className="overflow-hidden rounded-[28px] bg-[#111] text-[12.5px] leading-relaxed text-white shadow-[0_40px_80px_-40px_rgba(17,17,17,0.55)] sm:text-[14px]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 text-[12px]">
          <span className="font-semibold text-white/80">Calorie API</span>
          <span className={`rounded-full bg-[#0ac5d7]/15 px-2.5 py-1 font-semibold text-[#7ee8f2] ${shown(step >= STATUS)}`}>
            200 OK · 1 call
          </span>
        </div>
        <div className="space-y-4 p-5 font-mono sm:p-6" aria-hidden="true">
          <p className="break-words text-[#7ee8f2]">
            {REQUEST.slice(0, typed)}
            {step < SENT ? <span className={styles.caret} /> : null}
          </p>
          <p className="-mt-2 text-white/40">X-API-Key: ••••••••</p>
          <pre className="min-h-[310px] overflow-x-auto whitespace-pre text-white/85">
            {RESPONSE.map((parts, index) => (
              <span key={index} className={`block ${shown(step >= FIRST_LINE + index)}`}>
                {parts.map((part, partIndex) => (
                  <span key={partIndex} className={part.tone ? TONES[part.tone] : undefined}>
                    {part.text}
                  </span>
                ))}
              </span>
            ))}
          </pre>
        </div>
      </div>
      <div
        className={`absolute bottom-0 right-3 w-[250px] rounded-[22px] bg-white p-4 text-[var(--lp-ink)] shadow-[0_24px_50px_-20px_rgba(17,17,17,0.45)] sm:-right-6 sm:bottom-2 ${shown(step >= APP_CARD)}`}
        aria-hidden="true"
      >
        <p className="text-[12px] font-semibold text-[var(--lp-muted)]">In your app</p>
        <p className="mt-1 text-[15px] font-semibold">Chicken Breast, Roasted</p>
        <p className="text-[13px] text-[var(--lp-muted)]">1 medium breast · 281 kcal</p>
        <p className="mt-2.5 flex gap-1.5 text-[12px] font-semibold">
          <span className="rounded-full bg-[#fdecee] px-2 py-0.5 text-[#c8323f]">P 52.7 g</span>
          <span className="rounded-full bg-[#fdf3e0] px-2 py-0.5 text-[#9a6500]">C 0 g</span>
          <span className="rounded-full bg-[#e8f0fc] px-2 py-0.5 text-[#2563b5]">F 6.4 g</span>
        </p>
      </div>
      <p className="sr-only">
        Example: one search for chicken breast returns Chicken Breast, Roasted with 165 calories, 31 g protein, 0 g carbs and
        3.77 g fat per 100 g, and a default portion of 170 g.
      </p>
    </figure>
  )
}
