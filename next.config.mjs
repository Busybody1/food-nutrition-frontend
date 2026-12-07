
const mediaRemotePatterns = [];

const mediaBucket = process.env.NEXT_PUBLIC_MEDIA_BUCKET?.trim();
const mediaRegion = process.env.NEXT_PUBLIC_MEDIA_REGION?.trim();
if (mediaBucket) {

  mediaRemotePatterns.push({
    protocol: 'https',
    hostname: `${mediaBucket}.s3.amazonaws.com`,
  });
  if (mediaRegion && mediaRegion !== 'us-east-1') {
    mediaRemotePatterns.push({
      protocol: 'https',
      hostname: `${mediaBucket}.s3.${mediaRegion}.amazonaws.com`,
    });
  }
}

if (process.env.NEXT_PUBLIC_MEDIA_HOSTNAME) {
  mediaRemotePatterns.push({
    protocol: 'https',
    hostname: process.env.NEXT_PUBLIC_MEDIA_HOSTNAME.trim(),
  });
}

const agentDiscoveryLink = [
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</openapi.json>; rel="service-desc"; type="application/json"',
  '</docs>; rel="service-doc"; type="text/html"',
  '</llms.txt>; rel="describedby"; type="text/markdown"',
  '</sitemap.xml>; rel="sitemap"; type="application/xml"',
].join(', ');

const agentDiscoveryPaths = [
  '/',
  '/nutrition-api',
  '/food-database-api',
  '/nutrition-analysis-api',
  '/barcode-nutrition-api',
  '/meal-tracking-api',
];

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const nextConfig = {
  async headers() {

    return [
      { source: '/:path*', headers: securityHeaders },
      ...agentDiscoveryPaths.map((source) => ({
        source,
        headers: [{ key: 'Link', value: agentDiscoveryLink }],
      })),
    ];
  },
  async redirects() {
    return [
      { source: '/signup', destination: '/auth/register', permanent: true },
      { source: '/login', destination: '/auth/login', permanent: true },
      { source: '/register', destination: '/auth/register', permanent: true },

      { source: '/blog/free-food-apis-2025', destination: '/blog/free-food-apis', permanent: true },
      { source: '/blog/nutrition-api-for-developers', destination: '/nutrition-api', permanent: true },
      { source: '/blog/nutrition-database-api', destination: '/nutrition-api', permanent: true },

      // Legacy tutorial paths: the hub was replaced by /docs/guides. No page was ever
      // emitted at /tutorials, so these only exist to recover external links.
      { source: '/tutorials', destination: '/docs/guides', permanent: true },
      { source: '/tutorials/:slug', destination: '/docs/guides/:slug', permanent: true },
    ];
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],

    inlineCss: true,
    // Prerender exits on the first page error. Retry, and don't stampede the API.
    staticGenerationRetryCount: 3,
    staticGenerationMaxConcurrency: 4,
  },
  images: {

    formats: ['image/avif', 'image/webp'],
    qualities: [70, 75],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    localPatterns: [
      {
        pathname: '/images/**',
      },
      {
        pathname: '/logos/**',
      },
    ],
    remotePatterns: mediaRemotePatterns,
  },
};

export default nextConfig;
