import assert from 'node:assert/strict';
import test from 'node:test';
import { getBlogCta, isMcpPost } from './blog-cta.ts';

const offer = {
  foodCountLabel: '6.8M+ foods',
  mcpApps: 'Claude, Claude Code, and Cursor',
  mcpMonthlyUsd: 29,
  mcpAnnualUsd: 228,
};

const post = (slug, title, content) => ({ slug, title, content });

test('an assistant post ends on the Calorie MCP trial', () => {
  const cta = getBlogCta(
    post(
      'gemini-personal-trainer',
      'How to Make Gemini Your Personal Trainer',
      'See [pricing](/mcp/pricing) and the [nutrition API](/nutrition-api).',
    ),
    offer,
  );
  assert.equal(cta.primaryHref, '/mcp/pricing');
  assert.equal(cta.primaryLabel, 'Start your Calorie MCP trial');
  assert.equal(cta.secondaryHref, '/mcp');
  assert.match(cta.description, /Claude, Claude Code, and Cursor/);
  assert.match(cta.description, /\$29 a month or \$228 a year/);
  assert.doesNotMatch(cta.description, /\d-day/);
});

test('an API post keeps the free key button', () => {
  const cta = getBlogCta(
    post('food-barcode-lookup-api', 'Food Barcode API', 'Read [the docs](/docs/barcode-lookup).'),
    offer,
  );
  assert.equal(cta.primaryHref, '/auth/register');
  assert.equal(cta.primaryLabel, 'Get your free API key');
});

test('an API post that mentions the MCP server once stays an API post', () => {
  assert.equal(
    isMcpPost(post('edamam-pricing', 'Edamam Pricing', '[MCP](/mcp) or [plans](/pricing).')),
    false,
  );
  assert.equal(
    isMcpPost(post('photo-calories-api', 'What Cal AI Will Not Tell You', '[Plans](/pricing).')),
    false,
  );
});

test('a post that only links to the MCP pages is an MCP post', () => {
  const only = '[server](https://calorieapi.com/mcp) and [docs](/docs/mcp#tools)';
  assert.equal(isMcpPost(post('grocery-list', 'Weekly Grocery List', only)), true);
  assert.equal(isMcpPost(post('grocery-list', 'Weekly Grocery List', '[x](/mcpx)')), false);
});
