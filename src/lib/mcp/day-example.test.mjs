import assert from 'node:assert/strict'
import test from 'node:test'
import { MCP_DAY_MEALS, MCP_DAY_TARGET, mcpDayTotals, mcpDayTurns } from './day-example.ts'

test('the day adds up to the meals it lists', () => {
  assert.deepEqual(mcpDayTotals(1), { calories: 321, proteinG: 26, caloriesLeft: 1211, proteinLeftG: 97 })
  assert.deepEqual(mcpDayTotals(2), { calories: 842, proteinG: 80, caloriesLeft: 690, proteinLeftG: 43 })
  assert.deepEqual(mcpDayTotals(), { calories: 1346, proteinG: 118, caloriesLeft: 186, proteinLeftG: 4 })
})

test('every reply uses the same numbers as the table', () => {
  const replies = mcpDayTurns().filter((turn) => turn.who === 'Claude')
  assert.equal(replies.length, MCP_DAY_MEALS.length + 1)
  assert.match(replies[0].text, new RegExp(MCP_DAY_TARGET.calories.toLocaleString('en-US')))
  assert.match(replies[2].text, /690 kcal and 43 g of protein left/)
  assert.match(replies[3].text, /1,346 kcal, about 4 g short/)
  assert.ok(replies.every((turn) => turn.tools))
})
