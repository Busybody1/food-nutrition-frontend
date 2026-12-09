import assert from 'node:assert/strict'
import test from 'node:test'
import { NO_IMAGE_CALORIE, normalizeImageCalorieAccess } from '../api/image-calorie.ts'
import {
  countingRules,
  emptyStateDescription,
  errorRows,
  exampleResponse,
  limitCards,
  meterLabel,
  responseNotes,
} from './image-calorie.ts'

const paygPayload = {
  available: true,
  meter: 'payg',
  endpoint: '/api/v1/vision/calories',
  method: 'POST',
  file_field: 'file',
  formats: ['JPEG', 'PNG', 'WebP'],
  max_upload_bytes: 5242880,
  key_product: 'rest',
  payg: { price_per_photo_usd: 0.01, used_this_month: 42, monthly_cap: 25000, resets_on: '2027-01-01', billing_ready: true },
}

test('pay per photo access is normalized', () => {
  const access = normalizeImageCalorieAccess(paygPayload)
  assert.equal(access.meter, 'payg')
  assert.equal(access.key_product, 'rest')
  assert.deepEqual(access.payg, paygPayload.payg)
  assert.equal(access.pilot, null)
})

test('unavailable access keeps the offered photo price', () => {
  const access = normalizeImageCalorieAccess({ available: false, meter: null, photo_price_usd: 0.01 })
  assert.equal(access.available, false)
  assert.equal(access.photo_price_usd, 0.01)
  assert.deepEqual(normalizeImageCalorieAccess({ available: false, meter: null }), NO_IMAGE_CALORIE)
})

test('empty state names the price only when photos are sold', () => {
  assert.equal(emptyStateDescription({ photo_price_usd: 0.01 }), 'Food photos are $0.01 a photo on every paid plan.')
  assert.equal(emptyStateDescription({ photo_price_usd: null }), 'Photo analysis comes with Enterprise and Custom plans.')
})

test('pay per photo cards, rules, errors and example', () => {
  const access = normalizeImageCalorieAccess(paygPayload)
  assert.equal(meterLabel('payg'), 'Pay per photo')
  const cards = limitCards(access)
  assert.deepEqual(
    cards.map((card) => [card.key, card.value]),
    [
      ['month', '42'],
      ['cost', '$0.01'],
      ['cap', '25,000'],
    ]
  )
  const rules = countingRules(access)
  assert.ok(rules.includes('Each photo is $0.01, added to your monthly bill.'))
  assert.ok(errorRows('payg').some((row) => row.code === 'image_calorie_billing_required'))
  assert.ok(errorRows('payg').some((row) => row.code === 'image_calorie_monthly_photo_cap'))
  const example = JSON.parse(exampleResponse(access))
  assert.equal(example.price_per_photo_usd, 0.01)
  assert.equal(example.photos_this_month, 13)
  assert.ok(responseNotes(access).some((note) => note.startsWith('photos_this_month')))
  const copy = [...rules, ...cards.flatMap((card) => [card.label, card.value, card.hint]), ...errorRows('payg').map((row) => row.meaning)]
  for (const text of copy) assert.equal(text.includes('—'), false, text)
})
