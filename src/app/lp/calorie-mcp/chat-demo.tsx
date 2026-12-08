import type { CSSProperties } from 'react'
import styles from '../_components/landing.module.css'

const QUESTION =
  'I ate at McDonald’s yesterday: a Big Mac, large fries, a Diet Coke and an apple pie. Give me the exact calories.'

const TOOL_CALLS = ['Big Mac', 'Large fries', 'Diet Coke', 'Baked apple pie']

const ROWS = [
  { food: 'Big Mac', kcal: 580, protein: 25, carbs: 45, fat: 34 },
  { food: 'Large fries', kcal: 480, protein: 7, carbs: 65, fat: 23 },
  { food: 'Diet Coke', kcal: 0, protein: 0, carbs: 0, fat: 0 },
  { food: 'Baked apple pie', kcal: 230, protein: 2, carbs: 33, fat: 11 },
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

function delay(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` }
}

export function ChatDemo() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-mk-hair bg-white shadow-[0_20px_60px_-30px_rgba(17,17,17,0.35)]"
      role="img"
      aria-label={`Example chat: the assistant uses Calorie MCP and answers ${TOTAL.kcal.toLocaleString('en-US')} calories for a Big Mac, large fries, Diet Coke and apple pie.`}
    >
      <div className="flex items-center justify-between border-b border-mk-hair px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-mk-hair" />
          <span className="h-2.5 w-2.5 rounded-full bg-mk-hair" />
          <span className="h-2.5 w-2.5 rounded-full bg-mk-hair" />
        </span>
        <span className="rounded-full bg-[#e6fafc] px-2.5 py-1 text-[12px] font-medium text-[#067a88]">
          Calorie MCP connected
        </span>
      </div>

      <div className="space-y-4 p-4 text-[14px] leading-relaxed sm:p-5" aria-hidden="true">
        <div className={`ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-mk-ink px-4 py-3 text-white ${styles.chatStep}`} style={delay(150)}>
          {QUESTION}
        </div>

        <div className="space-y-1.5">
          {TOOL_CALLS.map((name, index) => (
            <div
              key={name}
              className={`flex items-center gap-2 rounded-lg border border-mk-hair bg-mk-stage px-3 py-1.5 font-mono text-[12px] text-mk-muted ${styles.chatStep}`}
              style={delay(900 + index * 350)}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#0ac5d7]" />
              <span className="whitespace-nowrap font-semibold text-mk-ink">Calorie MCP</span>
              <span className="hidden sm:inline">search_foods</span>
              <span className="truncate">“{name}”</span>
              <span className="ml-auto text-[#067a88]">✓</span>
            </div>
          ))}
        </div>

        <div className={`flex items-center px-1 text-mk-muted ${styles.typingRow}`}>
          <span className={styles.typingDot} />
          <span className={styles.typingDot} />
          <span className={styles.typingDot} />
        </div>

        <div className={styles.chatStep} style={delay(3050)}>
          <p className="text-mk-ink">From the Calorie MCP database, here is yesterday’s order:</p>
          <table className="mt-3 w-full text-left text-[13px]">
            <thead className="text-mk-muted">
              <tr>
                <th className="py-1 font-medium">Food</th>
                <th className="py-1 text-right font-medium">kcal</th>
                <th className="py-1 text-right font-medium">Protein</th>
                <th className="py-1 text-right font-medium">Carbs</th>
                <th className="py-1 text-right font-medium">Fat</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.food} className="border-t border-mk-hair">
                  <td className="py-1.5">{row.food}</td>
                  <td className="py-1.5 text-right tabular-nums">{row.kcal}</td>
                  <td className="py-1.5 text-right tabular-nums">{row.protein} g</td>
                  <td className="py-1.5 text-right tabular-nums">{row.carbs} g</td>
                  <td className="py-1.5 text-right tabular-nums">{row.fat} g</td>
                </tr>
              ))}
              <tr className="border-t-2 border-mk-ink font-semibold">
                <td className="py-1.5">Total</td>
                <td className="py-1.5 text-right tabular-nums">{TOTAL.kcal.toLocaleString('en-US')}</td>
                <td className="py-1.5 text-right tabular-nums">{TOTAL.protein} g</td>
                <td className="py-1.5 text-right tabular-nums">{TOTAL.carbs} g</td>
                <td className="py-1.5 text-right tabular-nums">{TOTAL.fat} g</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-mk-muted">That’s about two thirds of a 2,000 kcal day, mostly from the burger and fries.</p>
        </div>
      </div>
    </div>
  )
}
