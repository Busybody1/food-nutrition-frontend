import assert from 'node:assert/strict'
import test from 'node:test'
import {
  apiCheckoutSignupPath,
  checkoutIntervalFromSearch,
  mcpCheckoutPath,
  mcpSignupPath,
} from './checkout-intent.ts'

test('the start parameter picks the billing interval', () => {
  assert.equal(checkoutIntervalFromSearch('?start=month'), 'month')
  assert.equal(checkoutIntervalFromSearch('start=year&utm_source=x'), 'year')
  assert.equal(checkoutIntervalFromSearch('?start=weekly'), null)
  assert.equal(checkoutIntervalFromSearch(''), null)
})

test('buy buttons open checkout directly, no sign-up form first', () => {
  assert.equal(mcpCheckoutPath('year'), '/checkout/start?product=mcp&interval=year')
  assert.equal(apiCheckoutSignupPath(3), '/checkout/start?plan_id=3&interval=month')
  assert.equal(apiCheckoutSignupPath(4, 'year'), '/checkout/start?plan_id=4&interval=year')
  assert.equal(
    mcpSignupPath('month'),
    '/auth/register?intent=mcp&next=%2Fcheckout%2Fstart%3Fproduct%3Dmcp%26interval%3Dmonth'
  )
})
