'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpIcon, CaretDownIcon, CheckIcon, PlusIcon } from '@phosphor-icons/react'
import styles from '../_components/landing.module.css'

const QUESTION =
  'I ate at McDonald’s yesterday. A Big Mac, large fries, a Diet Coke and an apple pie. Give me the exact calories.'

const ROWS = [
  { food: 'Big Mac', kcal: 580, protein: 25, carbs: 45, fat: 34 },
  { food: 'Large fries', kcal: 480, protein: 7, carbs: 65, fat: 23 },
  { food: 'Diet Coke', kcal: 0, protein: 0, carbs: 0, fat: 0 },
  { food: 'Apple pie', kcal: 230, protein: 2, carbs: 33, fat: 11 },
]

const TOTAL = ROWS.reduce(
  (sum, row) => ({
    kcal: sum.kcal + row.kcal,
    protein: sum.protein + row.protein,
    carbs: sum.carbs + row.carbs,
    fat: sum.fat + row.fat,
  }),
  { kcal: 0, protein: 0, carbs: 0, fat: 0 }
)

const STEP_TIMES = [250, 800, 1250, 1700, 2150, 2600, 3000, 3250, 3420, 3590, 3760, 4100, 4450]
const SENT = 1
const FIRST_LOOKUP = 2
const INTRO = 7
const FIRST_ROW = 8
const TOTAL_STEP = 12
const NOTE = 13
const LAST_STEP = NOTE
const CHARS_PER_TICK = 3
const GRID = 'grid grid-cols-[1fr_76px_64px] gap-x-3 sm:grid-cols-[1fr_84px_72px_64px_56px]'
const TICK_MS = 22

function shown(on: boolean): string {
  return `${styles.chatItem} ${on ? styles.chatItemShown : ''}`
}

function useDemoTimeline() {
  const ref = useRef<HTMLDivElement>(null)
  const [typed, setTyped] = useState(0)
  const [step, setStep] = useState(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const clear = () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      timers.current = []
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setTyped(QUESTION.length)
      setStep(LAST_STEP)
      return
    }
    let running = false
    let finished = false
    const play = () => {
      running = true
      finished = false
      setStep(0)
      setTyped(0)
      let count = 0
      const typeTick = () => {
        count = Math.min(QUESTION.length, count + CHARS_PER_TICK)
        setTyped(count)
        if (count < QUESTION.length) {
          timers.current.push(window.setTimeout(typeTick, TICK_MS))
          return
        }
        STEP_TIMES.forEach((at, index) => {
          timers.current.push(
            window.setTimeout(() => {
              setStep(index + 1)
              if (index + 1 === LAST_STEP) {
                running = false
                finished = true
              }
            }, at)
          )
        })
      }
      timers.current.push(window.setTimeout(typeTick, 500))
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running && !finished) play()
        if (!entry.isIntersecting && finished) {
          clear()
          finished = false
        }
      },
      { threshold: 0.35 }
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      clear()
    }
  }, [])

  return { ref, typed, step }
}

function LookupRow({ food, index, step }: { food: string; index: number; step: number }) {
  const at = FIRST_LOOKUP + index
  const done = step > at
  return (
    <li className={`flex items-center justify-between py-1.5 ${shown(step >= at)}`}>
      <span className="flex min-w-0 items-center gap-2">
        <span className="font-mono text-[12px] text-[#8a8a8a]">search_foods</span>
        <span className={`truncate text-[13px] ${done ? 'text-[#111]' : styles.shimmer}`}>{food}</span>
      </span>
      {done ? (
        <CheckIcon size={14} weight="bold" className="shrink-0 text-[var(--lp-cyan-ink)]" aria-hidden />
      ) : (
        <span className={`${styles.spinner} shrink-0`} />
      )}
    </li>
  )
}

export function ChatDemo({ apps }: { apps: string }) {
  const { ref, typed, step } = useDemoTimeline()
  const composerText = step < SENT ? QUESTION.slice(0, typed) : ''
  const lookupsDone = step > FIRST_LOOKUP + ROWS.length - 1

  return (
    <figure className="mx-auto w-full max-w-[760px]">
      <div
        ref={ref}
        className={`overflow-hidden rounded-[22px] border border-mk-hair shadow-float md:rounded-[28px] ${styles.chat}`}
      >
        <div className="flex items-center gap-1 px-5 pt-4 text-[13px] text-[#5f5f5f]">
          McDonald’s calories <CaretDownIcon size={12} weight="bold" aria-hidden />
        </div>

        <div className="space-y-5 px-4 pb-2 pt-5 sm:px-8" aria-hidden="true">
          <div className={`ml-auto max-w-[86%] rounded-2xl bg-[#efede8] px-4 py-3 text-[15px] leading-relaxed text-[#1f1f1f] ${shown(step >= SENT)}`}>
            {QUESTION}
          </div>

          <div className={`rounded-2xl border border-[#e6e4df] bg-white px-4 py-2.5 ${shown(step >= FIRST_LOOKUP)}`}>
            <p className="flex items-center justify-between border-b border-[#efede8] pb-2 text-[13px]">
              <span className="flex items-center gap-2 font-semibold text-[#111]">
                <span className="h-2 w-2 rounded-full bg-[var(--lp-cyan)]" />
                Calorie MCP
              </span>
              <span className="text-[#8a8a8a]">{lookupsDone ? '4 foods found' : 'Looking up foods'}</span>
            </p>
            <ul className="pt-1">
              {ROWS.map((row, index) => (
                <LookupRow key={row.food} food={row.food} index={index} step={step} />
              ))}
            </ul>
          </div>

          <div className={`${styles.serif} text-[16px] leading-relaxed text-[#1f1f1f]`}>
            <p className={shown(step >= INTRO)}>Here’s your order, using exact numbers from Calorie MCP:</p>
            <div className="mt-3 text-[14px] tabular-nums">
              <div className={`${GRID} border-b border-[#dedbd4] py-1.5 font-semibold text-[#5f5f5f] ${shown(step >= FIRST_ROW)}`}>
                <span>Food</span>
                <span className="text-right">Calories</span>
                <span className="text-right">Protein</span>
                <span className="hidden text-right sm:block">Carbs</span>
                <span className="hidden text-right sm:block">Fat</span>
              </div>
              {ROWS.map((row, index) => (
                <div key={row.food} className={`${GRID} border-b border-[#ebe8e2] py-1.5 ${shown(step >= FIRST_ROW + index)}`}>
                  <span>{row.food}</span>
                  <span className="text-right">{row.kcal}</span>
                  <span className="text-right">{row.protein} g</span>
                  <span className="hidden text-right sm:block">{row.carbs} g</span>
                  <span className="hidden text-right sm:block">{row.fat} g</span>
                </div>
              ))}
            </div>
            <p className={`mt-4 text-[20px] font-semibold ${shown(step >= TOTAL_STEP)}`}>
              Total: {TOTAL.kcal.toLocaleString('en-US')} calories
            </p>
            <p className={`mt-1 text-[15px] text-[#5f5f5f] ${shown(step >= TOTAL_STEP)}`}>
              {TOTAL.protein} g protein · {TOTAL.carbs} g carbs · {TOTAL.fat} g fat
            </p>
            <p className={`mt-3 ${shown(step >= NOTE)}`}>That’s about two thirds of a 2,000 calorie day.</p>
          </div>
        </div>

        <div className="p-3 sm:p-4" aria-hidden="true">
          <div className="rounded-[20px] border border-[#e2e0da] bg-white px-4 pb-3 pt-3.5 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.12)]">
            <p className="min-h-[24px] text-[15px] leading-relaxed text-[#1f1f1f]">
              {composerText ? (
                <>
                  {composerText}
                  <span className={styles.caret} />
                </>
              ) : (
                <span className="text-[#9a9a9a]">Reply to Claude…</span>
              )}
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2e0da] text-[#5f5f5f]">
                <PlusIcon size={16} aria-hidden />
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-white transition-colors ${composerText ? 'bg-[#111]' : 'bg-[#cfcdc8]'}`}
              >
                <ArrowUpIcon size={16} weight="bold" aria-hidden />
              </span>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-5 text-center text-sm text-mk-muted">{apps}</figcaption>
      <p className="sr-only">
        Example: asked about a Big Mac, large fries, a Diet Coke and an apple pie, the assistant uses Calorie MCP and
        answers {TOTAL.kcal.toLocaleString('en-US')} calories with {TOTAL.protein} g protein.
      </p>
    </figure>
  )
}
