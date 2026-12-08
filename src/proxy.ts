import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCanonicalRedirectUrl, parseCanonicalSite } from '@/lib/canonical-redirect';
import { getLandingAction } from '@/lib/landing-host';
import { COUNTRY_COOKIE, UNKNOWN_COUNTRY, normalizeCountry } from '@/lib/ads/consent-rules';

function withCountryCookie(request: NextRequest, response: NextResponse): NextResponse {
  const header = normalizeCountry(request.headers.get('cf-ipcountry'));
  const country = header ?? (process.env.NODE_ENV === 'production' ? UNKNOWN_COUNTRY : null);
  if (country && request.cookies.get(COUNTRY_COOKIE)?.value !== country) {
    response.cookies.set(COUNTRY_COOKIE, country, {
      path: '/',
      maxAge: 60 * 60 * 24,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
  }
  return response;
}

export function proxy(request: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const landing = getLandingAction({
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    protocol: request.nextUrl.protocol,
    host: request.headers.get('host'),
    forwardedProto: request.headers.get('x-forwarded-proto'),
    canonicalHost: parseCanonicalSite(siteUrl)?.host ?? null,
  });

  if (landing?.type === 'redirect') {
    return NextResponse.redirect(landing.url, 301);
  }
  if (landing?.type === 'rewrite') {
    const target = request.nextUrl.clone();
    target.pathname = landing.pathname;
    return withCountryCookie(request, NextResponse.rewrite(target));
  }

  const redirectUrl = getCanonicalRedirectUrl({
    pathname: request.nextUrl.pathname,
    search: request.nextUrl.search,
    protocol: request.nextUrl.protocol,
    host: request.headers.get('host'),
    forwardedProto: request.headers.get('x-forwarded-proto'),
    siteUrl,
  });

  if (redirectUrl) {
    return NextResponse.redirect(redirectUrl, 301);
  }

  return withCountryCookie(request, NextResponse.next());
}

export const config = {
  matcher: [

    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|openapi.json|llms.txt|llms-full.txt|blog/feed.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
