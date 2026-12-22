import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MCP_LANDING_H1,
  MCP_PAGE_FAQS,
  MCP_TOOLS,
  annualSavingsUsd,
  mcpLandingLead,
  mcpLandingMetaDescription,
  claudeCodeCommand,
  cursorConfig,
  mcpEndpoint,
  mcpFaqsForTrial,
  mcpPricingLeadForTrial,
  mcpTrialChargeNote,
  mcpTrialClick,
  mcpTrialCtaLabel,
  safeNextPath,
  isSafeOAuthRedirect,
} from './catalog.ts'

test('annual savings is the gap versus twelve monthly payments', () => {
  assert.equal(annualSavingsUsd(29, 228), 120)
  assert.equal(annualSavingsUsd(29, 400), 0)
  assert.equal(annualSavingsUsd(Number.NaN, 228), 0)
})

test('the landing FAQ explains the service and the plan limits', () => {
  assert.ok(MCP_PAGE_FAQS.length >= 8 && MCP_PAGE_FAQS.length <= 10)
  const questions = MCP_PAGE_FAQS.map((item) => item.q).join(' ')
  const answers = MCP_PAGE_FAQS.map((item) => item.a).join(' ')
  assert.match(MCP_LANDING_H1, /Calorie MCP/)
  assert.match(mcpLandingMetaDescription('4M+ foods'), /Calorie MCP/)
  assert.match(mcpLandingLead('4M+ foods'), /A calorie MCP is a Model Context Protocol server/)
  assert.match(questions, /What is a calorie MCP/)
  assert.match(questions, /What is a nutrition MCP server/)
  assert.match(questions, /track calories with Claude AI/)
  assert.match(questions, /MyFitnessPal/)
  assert.match(answers, /403/)
  assert.match(answers, /personal use/i)
  assert.equal(answers.includes('fn_'), false)
})

test('the documented MCP URL keeps the trailing slash', () => {
  const previous = process.env.NEXT_PUBLIC_API_URL
  process.env.NEXT_PUBLIC_API_URL = 'https://calorieapiadmin.com'
  assert.equal(mcpEndpoint(), 'https://calorieapiadmin.com/mcp/')
  process.env.NEXT_PUBLIC_API_URL = 'https://calorieapiadmin.com/'
  assert.equal(mcpEndpoint(), 'https://calorieapiadmin.com/mcp/')
  if (previous === undefined) delete process.env.NEXT_PUBLIC_API_URL
  else process.env.NEXT_PUBLIC_API_URL = previous
})

test('connect snippets use a placeholder key', () => {
  const command = claudeCodeCommand('https://calorieapiadmin.com/mcp')
  const config = cursorConfig('https://calorieapiadmin.com/mcp')
  assert.match(command, /X-API-Key: YOUR_KEY/)
  assert.match(config, /YOUR_KEY/)
  assert.equal(config.includes('fn_'), false)
  assert.equal(MCP_TOOLS.length, 8)
})

test('login next paths stay on this site', () => {
  assert.equal(safeNextPath('/mcp/pricing'), '/mcp/pricing')
  assert.equal(safeNextPath('/dashboard/api-keys?mcp=connected'), '/dashboard/api-keys?mcp=connected')
  assert.equal(safeNextPath('https://evil.example/mcp'), null)
  assert.equal(safeNextPath('//evil.example/mcp'), null)
  assert.equal(safeNextPath('/oauth/consent?request=abc'), '/oauth/consent?request=abc')
  assert.equal(safeNextPath('/oauth/authorize'), null)
  assert.equal(safeNextPath('/pricing'), null)
  assert.equal(safeNextPath('/team/accept?token=abc_123'), '/team/accept?token=abc_123')
  assert.equal(safeNextPath('/team/acceptx'), null)
  assert.equal(safeNextPath('/team'), null)
})

test('oauth return urls stay on the client host', () => {
  assert.equal(isSafeOAuthRedirect('https://claude.ai/api/mcp/auth_callback?code=1', 'claude.ai'), true)
  assert.equal(isSafeOAuthRedirect('http://127.0.0.1:53123/callback?code=1', '127.0.0.1'), true)
  assert.equal(isSafeOAuthRedirect('http://127.0.0.1:53123/callback?code=1', 'claude.ai'), false)
  assert.equal(isSafeOAuthRedirect('http://localhost:53123/callback?code=1', 'claude.ai'), false)
  assert.equal(isSafeOAuthRedirect('https://evil.example/callback', 'claude.ai'), false)
  assert.equal(isSafeOAuthRedirect('javascript:alert(1)', 'claude.ai'), false)
})

test('trial buttons name the assigned length and only the 5-day arm states the charge', () => {
  assert.equal(
    mcpTrialCtaLabel({ opening: false, trialDays: null, offerPending: false }),
    'Start 7-day trial'
  )
  assert.equal(
    mcpTrialCtaLabel({ opening: false, trialDays: 7, offerPending: false }),
    'Start 7-day trial'
  )
  assert.equal(
    mcpTrialCtaLabel({ opening: false, trialDays: 5, offerPending: false }),
    'Start 5-day trial'
  )
  assert.equal(
    mcpTrialCtaLabel({ opening: true, trialDays: 5, offerPending: false }),
    'Opening checkout'
  )
  assert.equal(
    mcpTrialCtaLabel({ opening: false, trialDays: null, offerPending: true }),
    'Start trial'
  )
  assert.equal(
    mcpTrialCtaLabel({ opening: false, trialDays: null, offerPending: false, offerFailed: true }),
    'Start trial'
  )
  assert.equal(mcpTrialChargeNote(7), null)
  assert.equal(mcpTrialChargeNote(null), null)
  assert.match(mcpTrialChargeNote(5), /after 5 days/)
  const lead = 'Calorie MCP pricing is $29 a month. The 7-day trial is on the yearly plan and needs a card.'
  assert.equal(mcpPricingLeadForTrial(lead, 7), lead)
  assert.match(mcpPricingLeadForTrial(lead, 5), /5-day trial is on the yearly plan/)
  const faqs = mcpFaqsForTrial(
    [{ q: 'What are the nutrition MCP server trial limits?', a: '7 days on the yearly plan, card required. Trial: 5/min.' }],
    5
  )
  assert.match(faqs[0].a, /5 days on the yearly plan, card required/)
  assert.match(faqs[0].a, /5\/min/)
})

test('trial click signs out users in and only checks out an open plan', () => {
  assert.equal(
    mcpTrialClick({ loading: true, isAuthenticated: false, hasSession: false, checkoutOpen: false }),
    'login'
  )
  assert.equal(
    mcpTrialClick({ loading: true, isAuthenticated: false, hasSession: true, checkoutOpen: true }),
    'wait'
  )
  assert.equal(
    mcpTrialClick({ loading: false, isAuthenticated: true, hasSession: true, checkoutOpen: false }),
    'closed'
  )
  assert.equal(
    mcpTrialClick({ loading: false, isAuthenticated: true, hasSession: true, checkoutOpen: true }),
    'checkout'
  )
})
