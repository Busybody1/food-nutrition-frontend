import { API_CONFIG } from '@/lib/config/api'
import { PUBLIC_DEMO_RATE_LIMIT } from '@/lib/playground/endpoints'

export const PUBLIC_DEMO_SEARCH_COMMAND = `curl "${API_CONFIG.baseURL.replace(/\/$/, '')}/api/v1/public/search/foods?q=cheddar+cheese&limit=1"`

export const PUBLIC_DEMO_LIMIT_SENTENCE = `The test calls allow ${PUBLIC_DEMO_RATE_LIMIT.hourly} requests an hour per IP address, one second apart, and up to 10 foods per search.`

export const PUBLIC_DEMO_SEARCH_RESPONSE = `{
  "data": [
    {
      "id": 8106537,
      "name": "Cheddar Cheese",
      "is_verified": true,
      "default_portion": { "grams": 28, "label": "1 Oz" },
      "calories_100g": 399,
      "protein_100g": 24.7,
      "carbs_100g": 1.2,
      "fat_100g": 32.6,
      "meal": {
        "calories": 111.7,
        "macros": { "protein": 6.9, "carbs": 0.3, "fat": 9.1 }
      }
    }
  ],
  "total": 1
}`
