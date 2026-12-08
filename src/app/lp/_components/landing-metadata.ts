import type { Metadata } from 'next'
import { landingPageUrl } from '@/lib/landing-host'
import { OG_IMAGE_ALT, OG_IMAGE_URL, SITE_URL, ogImageMimeType } from '@/lib/site'

export function landingMetadata({
  subdomain,
  title,
  description,
  siteName,
}: {
  subdomain: string
  title: string
  description: string
  siteName: string
}): Metadata {
  const url = landingPageUrl(subdomain, SITE_URL)
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName,
      images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: OG_IMAGE_ALT, type: ogImageMimeType(OG_IMAGE_URL) }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: OG_IMAGE_URL, alt: OG_IMAGE_ALT }],
    },
  }
}
