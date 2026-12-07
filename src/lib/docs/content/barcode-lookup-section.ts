import { API_CONFIG } from '@/lib/config/api'
import type { DocsSectionContent } from '@/lib/docs/types'
import {
  BARCODE_LOOKUP_EXAMPLE_JSON,
  BARCODE_LOOKUP_FIELDS,
} from '@/lib/docs/barcode-lookup'

const API_BASE = API_CONFIG.baseURL.replace(/\/$/, '')

export const BARCODE_LOOKUP_CONTENT: DocsSectionContent = {
  blocks: [
    {
      kind: 'p',
      text: 'A barcode lookup API resolves a UPC or EAN to nutrition. The local catalog is checked first, then Open Food Facts. A miss on both is HTTP 404. A hit returns product details, serving size, macros per 100 g, and source.',
    },
    {
      kind: 'code',
      title: 'GET /api/v1/search/barcode/{upc}',
      code: `curl "${API_BASE}/api/v1/search/barcode/3017620422003" \\\n  -H "X-API-Key: your_api_key_here"`,
    },
    {
      kind: 'params',
      title: 'Path parameters',
      rows: [{ name: 'upc', description: 'UPC/EAN barcode; any non-digit characters (dashes, spaces) are stripped' }],
    },
    { kind: 'json', title: 'Response example (Nutella)', code: BARCODE_LOOKUP_EXAMPLE_JSON },
    { kind: 'h2', text: 'Response fields', id: 'fields' },
    {
      kind: 'params',
      title: 'Response fields',
      rows: BARCODE_LOOKUP_FIELDS.map((f) => ({ name: f.field, description: f.description })),
    },
    {
      kind: 'p',
      text: 'Open Food Facts raw payloads include thousands of metadata fields. This endpoint returns the same product, serving, and nutrition fields for a catalog hit and a fallback. source is catalog or openfoodfacts. A fallback result is fetched for that request and is not written into the catalog. When source is openfoodfacts, show the Open Food Facts notice with the product.',
    },
    { kind: 'h2', text: 'Handling misses', id: 'misses' },
    {
      kind: 'p',
      text: 'If neither the local database nor Open Food Facts knows the barcode, the API returns HTTP 404 with a "Food not found for barcode" message. A good pattern is to fall back to food search in your UI so the user can log the item manually.',
    },
  ],
  faqs: [
    {
      q: 'Which barcode formats are supported?',
      a: 'UPC and EAN barcodes. Pass the barcode in the URL path; any non-digit characters (dashes, spaces) are stripped automatically.',
    },
    {
      q: 'Is the Open Food Facts fallback automatic?',
      a: 'Yes. The lookup checks the local catalog first, then Open Food Facts. Product and nutrition fields match either way. source is catalog for a database hit and openfoodfacts for a fallback.',
    },
    {
      q: 'Why are some nutrition fields null?',
      a: 'Label data varies by product and region. Fields the source does not provide (for example fiber or per-serving values) are null rather than omitted, so your parsers stay simple.',
    },
  ],
}
