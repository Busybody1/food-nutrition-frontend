export type McpDayMeal = {
  meal: string
  foods: { name: string; grams: number }[]
  calories: number
  proteinG: number
}

export const MCP_DAY_TARGET = { calories: 1532, proteinG: 122.4 } as const

export const MCP_DAY_MEALS: readonly McpDayMeal[] = [
  {
    meal: 'Breakfast',
    foods: [
      { name: 'plain nonfat Greek yogurt', grams: 200 },
      { name: 'blueberries', grams: 80 },
      { name: 'rolled oats', grams: 40 },
    ],
    calories: 321.2,
    proteinG: 25.74,
  },
  {
    meal: 'Lunch',
    foods: [
      { name: 'roasted chicken breast', grams: 150 },
      { name: 'cooked white rice', grams: 180 },
      { name: 'cooked broccoli', grams: 100 },
    ],
    calories: 520.7,
    proteinG: 53.98,
  },
  {
    meal: 'Dinner',
    foods: [
      { name: 'grilled salmon', grams: 150 },
      { name: 'boiled potatoes', grams: 250 },
    ],
    calories: 504,
    proteinG: 38.27,
  },
]

export type McpDayTotals = {
  calories: number
  proteinG: number
  caloriesLeft: number
  proteinLeftG: number
}

export function mcpDayTotals(mealCount: number = MCP_DAY_MEALS.length): McpDayTotals {
  const eaten = MCP_DAY_MEALS.slice(0, mealCount)
  const calories = eaten.reduce((sum, meal) => sum + meal.calories, 0)
  const proteinG = eaten.reduce((sum, meal) => sum + meal.proteinG, 0)
  return {
    calories: Math.round(calories),
    proteinG: Math.round(proteinG),
    caloriesLeft: Math.round(MCP_DAY_TARGET.calories - calories),
    proteinLeftG: Math.round(MCP_DAY_TARGET.proteinG - proteinG),
  }
}

export function mcpDayFoods(meal: McpDayMeal): string {
  const foods = meal.foods.map((food) => `${food.grams} g ${food.name}`)
  if (foods.length < 3) return foods.join(' and ')
  return `${foods.slice(0, -1).join(', ')}, and ${foods[foods.length - 1]}`
}

export type McpDayTurn = { who: 'You' | 'Claude'; text: string; tools?: string }

export function mcpDayTurns(): McpDayTurn[] {
  const [breakfast, lunch, dinner] = MCP_DAY_MEALS
  const afterLunch = mcpDayTotals(2)
  const day = mcpDayTotals()
  const kcal = (value: number) => Math.round(value).toLocaleString('en-US')
  return [
    {
      who: 'You',
      text: 'I am 34, female, 68 kg and 167 cm. I am lightly active and want to lose weight. What should I aim for?',
    },
    {
      who: 'Claude',
      text: `Start with ${kcal(MCP_DAY_TARGET.calories)} kcal and ${Math.round(MCP_DAY_TARGET.proteinG)} g of protein a day. It comes from a formula, so check it against your weight after two weeks.`,
      tools: 'calculate_macro_targets',
    },
    { who: 'You', text: `Breakfast was ${mcpDayFoods(breakfast)}.` },
    {
      who: 'Claude',
      text: `That is ${kcal(breakfast.calories)} kcal and ${Math.round(breakfast.proteinG)} g of protein.`,
      tools: 'search_foods, calculate_recipe',
    },
    { who: 'You', text: `Lunch was ${mcpDayFoods(lunch)}. What do I have left?` },
    {
      who: 'Claude',
      text: `Lunch was ${kcal(lunch.calories)} kcal and ${Math.round(lunch.proteinG)} g. You have ${kcal(afterLunch.caloriesLeft)} kcal and ${afterLunch.proteinLeftG} g of protein left.`,
      tools: 'search_foods, calculate_recipe',
    },
    { who: 'You', text: `Would ${mcpDayFoods(dinner)} fit?` },
    {
      who: 'Claude',
      text: `Yes. That is ${kcal(dinner.calories)} kcal and ${Math.round(dinner.proteinG)} g. You would finish on ${kcal(day.calories)} kcal, about ${day.proteinLeftG} g short on protein.`,
      tools: 'search_foods, calculate_recipe',
    },
  ]
}
