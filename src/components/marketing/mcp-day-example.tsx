import { MarketingFloatCard } from '@/components/marketing/marketing-cards'
import { MCP_DAY_MEALS, MCP_DAY_TARGET, mcpDayFoods, mcpDayTotals, mcpDayTurns } from '@/lib/mcp/day-example'

const CELL = 'px-4 py-3.5 align-top sm:px-5'
const NUMBER_CELL = `${CELL} text-right tabular-nums text-mk-ink`

export function McpDayExample() {
  const day = mcpDayTotals()
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
      <ol className="marketing-callout space-y-3 px-4 py-6 sm:px-6">
        {mcpDayTurns().map((turn) => (
          <li key={turn.text} className={turn.who === 'You' ? 'flex justify-end' : ''}>
            {turn.who === 'You' ? (
              <div className="max-w-[90%] rounded-2xl rounded-br-md bg-brand px-4 py-3 text-mk-ink shadow-float">
                <p className="text-xs font-medium text-mk-ink/70">You</p>
                <p className="mt-1 text-[15px] leading-relaxed">{turn.text}</p>
              </div>
            ) : (
              <MarketingFloatCard className="max-w-[90%] p-4">
                <p className="text-xs font-medium text-mk-muted">Claude</p>
                <p className="mt-1 text-[15px] leading-relaxed text-mk-ink">{turn.text}</p>
                <p className="mt-2 break-words font-mono text-xs text-mk-muted">{turn.tools}</p>
              </MarketingFloatCard>
            )}
          </li>
        ))}
      </ol>

      <div className="min-w-0 lg:sticky lg:top-[calc(var(--site-header-offset)+2.5rem)]">
        <div className="overflow-hidden rounded-[22px] border border-mk-hair bg-white">
          <table className="w-full text-sm">
            <caption className="sr-only">Calories and protein for each meal, with the day total</caption>
            <thead>
              <tr className="bg-mk-stage text-left">
                <th scope="col" className={`${CELL} font-semibold text-mk-ink`}>Meal</th>
                <th scope="col" className={`${CELL} text-right font-semibold text-mk-ink`}>Calories</th>
                <th scope="col" className={`${CELL} text-right font-semibold text-mk-ink`}>Protein</th>
              </tr>
            </thead>
            <tbody>
              {MCP_DAY_MEALS.map((meal) => (
                <tr key={meal.meal} className="border-t border-mk-hair">
                  <th scope="row" className={`${CELL} text-left font-medium text-mk-ink`}>
                    {meal.meal}
                    <span className="mt-0.5 block font-normal leading-relaxed text-mk-muted">{mcpDayFoods(meal)}</span>
                  </th>
                  <td className={NUMBER_CELL}>{Math.round(meal.calories)}</td>
                  <td className={NUMBER_CELL}>{Math.round(meal.proteinG)} g</td>
                </tr>
              ))}
              <tr className="border-t border-mk-hair bg-mk-stage">
                <th scope="row" className={`${CELL} text-left font-semibold text-mk-ink`}>Day total</th>
                <td className={`${NUMBER_CELL} font-semibold`}>{day.calories.toLocaleString('en-US')}</td>
                <td className={`${NUMBER_CELL} font-semibold`}>{day.proteinG} g</td>
              </tr>
              <tr className="border-t border-mk-hair">
                <th scope="row" className={`${CELL} text-left font-medium text-mk-ink`}>Target</th>
                <td className={NUMBER_CELL}>{MCP_DAY_TARGET.calories.toLocaleString('en-US')}</td>
                <td className={NUMBER_CELL}>{Math.round(MCP_DAY_TARGET.proteinG)} g</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-mk-muted">
          The numbers come from real Calorie MCP lookups on 23 December 2026. The wording of the chat is an example.
          The target is an estimate, not medical advice.
        </p>
      </div>
    </div>
  )
}
