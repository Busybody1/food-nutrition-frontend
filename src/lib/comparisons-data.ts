import {
  FOOD_DATABASE_SIZE_LABEL,
  SITE_NAME,
  FREE_TIER_LABEL,
  ENTRY_PLAN_LABEL,
  PRICING_SENTENCE,
  ENTRY_PLAN_PRICE_USD,
} from '@/lib/site'
import type { FaqItem } from '@/lib/faq-data'

export type ComparisonRow = {
  dimension: string
  us: string
  them: string
}

export type ComparisonPage = {

  slug: string
  competitor: string
  h1: string
  metaTitle: string
  description: string
  keywords: string[]
  intro: string[]
  matrix: ComparisonRow[]

  whenTheyFit: string[]
  whenWeFit: string[]
  migration: string[]
  faqs: FaqItem[]
  related: { label: string; href: string }[]
  summary: string

  asOf: string
  dateModified: string
}

export const COMPARISON_DISCLAIMER = (asOf: string) =>
  `Comparison notes reviewed as of ${asOf}. Competitor capabilities and pricing change; verify details against their current documentation before deciding.`

export const COMPARISON_PAGES: ComparisonPage[] = [
  {
    slug: 'nutritionix-alternative',
    competitor: 'Nutritionix',
    h1: 'Nutritionix Alternative',
    metaTitle: 'Nutritionix Alternative: 1,000 Free Calls/Mo',
    description:
      `Calorie API vs Nutritionix: REST food search, barcode lookup, verified per-100g macros. ${PRICING_SENTENCE}`,
    keywords: [
      'Nutritionix alternative',
      'Nutritionix vs Calorie API',
      'nutrition API comparison',
      'food database API alternative',
    ],
    intro: [
      `A Nutritionix alternative for REST food search is ${SITE_NAME}: verified macros per 100 g, barcode lookup, and ${FREE_TIER_LABEL}. Notes on this page were reviewed on 27 November 2026. Nutritionix is known for natural-language food parsing and restaurant-chain coverage.`,
      'Which is right depends on what your product actually does with food data. This page lays out the differences honestly so you can decide quickly.',
    ],
    matrix: [
      {
        dimension: 'Primary focus',
        us: `REST food search, barcode lookup, and verified per-100g macros (${FOOD_DATABASE_SIZE_LABEL})`,
        them: 'Natural-language food parsing, restaurant chain data, and tracking APIs',
      },
      {
        dimension: 'Barcode lookup',
        us: 'UPC/EAN with automatic Open Food Facts fallback and one normalized response shape',
        them: 'UPC lookup against their branded food database',
      },
      {
        dimension: 'Data quality control',
        us: 'verified_only filter guarantees curated foods with complete macros',
        them: 'Large branded database; verification approach differs by data source',
      },
      {
        dimension: 'Commercial licensing',
        us: 'Explicit self-serve: Plus/Enterprise plan + one request header',
        them: 'Plans priced by monthly active users and billed annually',
      },
      {
        dimension: 'Getting started',
        us: 'Free tier, no credit card; public playground without signup',
        them: 'No public free tier; a free business trial for up to 2 monthly active users',
      },
      {
        dimension: 'Pricing',
        us: `${FREE_TIER_LABEL}, then ${ENTRY_PLAN_LABEL} - flat monthly, no per-request metering`,
        them: 'Starter $499 a month (up to 200 monthly active users), MVP $999 (up to 1,000), Unicorn from $1,850; billed annually',
      },
    ],
    whenTheyFit: [
      'You want natural-language meal parsing ("2 eggs and toast") out of the box.',
      'Restaurant chain menu data is central to your product.',
      'You already use their tracking endpoints and the migration cost outweighs the benefits.',
    ],
    whenWeFit: [
      'You want predictable REST search + barcode + details endpoints with a paginated JSON envelope.',
      'Verified, per-100g normalized macro data matters for your calorie math.',
      'You want barcode coverage that extends past a single catalog via Open Food Facts fallback.',
      'You want commercial licensing to be a plan feature, not a sales conversation.',
    ],
    migration: [
      'Migration is mostly field mapping: swap your auth header to X-API-Key, point search at GET /api/v1/search/foods, and map macro fields to the per-100g baseline (calories, protein, carbs, fat). Barcode flows move to GET /api/v1/search/barcode/{upc} unchanged from the scanner side.',
      'Food IDs differ between providers, so re-resolve stored foods by name or barcode once and cache our stable IDs going forward.',
    ],
    faqs: [
      {
        q: 'Does Calorie API have natural-language meal parsing like Nutritionix?',
        a: 'No, search is keyword-based with multi-word ranking and match modes. If free-text meal parsing is your core interaction, Nutritionix is genuinely strong there; many trackers find ranked multi-word search covers their logging flow.',
      },
      {
        q: 'How do the food databases compare in size?',
        a: `Calorie API covers ${FOOD_DATABASE_SIZE_LABEL} plus Open Food Facts fallback on barcodes. Database sizes shift constantly across providers, coverage of the foods your users log matters more than headline totals, so test both with your real queries.`,
      },
      {
        q: 'Can I run both during a migration?',
        a: 'Yes, a common pattern is routing barcode traffic to Calorie API first (for the fallback coverage) while search migrates feature-by-feature behind a flag.',
      },
    ],
    related: [
      { label: 'Food database API overview', href: '/food-database-api' },
      { label: 'Barcode nutrition API overview', href: '/barcode-nutrition-api' },
      { label: 'All nutrition API comparisons', href: '/compare' },
      { label: 'API documentation', href: '/docs' },
    ],
    summary: 'REST-first verified food data vs Nutritionix’s NLP parsing and restaurant focus.',
    asOf: '27 November 2026',
    dateModified: '2026-11-27',
  },
  {
    slug: 'edamam-alternative',
    competitor: 'Edamam',
    h1: 'Edamam Alternative',
    metaTitle: 'Edamam Alternative: Flat Pricing from $15/mo',
    description:
      `Calorie API vs Edamam: food-level data and barcode lookup instead of recipe analysis. ${PRICING_SENTENCE}`,
    keywords: [
      'Edamam alternative',
      'Edamam vs Calorie API',
      'recipe nutrition API comparison',
      'food API alternative',
    ],
    intro: [
      `An Edamam alternative for food-level data is ${SITE_NAME}: search, barcode lookup, and macros per 100 g, with ${FREE_TIER_LABEL}. Notes were reviewed on 27 November 2026. Edamam is known for recipe-level analysis, which is a different job.`,
      'If your product needs recipe ingestion as a service, Edamam earns its place. If it logs foods, scans barcodes, or computes its own plans, food-level data with predictable licensing is usually the simpler foundation.',
    ],
    matrix: [
      {
        dimension: 'Primary focus',
        us: 'Food-level search, barcode lookup, and verified macros over REST',
        them: 'Recipe nutrition analysis, diet labeling, and meal recommendations',
      },
      {
        dimension: 'Recipe handling',
        us: 'Resolve ingredients individually and aggregate in your code (guides show the pattern)',
        them: 'Recipe ingestion endpoint returns aggregate nutrition per recipe',
      },
      {
        dimension: 'Barcode lookup',
        us: 'UPC/EAN endpoint with Open Food Facts fallback built in',
        them: 'Available within their food database API',
      },
      {
        dimension: 'Pricing model',
        us: 'Flat monthly plans with per-minute limits and monthly quotas',
        them: 'Prepaid monthly plans per product; the Food Database API starts at $14 a month for 100,000 calls',
      },
      {
        dimension: 'Data normalization',
        us: 'Per-100g macros guaranteed on every food',
        them: 'Per-serving and per-recipe outputs depending on endpoint',
      },
      {
        dimension: 'Pricing',
        us: `${FREE_TIER_LABEL}, then ${ENTRY_PLAN_LABEL} - flat monthly, no per-request metering`,
        them: 'Food Database: $14, $69, or $299 a month for 100,000, 750,000, or 5,000,000 calls, with a 30-day trial on the $14 plan; Nutrition Analysis from $29 a month',
      },
    ],
    whenTheyFit: [
      'You need turnkey recipe analysis: paste ingredients, receive a nutrition label.',
      'Diet and allergen classification at the recipe level is core to your product.',
      'You want meal recommendation endpoints rather than building recommendation logic.',
    ],
    whenWeFit: [
      'Your product logs individual foods or scans barcodes more than it ingests recipes.',
      'You want flat, predictable monthly pricing as volume grows.',
      'You prefer owning aggregation logic with a guaranteed per-100g baseline.',
      'Verified-only data mode matters for your accuracy story.',
    ],
    migration: [
      'For food search flows, migration is direct: X-API-Key auth, GET /api/v1/search/foods, and per-100g macro mapping. For recipe analysis flows, the pattern shifts, resolve each ingredient via search once, cache the stable food IDs, and aggregate by quantity in your code. The Python guide shows the aggregation building blocks.',
    ],
    faqs: [
      {
        q: 'Can Calorie API analyze a full recipe like Edamam?',
        a: 'Not as a single endpoint. You resolve ingredients individually and aggregate per-100g macros by quantity. It is more code than a recipe endpoint, but you keep control of matching and the result is fully cacheable.',
      },
      {
        q: 'Which is cheaper at scale?',
        a: 'It depends on call patterns. Flat monthly plans are easiest to predict when volume grows steadily. Model your expected requests against both providers’ current pricing pages before committing.',
      },
      {
        q: 'Do both support commercial products?',
        a: 'Yes. On Calorie API commercial use is a plan feature (Plus/Enterprise plus a request header); Edamam licenses commercially through its tiers. Either way, read the terms before launch.',
      },
    ],
    related: [
      { label: 'Nutrition analysis API overview', href: '/nutrition-analysis-api' },
      { label: 'Python nutrition data guide', href: '/docs/guides/python-nutrition-data' },
      { label: 'All nutrition API comparisons', href: '/compare' },
      { label: 'Solutions for meal planning apps', href: '/solutions/meal-planning-apps' },
    ],
    summary: 'Food-level data and flat pricing vs Edamam’s recipe-analysis services.',
    asOf: '27 November 2026',
    dateModified: '2026-11-27',
  },
  {
    slug: 'usda-fooddata-central-alternative',
    competitor: 'USDA FoodData Central',
    h1: 'USDA FoodData Central Alternative',
    metaTitle: 'USDA FDC Alternative: Barcode & Typeahead API',
    description:
      `Calorie API vs USDA FoodData Central: barcode lookup, typeahead and support on top of reference data. ${PRICING_SENTENCE}`,
    keywords: [
      'USDA FoodData Central alternative',
      'USDA API vs commercial nutrition API',
      'free nutrition API limitations',
      'FDC API production',
    ],
    intro: [
      `A USDA FoodData Central alternative is what a commercial app adds when it needs barcode lookup and autocomplete. ${SITE_NAME} is that REST API, with ${FREE_TIER_LABEL}. USDA FoodData Central remains free reference data for US generic foods. Notes were reviewed on 27 November 2026.`,
      'The gaps show up in production consumer apps: international and long-tail branded coverage, barcode lookup UX, autocomplete endpoints, and support commitments. That is the layer a commercial food API adds.',
    ],
    matrix: [
      {
        dimension: 'Cost',
        us: 'Free development tier; paid plans for scale and commercial use',
        them: 'Free (US government data, api.data.gov key)',
      },
      {
        dimension: 'Generic US foods',
        us: 'Covered, with verified curation and per-100g normalization',
        them: 'Authoritative reference standard (Foundation/SR Legacy data)',
      },
      {
        dimension: 'Branded & international products',
        us: `${FOOD_DATABASE_SIZE_LABEL} plus Open Food Facts barcode fallback for the long tail`,
        them: 'US-centric branded data; international coverage limited',
      },
      {
        dimension: 'App-oriented endpoints',
        us: 'Autocomplete suggest, ranked multi-word search, barcode-to-nutrition in one call',
        them: 'Research-oriented search; no typeahead-optimized or barcode-first endpoints',
      },
      {
        dimension: 'Support & guarantees',
        us: 'Support, dashboards, and enterprise terms available',
        them: 'Public service, no SLA or support channel',
      },
      {
        dimension: 'Pricing',
        us: `${FREE_TIER_LABEL}, then ${ENTRY_PLAN_LABEL} - flat monthly, no per-request metering`,
        them: 'Free, US government funded; a free key allows 1,000 requests an hour, DEMO_KEY 30 an hour and 50 a day',
      },
    ],
    whenTheyFit: [
      'Research, academic, or internal tools where US generic-food data is enough.',
      'Zero-budget projects that can build their own search UX on top.',
      'You need the authoritative USDA nutrient detail for compliance or research citations.',
    ],
    whenWeFit: [
      'Consumer apps that need typeahead, ranked search, and barcode scanning UX.',
      'Products whose users log branded and international foods.',
      'Teams that want a support channel and terms behind a production dependency.',
      'Hybrid setups: USDA for reference data, Calorie API for the live logging flow.',
    ],
    migration: [
      'Teams often keep FDC for reference analysis and put Calorie API in the interactive path: suggest for typeahead, search for logging, barcode for packaged foods. If you migrate fully, map FDC nutrient fields to the per-100g macro baseline and re-resolve stored foods by name once to obtain stable IDs.',
    ],
    faqs: [
      {
        q: 'Is USDA data inside Calorie API?',
        a: 'The catalog includes curated generic foods consistent with USDA reference data alongside branded and international products; verified_only surfaces the curated tier.',
      },
      {
        q: 'Why pay when USDA is free?',
        a: 'You are paying for the productized layer: autocomplete, ranked search, barcode-with-fallback, branded/international coverage, dashboards, and support. If you do not need that layer, USDA is the right call.',
      },
      {
        q: 'Can I use both together?',
        a: 'Yes, a common architecture uses FDC for authoritative reference lookups and Calorie API for the user-facing logging flow where UX endpoints matter.',
      },
    ],
    related: [
      { label: 'Food database API overview', href: '/food-database-api' },
      { label: 'Food Search API reference', href: '/docs/food-search' },
      { label: 'All nutrition API comparisons', href: '/compare' },
      { label: 'Solutions for healthcare', href: '/solutions/healthcare' },
    ],
    summary: 'Production app layer (typeahead, barcode, support) vs the free USDA reference API.',
    asOf: '27 November 2026',
    dateModified: '2026-11-27',
  },
  {
    slug: 'spoonacular-alternative',
    competitor: 'Spoonacular',
    h1: 'Spoonacular Alternative',
    metaTitle: 'Spoonacular Alternative: Flat $15/mo, No Points',
    description:
      `Calorie API vs Spoonacular: nutrition data infrastructure, not recipe content, with no per-request points. ${PRICING_SENTENCE}`,
    keywords: [
      'Spoonacular alternative',
      'Spoonacular vs Calorie API',
      'recipe API vs food API',
      'nutrition data API comparison',
    ],
    intro: [
      `A Spoonacular alternative for nutrition data, rather than recipe content, is ${SITE_NAME}: search, barcode lookup, and verified macros, with ${FREE_TIER_LABEL}. Notes were reviewed on 27 November 2026. Spoonacular is a recipe-content platform priced on points.`,
      'Products that need recipe content should look at Spoonacular seriously. Products that need reliable food data underneath their own content usually want the infrastructure shape.',
    ],
    matrix: [
      {
        dimension: 'Primary focus',
        us: 'Food search, barcode lookup, verified macro data',
        them: 'Recipe content (instructions, images), meal-plan content, product data',
      },
      {
        dimension: 'Pricing model',
        us: 'Flat monthly plans with clear per-minute limits and quotas',
        them: 'Points-based: different endpoints consume different point amounts',
      },
      {
        dimension: 'Nutrition data shape',
        us: 'Per-100g normalized macros plus structured nutrient arrays',
        them: 'Nutrition attached to recipes and products',
      },
      {
        dimension: 'Barcode lookup',
        us: 'Dedicated UPC/EAN endpoint with Open Food Facts fallback',
        them: 'Product endpoints support UPC lookups',
      },
      {
        dimension: 'Content licensing',
        us: 'Data API: your UI and content are your own',
        them: 'Recipe content licensing terms apply to displayed recipes',
      },
      {
        dimension: 'Pricing',
        us: `${FREE_TIER_LABEL}, then ${ENTRY_PLAN_LABEL} - flat monthly, no per-request metering`,
        them: 'Free is 50 points a day, then calls stop; Cook $29 a month for 1,500 points a day, Culinarian $79 for 4,500, Chef $149 for 10,000',
      },
    ],
    whenTheyFit: [
      'You need ready-made recipe content, instructions, images, and search by cuisine or diet.',
      'Meal-plan content generation (not just data) is the feature you are shipping.',
      'Wine pairings, product matching, and food trivia-style content fit your product.',
    ],
    whenWeFit: [
      'You own the content experience and need dependable food data underneath.',
      'Predictable flat pricing beats per-endpoint points math for your usage.',
      'Barcode scanning with fallback coverage is a core flow.',
      'Verified macro data feeds calculations, not just display.',
    ],
    migration: [
      'If you used Spoonacular for ingredient/product data, map to food search and barcode endpoints with X-API-Key auth and per-100g macros. If you used recipe content, that content layer stays yours to build or source, Calorie API supplies the ingredient-level data your aggregation needs.',
    ],
    faqs: [
      {
        q: 'Does Calorie API provide recipes?',
        a: 'No, it is deliberately a food-data API. Ingredient resolution and macro aggregation for your own recipes is the supported pattern, shown in the meal-planning solution and Python guide.',
      },
      {
        q: 'How does flat pricing compare to points?',
        a: 'Flat plans make cost a function of request volume only, which is easier to forecast. Points systems can be economical for low-volume mixed usage, model your call mix against both.',
      },
      {
        q: 'Which has better product/barcode coverage?',
        a: 'Coverage depends on your users’ regions and products. Calorie API’s Open Food Facts fallback gives broad international long-tail coverage; test both with barcodes from your actual user base.',
      },
    ],
    related: [
      { label: 'Food database API overview', href: '/food-database-api' },
      { label: 'Barcode nutrition API overview', href: '/barcode-nutrition-api' },
      { label: 'All nutrition API comparisons', href: '/compare' },
      { label: 'Solutions for meal planning apps', href: '/solutions/meal-planning-apps' },
    ],
    summary: 'Nutrition data infrastructure with flat pricing vs Spoonacular’s recipe content platform.',
    asOf: '27 November 2026',
    dateModified: '2026-11-27',
  },
  {
    slug: 'fatsecret-alternative',
    competitor: 'FatSecret',
    h1: 'FatSecret Alternative',
    metaTitle: 'FatSecret Alternative: API Key, Not OAuth',
    description:
      `Calorie API vs FatSecret: one API-key header instead of OAuth, with verified per-100g macros. ${PRICING_SENTENCE}`,
    keywords: [
      'FatSecret alternative',
      'FatSecret Platform API alternative',
      'FatSecret vs Calorie API',
      'nutrition API comparison',
    ],
    intro: [
      `A FatSecret alternative that uses an API key, not OAuth request signing, is ${SITE_NAME}: verified macros per 100 g, barcode lookup, and ${FREE_TIER_LABEL}. Notes were reviewed on 27 November 2026. FatSecret is a long-established catalog that authenticates with OAuth.`,
      'Both cover the core food-data job. The differences that usually decide it are auth model, how much you trust user-generated entries, and whether you want image recognition and regional catalogs or a simpler, predictable data layer.',
    ],
    matrix: [
      {
        dimension: 'Authentication',
        us: 'Single X-API-Key header',
        them: 'OAuth 2.0 access tokens or OAuth 1.0 request signing',
      },
      {
        dimension: 'Primary focus',
        us: `REST food search, barcode lookup, and verified per-100g macros (${FOOD_DATABASE_SIZE_LABEL})`,
        them: 'Large branded + user-generated food database, image recognition, and regional catalogs',
      },
      {
        dimension: 'Data quality control',
        us: 'verified_only filter guarantees curated foods with complete macros',
        them: 'Mix of branded and community-contributed entries; quality varies by source',
      },
      {
        dimension: 'Barcode lookup',
        us: 'UPC/EAN with automatic Open Food Facts fallback and one normalized response shape',
        them: 'Barcode supported; coverage varies by region and plan',
      },
      {
        dimension: 'Pricing & licensing',
        us: 'Flat self-serve plans; commercial use is a plan feature plus a request header',
        them: 'Basic and Premier Free require attribution; paid Premier is white-label',
      },
      {
        dimension: 'Pricing',
        us: `${FREE_TIER_LABEL}, then ${ENTRY_PLAN_LABEL} - flat monthly, no per-request metering`,
        them: 'Basic is free with self sign-up at 5,000 calls a day, US data only; Premier is quoted by the markets you need, not by call volume',
      },
    ],
    whenTheyFit: [
      'Image-based food recognition (photo to nutrition) is a feature you are shipping.',
      'You need their established regional food databases for specific markets.',
      'You are already invested in their OAuth flow and the migration cost outweighs the benefits.',
    ],
    whenWeFit: [
      'You want simple API-key auth instead of OAuth request signing.',
      'Verified, per-100g normalized macros matter for your calorie math.',
      'You want flat, predictable pricing with no free-tier attribution requirements.',
      'Barcode coverage that extends past a single catalog via Open Food Facts fallback is a core flow.',
    ],
    migration: [
      'The biggest change is auth: swap OAuth request signing for a single X-API-Key header, which removes the signature step from every call. Point search at GET /api/v1/search/foods and map food fields to the per-100g macro baseline (calories, protein, carbs, fat). Barcode flows move to GET /api/v1/search/barcode/{upc}.',
      'Food IDs differ between providers, so re-resolve stored foods by name or barcode once and cache our stable IDs going forward.',
    ],
    faqs: [
      {
        q: 'Is authentication simpler than the FatSecret Platform API?',
        a: 'Yes. Calorie API uses a single X-API-Key header, so there is no OAuth request signing per call. If you already have OAuth signing working and rely on it elsewhere, that advantage is smaller.',
      },
      {
        q: 'Does Calorie API offer image recognition like FatSecret?',
        a: `Yes. Calorie API has a photo-to-calorie API at POST /vision/calories. It is $0.01 a photo on paid monthly plans, from Basic at $${ENTRY_PLAN_PRICE_USD} a month. Enterprise includes 5,000 photos a month, then $0.01 each, and is priced by monthly users from $150 a month.`,
      },
      {
        q: 'Do I have to display attribution?',
        a: 'Free tiers on some providers require visible attribution. Calorie API paid plans are built for commercial products without competitor-style attribution requirements, verify current terms on both before launch.',
      },
    ],
    related: [
      { label: 'Food database API overview', href: '/food-database-api' },
      { label: 'Barcode nutrition API overview', href: '/barcode-nutrition-api' },
      { label: 'All nutrition API comparisons', href: '/compare' },
      { label: 'Nutritionix alternative', href: '/compare/nutritionix-alternative' },
    ],
    summary: 'Simple API-key REST access and verified macros vs FatSecret’s OAuth platform and image recognition.',
    asOf: '27 November 2026',
    dateModified: '2026-11-27',
  },
  {
    slug: 'open-food-facts-alternative',
    competitor: 'Open Food Facts',
    h1: 'Open Food Facts Alternative',
    metaTitle: 'Open Food Facts Alternative: Verified Macros',
    description:
      `Calorie API vs Open Food Facts: verified, normalized macros with OFF built in as barcode fallback. ${PRICING_SENTENCE}`,
    keywords: [
      'Open Food Facts alternative',
      'Open Food Facts API alternative',
      'Open Food Facts vs Calorie API',
      'food database API comparison',
    ],
    intro: [
      `An Open Food Facts alternative for verified macros and ranked search is ${SITE_NAME}. Barcode lookup still falls back to Open Food Facts, and the free tier is ${FREE_TIER_LABEL}. Notes were reviewed on 27 November 2026.`,
      'This page is about the cases where a raw open dataset is not enough: when you need verified curation, guaranteed per-100g macros, ranked search and autocomplete, and a support channel behind a production dependency.',
    ],
    matrix: [
      {
        dimension: 'Cost & licensing',
        us: 'Free developer tier; paid plans with standard commercial terms',
        them: 'Free and open, but the open data license carries attribution / share-alike obligations',
      },
      {
        dimension: 'Data model',
        us: 'Verified curation with per-100g normalization on every food',
        them: 'Crowdsourced; completeness and accuracy vary by product and contributor',
      },
      {
        dimension: 'Coverage',
        us: `Curated generic + branded foods (${FOOD_DATABASE_SIZE_LABEL}) with Open Food Facts fallback on barcodes`,
        them: 'Very strong international packaged-goods / barcode coverage; thinner on generic and raw foods',
      },
      {
        dimension: 'App-oriented endpoints',
        us: 'Ranked multi-word search, autocomplete suggest, barcode-to-macros in one call',
        them: 'Product lookup and search; no typeahead-optimized ranking layer',
      },
      {
        dimension: 'Support & reliability',
        us: 'Support, dashboards, and enterprise terms available',
        them: 'Community project, no SLA or dedicated support channel',
      },
      {
        dimension: 'Pricing',
        us: `${FREE_TIER_LABEL}, then ${ENTRY_PLAN_LABEL} - flat monthly, no per-request metering`,
        them: 'Free and open data with no paid plan or SLA; reads are limited to 15 product lookups and 10 searches a minute per IP',
      },
    ],
    whenTheyFit: [
      'Zero-budget projects comfortable handling crowdsourced data quality and the open-data license terms.',
      'You want the raw dataset or bulk exports to process yourself.',
      'You are contributing back to the open database and want to build directly on it.',
    ],
    whenWeFit: [
      'You want verified, normalized per-100g macros rather than cleaning crowdsourced fields yourself.',
      'Ranked search and autocomplete UX matter for your logging flow.',
      'You want support and terms behind a production dependency.',
      'You want Open Food Facts barcode coverage in the same product fields, with source set to openfoodfacts so you can show their notice.',
    ],
    migration: [
      'Because Calorie API already falls back to Open Food Facts for barcodes, migrating barcode flows is often a straight endpoint swap that adds curation on top of the coverage you already had. Point lookups at GET /api/v1/search/barcode/{upc} with an X-API-Key header, and map product fields to the per-100g macro baseline.',
      'For search, replace direct product queries with GET /api/v1/search/foods to get ranked multi-word results and verified filtering that the open dataset does not provide on its own.',
    ],
    faqs: [
      {
        q: 'Does Calorie API use Open Food Facts data?',
        a: 'Yes. When a scanned product is not in the catalog, barcode lookup falls back to Open Food Facts and returns the same product and nutrition fields, with source set to openfoodfacts. A catalog hit has source set to catalog.',
      },
      {
        q: 'Why pay when Open Food Facts is free?',
        a: 'You are paying for the productized layer: verified curation, per-100g normalization, ranked search, autocomplete, and support. Fallback barcode results are marked source openfoodfacts so you can show the Open Food Facts notice. If you do not need that layer, Open Food Facts is the right call.',
      },
      {
        q: 'Can I use both together?',
        a: 'Yes. A common pattern queries Open Food Facts directly for open-data needs while using Calorie API for the user-facing logging path where ranked search, verified macros, and support matter.',
      },
    ],
    related: [
      { label: 'Barcode nutrition API overview', href: '/barcode-nutrition-api' },
      { label: 'Food database API overview', href: '/food-database-api' },
      { label: 'All nutrition API comparisons', href: '/compare' },
      { label: 'Spoonacular alternative', href: '/compare/spoonacular-alternative' },
    ],
    summary: 'Verified, normalized production layer (with OFF built in as fallback) vs the raw open crowdsourced dataset.',
    asOf: '27 November 2026',
    dateModified: '2026-11-27',
  },
]

export function getComparisonPage(slug: string): ComparisonPage | undefined {
  return COMPARISON_PAGES.find((p) => p.slug === slug)
}

export function comparisonPath(slug: string): string {
  return `/compare/${slug}`
}

export const COMPARE_HUB_ROWS = [
  {
    provider: SITE_NAME,
    focus: 'REST food search, barcode lookup with fallback, verified per-100g macros',
    bestFor: 'Meal tracking, barcode scanning, and apps that compute from macro data',
    href: '/docs',
  },
  {
    provider: 'Nutritionix',
    focus: 'Natural-language food parsing and restaurant chain data',
    bestFor: 'Free-text meal logging and restaurant-heavy products',
    href: '/compare/nutritionix-alternative',
  },
  {
    provider: 'Edamam',
    focus: 'Recipe nutrition analysis and diet labeling',
    bestFor: 'Turnkey recipe ingestion and recipe-level diet classification',
    href: '/compare/edamam-alternative',
  },
  {
    provider: 'USDA FoodData Central',
    focus: 'Free authoritative US reference data',
    bestFor: 'Research, internal tools, and zero-budget US-generic use cases',
    href: '/compare/usda-fooddata-central-alternative',
  },
  {
    provider: 'Spoonacular',
    focus: 'Recipe content, meal-plan content, and product data (points pricing)',
    bestFor: 'Products that need ready-made recipe content',
    href: '/compare/spoonacular-alternative',
  },
  {
    provider: 'FatSecret',
    focus: 'Branded + user-generated food database with OAuth access and image recognition',
    bestFor: 'Teams needing photo recognition or established regional catalogs',
    href: '/compare/fatsecret-alternative',
  },
  {
    provider: 'Open Food Facts',
    focus: 'Free, open, crowdsourced product database (open data license)',
    bestFor: 'Zero-budget projects and open-data / barcode use cases',
    href: '/compare/open-food-facts-alternative',
  },
] as const
