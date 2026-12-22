import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const FLAG = 'NEXT_PUBLIC_MCP_OAUTH_ENABLED'
const UNTESTED_APPS = /ChatGPT|Gemini|Grok/

async function withSignIn(value, run) {
  const previous = process.env[FLAG]
  process.env[FLAG] = value
  try {
    const catalog = await import(`./catalog.ts?sign-in=${value}`)
    return await run(catalog)
  } finally {
    if (previous === undefined) delete process.env[FLAG]
    else process.env[FLAG] = previous
  }
}

function pageCopy(catalog) {
  return [
    catalog.mcpLandingMetaDescription('6.8M+ foods'),
    catalog.mcpLandingLead('6.8M+ foods'),
    catalog.claudeOAuthSteps('https://calorieapiadmin.com/mcp/'),
    ...catalog.MCP_CONNECT_STEPS.flatMap((step) => [step.name, step.text]),
    ...catalog.MCP_PAGE_FAQS.flatMap((item) => [item.q, item.a]),
    ...catalog.MCP_FAQS.flatMap((item) => [item.q, item.a]),
  ]
}

test('with sign-in on, the page names the Claude apps next to Claude Code and Cursor', async () => {
  await withSignIn('true', (catalog) => {
    assert.equal(catalog.mcpAppsLabel(), 'Claude, Claude Code, and Cursor')
    assert.match(catalog.MCP_CONNECT_STEPS[1].name, /Claude, Claude Code, or Cursor/)
    assert.match(catalog.MCP_CONNECT_STEPS[1].text, /Claude\.ai.*custom connector.*sign in/)
    const tracker = catalog.MCP_PAGE_FAQS.find((item) => item.q === 'Is this a calorie tracker MCP?')
    assert.match(tracker.a, /In the Claude apps, the log is the conversation/)
    const copy = pageCopy(catalog).join('\n')
    assert.doesNotMatch(copy, /sign-in (for Claude apps )?(is|stays) off/i)
    assert.doesNotMatch(copy, UNTESTED_APPS)
  })
})

test('with sign-in off, no copy promises a login in the Claude apps', async () => {
  await withSignIn('false', (catalog) => {
    assert.equal(catalog.mcpAppsLabel(), 'Claude Code and Cursor')
    const copy = pageCopy(catalog).join('\n')
    assert.doesNotMatch(copy, /custom connector/)
    assert.doesNotMatch(copy, /use the sign-in screen/)
    assert.doesNotMatch(copy, /the log is the conversation/)
  })
})

test('the search snippet fits in a result and carries the catalog size and price', async () => {
  await withSignIn('true', (catalog) => {
    const description = catalog.mcpLandingMetaDescription('6.8M+ foods')
    assert.ok(description.length <= 165, `${description.length}`)
    assert.match(description, /nutrition MCP server and calorie tracker/)
    assert.match(description, /6\.8M\+ foods/)
    assert.match(description, /\$29 a month or \$228 a year/)
  })
})

test('llms.txt and the schema use the same app list as the page', async () => {
  const previous = process.env[FLAG]
  process.env[FLAG] = 'true'
  try {
    const { buildLlmsTxtFromInput } = await import('../blog-discovery-format.ts')
    const body = buildLlmsTxtFromInput([], {
      siteName: 'Calorie API',
      siteDescription: 'Nutrition & food REST API.',
      siteUrl: 'https://calorieapi.com',
      supportEmail: 'support@calorieapi.com',
      apiBaseUrl: 'https://api.example.com',
      blogUrl: 'https://calorieapi.com/blog',
      feedUrl: 'https://calorieapi.com/blog/feed.xml',
      blogPostUrl: (slug) => `https://calorieapi.com/blog/${slug}`,
    })
    assert.match(body, /for Claude, Claude Code, and Cursor/)
    assert.match(body, /Claude\.ai, Claude Desktop, and Claude mobile use the sign-in screen/)
    assert.doesNotMatch(body, UNTESTED_APPS)
  } finally {
    if (previous === undefined) delete process.env[FLAG]
    else process.env[FLAG] = previous
  }
})

test('marketing files take the app list from the catalog instead of spelling it out', () => {
  const src = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
  const files = [
    'components/marketing/mcp-pricing-card.tsx',
    'components/marketing/pricing-content.tsx',
    'components/marketing/home-mcp-section.tsx',
    'components/dashboard/ConnectToClaude.tsx',
  ]
  for (const file of files) {
    const text = readFileSync(join(src, file), 'utf8')
    assert.match(text, /mcpApps(Choice)?Label\(\)/, file)
    assert.doesNotMatch(text, /(Using|Connect to) Claude Code or Cursor/, file)
  }
})
