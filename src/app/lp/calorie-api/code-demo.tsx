import type { CSSProperties } from 'react'
import styles from '../_components/landing.module.css'

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://calorieapiadmin.com').replace(/\/$/, '')

const RESPONSE_LINES = [
  '{',
  '  "data": [{',
  '    "name": "Bananas",',
  '    "calories_100g": 90.5,',
  '    "protein_100g": 1.06,',
  '    "carbs_100g": 19.7,',
  '    "fat_100g": 0.25,',
  '    "default_portion": { "grams": 150, "label": "1 Medium" }',
  '  }]',
  '}',
]

function delay(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` }
}

export function CodeDemo() {
  return (
    <div
      className="overflow-hidden rounded-2xl bg-mk-ink text-[13px] leading-relaxed text-white shadow-[0_20px_60px_-30px_rgba(17,17,17,0.55)]"
      role="img"
      aria-label="Example request: search for banana returns calories, protein, carbs and fat per 100 g in one call."
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[12px] text-white/80">1 call · calories in every result</span>
      </div>
      <div className="p-5 font-mono" aria-hidden="true">
        <pre className={`whitespace-pre-wrap break-all text-[#7ee8f2] ${styles.chatStep}`} style={delay(150)}>
          {`curl "${API_BASE}/api/v1/search/foods?q=banana" \\\n  -H "X-API-Key: YOUR_KEY"`}
        </pre>
        <pre className="mt-4 overflow-x-auto text-white/85">
          {RESPONSE_LINES.map((line, index) => (
            <span key={index} className={`block ${styles.chatStep}`} style={delay(900 + index * 120)}>
              {line}
            </span>
          ))}
        </pre>
      </div>
    </div>
  )
}
