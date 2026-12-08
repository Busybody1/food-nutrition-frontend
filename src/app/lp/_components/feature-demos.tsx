import Image from 'next/image'
import type { CSSProperties, ReactNode } from 'react'
import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr'
import styles from './landing.module.css'
import { PlayWhenVisible } from './play-when-visible'

export type FeatureKey = 'search' | 'suggest' | 'barcode' | 'photo' | 'portion' | 'recipe' | 'targets' | 'nutrients'

export type FeatureItem = { key: FeatureKey; title: string; endpoint?: string; badge?: string }

function after(seconds: number): CSSProperties {
  return { animationDelay: `${seconds}s` }
}

function SearchField({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-10 items-center gap-2 rounded-full bg-[var(--lp-tile)] px-4 text-[14px]">
      <MagnifyingGlassIcon size={16} weight="bold" className="shrink-0 text-[var(--lp-muted)]" aria-hidden />
      {children}
      <span className={`${styles.caret} text-[var(--lp-cyan-ink)]`} />
    </div>
  )
}

const SEARCH_ROWS = [
  { name: 'Salmon', protein: '20.5 g protein', kcal: 208 },
  { name: 'Salmon Salad', protein: '10.8 g protein', kcal: 213 },
  { name: 'Lomi Salmon', protein: '7.5 g protein', kcal: 60 },
]

function SearchVisual() {
  return (
    <div className="p-4">
      <SearchField>
        <span className={styles.typeInSlow}>salmon</span>
      </SearchField>
      <ul className="mt-3 space-y-1">
        {SEARCH_ROWS.map((row, index) => (
          <li
            key={row.name}
            className={`flex items-center justify-between rounded-xl px-3 py-2 ${styles.loopIn}`}
            style={after(index * 0.15)}
          >
            <span>
              <span className="block text-[14px] font-semibold">{row.name}</span>
              <span className="block text-[12px] text-[var(--lp-muted)]">{row.protein}</span>
            </span>
            <span className="text-[14px] font-semibold tabular-nums">{row.kcal} kcal</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const SUGGESTIONS = [
  ['Biokul', 'Greek Yog', 'plain'],
  ['Lidl High Protein', 'Greek Yog', ''],
  ['Biokul', 'Greek Yog', 'honey'],
]

function SuggestVisual() {
  return (
    <div className="p-4">
      <SearchField>
        <span className={styles.typeIn}>greek yog</span>
      </SearchField>
      <div className={`relative mt-2 rounded-2xl border border-[var(--lp-hair)] p-1.5 ${styles.loopIn}`}>
        <span
          className={`absolute inset-x-1.5 top-1.5 h-9 rounded-xl bg-[var(--lp-cyan-wash)] ${styles.highlight}`}
          aria-hidden="true"
        />
        <ul className="relative">
          {SUGGESTIONS.map(([before, match, rest]) => (
            <li key={`${before}${rest}`} className="flex h-9 items-center px-3 text-[14px]">
              <span className="truncate">
                {before} <strong className="font-semibold">{match}</strong> {rest}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 2, 3, 1, 2, 1, 1, 3]

function BarcodeVisual() {
  let x = 0
  const rects: { x: number; w: number }[] = []
  BARS.forEach((width, index) => {
    if (index % 2 === 0) rects.push({ x, w: width * 1.6 })
    x += width * 1.6
  })
  return (
    <div className="relative flex h-full flex-col items-center pt-6" style={{ '--scan-distance': '84px' } as CSSProperties}>
      <svg width={x} height="84" viewBox={`0 0 ${x} 84`} aria-hidden="true">
        {rects.map((rect) => (
          <rect key={rect.x} x={rect.x} y="0" width={rect.w} height="84" fill="#111" />
        ))}
      </svg>
      <p className="mt-1.5 font-mono text-[12px] tracking-[0.25em]">9310653103517</p>
      <span className={styles.scanLine} />
      <div
        className={`absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl border border-[var(--lp-hair)] bg-white px-4 py-3 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.3)] ${styles.productCard}`}
      >
        <span>
          <span className="block text-[14px] font-semibold">Chobani Greek Yoghurt</span>
          <span className="block text-[12px] text-[var(--lp-muted)]">per 100 g</span>
        </span>
        <span className="text-right">
          <span className="block text-[14px] font-semibold tabular-nums">55.6 kcal</span>
          <span className="block text-[12px] text-[var(--lp-protein)]">9.3 g protein</span>
        </span>
      </div>
    </div>
  )
}

function Corner({ className }: { className: string }) {
  return <span className={`absolute h-6 w-6 border-white ${className}`} />
}

function PhotoVisual() {
  return (
    <div className="relative flex h-full items-center justify-center bg-[var(--lp-tile)]">
      <Image src="/images/lp/bibimbap.webp" alt="" width={150} height={150} className="h-[150px] w-[150px] object-contain" />
      <span className={`absolute h-[172px] w-[172px] ${styles.focusBox}`} aria-hidden="true">
        <Corner className="left-0 top-0 rounded-tl-xl border-l-[3px] border-t-[3px]" />
        <Corner className="right-0 top-0 rounded-tr-xl border-r-[3px] border-t-[3px]" />
        <Corner className="bottom-0 left-0 rounded-bl-xl border-b-[3px] border-l-[3px]" />
        <Corner className="bottom-0 right-0 rounded-br-xl border-b-[3px] border-r-[3px]" />
      </span>
      <span
        className={`absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold shadow-[0_6px_18px_-10px_rgba(0,0,0,0.35)] ${styles.photoTag}`}
      >
        Bibimbap, about 450 g
      </span>
      <span
        className={`absolute bottom-3 right-3 rounded-full bg-[var(--lp-ink)] px-3 py-1.5 text-[13px] font-semibold text-white ${styles.photoTag}`}
        style={after(0.3)}
      >
        662 kcal
      </span>
    </div>
  )
}

const PORTIONS = [
  { grams: 100, kcal: 165, protein: 31, className: styles.portionA },
  { grams: 150, kcal: 248, protein: 46.5, className: styles.portionB },
  { grams: 200, kcal: 330, protein: 62, className: styles.portionC },
]

function PortionVisual() {
  return (
    <div className="flex h-full flex-col p-5">
      <p className="text-[14px] font-semibold">Chicken breast, roasted</p>
      <div className="relative mt-4 h-[70px]">
        {PORTIONS.map((portion) => (
          <div key={portion.grams} className={`absolute inset-0 ${portion.className}`}>
            <p className="text-[40px] font-semibold leading-none tracking-tight tabular-nums">
              {portion.kcal}
              <span className="ml-1 text-[16px] font-medium text-[var(--lp-muted)]">kcal</span>
            </p>
            <p className="mt-2 text-[13px] text-[var(--lp-muted)]">
              {portion.grams} g · <span className="text-[var(--lp-protein)]">{portion.protein} g protein</span>
            </p>
          </div>
        ))}
      </div>
      <div className="relative mt-auto h-6" aria-hidden="true">
        <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--lp-tile)]" />
        <span className={`absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--lp-cyan)] ${styles.sliderFill}`} />
        <span className={`absolute inset-0 ${styles.sliderThumb}`}>
          <span className="absolute left-0 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--lp-hair)] bg-white shadow-[0_4px_12px_-4px_rgba(0,0,0,0.3)]" />
        </span>
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-[var(--lp-muted)]">
        <span>0 g</span>
        <span>300 g</span>
      </div>
    </div>
  )
}

const RECIPE = [
  { name: 'Rolled oats', grams: 50, kcal: 190 },
  { name: 'Greek yoghurt', grams: 150, kcal: 83 },
  { name: 'Banana', grams: 100, kcal: 88 },
  { name: 'Strawberries', grams: 80, kcal: 25 },
]

function RecipeVisual() {
  return (
    <div className="flex h-full flex-col p-4">
      <p className="px-1 text-[13px] font-semibold text-[var(--lp-muted)]">Overnight oats, 1 serving</p>
      <ul className="mt-2 text-[14px]">
        {RECIPE.map((row, index) => (
          <li
            key={row.name}
            className={`flex items-center justify-between px-1 py-1 ${styles.loopIn}`}
            style={after(index * 0.18)}
          >
            <span>
              {row.name} <span className="text-[var(--lp-muted)]">{row.grams} g</span>
            </span>
            <span className="tabular-nums">{row.kcal}</span>
          </li>
        ))}
      </ul>
      <div className={`mt-auto border-t border-[var(--lp-hair)] px-1 pt-2 ${styles.loopInLate}`}>
        <p className="flex justify-between text-[15px] font-semibold">
          <span>Total</span>
          <span className="tabular-nums">386 kcal</span>
        </p>
        <p className="mt-0.5 text-right text-[12px] text-[var(--lp-protein)]">21.5 g protein</p>
      </div>
    </div>
  )
}

const MACROS = [
  { label: 'Protein', grams: 153, fill: 0.56, color: 'var(--lp-protein)' },
  { label: 'Carbs', grams: 273, fill: 1, color: 'var(--lp-carbs)' },
  { label: 'Fat', grams: 63, fill: 0.52, color: 'var(--lp-fat)' },
]

function TargetsVisual() {
  return (
    <div className="flex h-full flex-col p-4">
      <p className="px-1 text-[13px] font-semibold text-[var(--lp-muted)]">85 kg, losing weight</p>
      <div className="flex flex-1 items-center gap-4 px-1">
        <div className="relative h-[96px] w-[96px] shrink-0">
          <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="54" cy="54" r="46" fill="none" stroke="var(--lp-tile)" strokeWidth="10" />
            <circle
              cx="54"
              cy="54"
              r="46"
              fill="none"
              stroke="var(--lp-cyan)"
              strokeWidth="10"
              strokeLinecap="round"
              className={styles.ring}
            />
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[18px] font-semibold leading-none tabular-nums">2,269</span>
            <span className="mt-1 text-[11px] text-[var(--lp-muted)]">kcal a day</span>
          </span>
        </div>
        <ul className="min-w-0 flex-1 space-y-2.5">
          {MACROS.map((macro) => (
            <li key={macro.label}>
              <p className="flex justify-between gap-2 whitespace-nowrap text-[12px]">
                <span className="text-[var(--lp-muted)]">{macro.label}</span>
                <span className="font-semibold tabular-nums">{macro.grams} g</span>
              </p>
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[var(--lp-tile)]">
                <span
                  className={`block h-full rounded-full ${styles.bar}`}
                  style={{ background: macro.color, '--fill': macro.fill } as CSSProperties}
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const LABEL_ROWS = [
  { name: 'Total fat', value: '13 g' },
  { name: 'Cholesterol', value: '69 mg' },
  { name: 'Sodium', value: '59 mg' },
  { name: 'Protein', value: '20.5 g' },
  { name: 'Potassium', value: '363 mg' },
]

function NutrientsVisual() {
  return (
    <div className="px-4 pt-3 text-[var(--lp-ink)]">
      <div className="border-b-[6px] border-[var(--lp-ink)] pb-1">
        <p className="text-[21px] font-extrabold leading-none tracking-tight">Nutrition Facts</p>
        <p className="mt-1 text-[12px]">Salmon, per 100 g</p>
      </div>
      <p className={`flex items-end justify-between border-b-[3px] border-[var(--lp-ink)] py-1 ${styles.loopIn}`}>
        <span className="text-[14px] font-extrabold">Calories</span>
        <span className="text-[22px] font-extrabold leading-none tabular-nums">208</span>
      </p>
      <ul className="text-[12px]">
        {LABEL_ROWS.map((row, index) => (
          <li
            key={row.name}
            className={`flex justify-between border-b border-black/15 py-[3px] ${styles.loopIn}`}
            style={after(0.12 * (index + 1))}
          >
            <span className="font-semibold">{row.name}</span>
            <span className="tabular-nums">{row.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const VISUALS: Record<FeatureKey, () => ReactNode> = {
  search: SearchVisual,
  suggest: SuggestVisual,
  barcode: BarcodeVisual,
  photo: PhotoVisual,
  portion: PortionVisual,
  recipe: RecipeVisual,
  targets: TargetsVisual,
  nutrients: NutrientsVisual,
}

export function FeatureGrid({ items }: { items: readonly FeatureItem[] }) {
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
      {items.map((item) => {
        const Visual = VISUALS[item.key]
        return (
          <li key={item.key} className="w-[82%] shrink-0 snap-center sm:w-auto">
            <PlayWhenVisible className="marketing-preview-card">
              <div className="border-b border-mk-hair bg-mk-stage p-3" aria-hidden="true">
                <div className={`${styles.mini} border border-mk-hair`}>
                  <Visual />
                </div>
              </div>
              <div className="p-5">
                <h3 className="flex items-center gap-2 text-base font-semibold tracking-[-0.01em] text-mk-ink">
                  {item.title}
                  {item.badge ? (
                    <span className="rounded-full border border-mk-line px-2 py-0.5 text-[11px] font-medium text-mk-muted">
                      {item.badge}
                    </span>
                  ) : null}
                </h3>
                {item.endpoint ? <p className="mt-1.5 font-mono text-[12px] text-mk-muted">{item.endpoint}</p> : null}
              </div>
            </PlayWhenVisible>
          </li>
        )
      })}
    </ul>
  )
}
