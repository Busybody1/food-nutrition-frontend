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

test('new visitors sign up first and come back to start checkout', () => {
  assert.equal(mcpCheckoutPath('year'), '/mcp/pricing?start=year')
  assert.equal(mcpSignupPath('month'), '/auth/register?intent=mcp&next=%2Fmcp%2Fpricing%3Fstart%3Dmonth')
  assert.equal(apiCheckoutSignupPath(3), '/auth/register?intent=api&next=%2Fcheckout%3Fplan_id%3D3')
})
