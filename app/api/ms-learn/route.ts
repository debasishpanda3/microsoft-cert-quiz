/**
 * app/api/ms-learn/route.ts
 *
 * Route Handler — bridges the browser and the server-only ms-learn-client.
 * Keeps the MS Learn Catalog API call server-side so no credentials are ever
 * exposed to the browser (none are required today, but the pattern is correct).
 *
 * GET /api/ms-learn          → all 4 certs
 * GET /api/ms-learn?cert=az-900 → one cert only
 *
 * The upstream fetch is already cached 24 h by Next.js (revalidate in the client).
 * We also set Cache-Control so the CDN / edge can cache the response for 24 h.
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchLearnModules } from '@/lib/ms-learn-client';

export async function GET(req: NextRequest) {
  const cert = req.nextUrl.searchParams.get('cert') ?? undefined;

  try {
    const modules = await fetchLearnModules(cert);

    return NextResponse.json(modules, {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
      },
    });
  } catch {
    // fetchLearnModules already handles errors internally, but belt-and-suspenders.
    return NextResponse.json([], {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
      },
    });
  }
}
