/**
 * app/api/news/route.ts
 *
 * Route Handler — latest AI / tech headlines for the Inspire tab.
 * Source: Hacker News via the public Algolia API (no key required).
 *
 * GET /api/news → { items: NewsItem[] }
 *
 * The upstream fetch is cached 15 min by Next.js. On any error we return an empty
 * list (never invented headlines) and the Inspire feed simply shows no news cards.
 */

import { NextResponse } from 'next/server';

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  domain: string;
  points: number;
  comments: number;
  /** ISO timestamp */
  createdAt: string;
}

interface AlgoliaHit {
  objectID: string;
  title: string | null;
  url: string | null;
  points: number | null;
  num_comments: number | null;
  created_at: string;
}

const QUERIES = ['artificial intelligence', 'LLM', 'OpenAI', 'Anthropic', 'IBM'];
const WINDOW_SECONDS = 3 * 24 * 60 * 60;

async function searchHN(query: string, since: number): Promise<AlgoliaHit[]> {
  const params = new URLSearchParams({
    query,
    tags: 'story',
    numericFilters: `points>40,created_at_i>${since}`,
    hitsPerPage: '15',
  });
  const res = await fetch(`https://hn.algolia.com/api/v1/search?${params}`, {
    next: { revalidate: 900 },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { hits?: AlgoliaHit[] };
  return data.hits ?? [];
}

export async function GET() {
  const headers = { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=600' };

  try {
    // Round to the hour so the upstream URL (and therefore the fetch cache key) is stable
    const since = Math.floor(Date.now() / 1000 / 3600) * 3600 - WINDOW_SECONDS;
    const results = await Promise.all(QUERIES.map((q) => searchHN(q, since).catch(() => [])));

    const seen = new Set<string>();
    const items: NewsItem[] = [];
    for (const hit of results.flat()) {
      if (!hit.title || !hit.url || seen.has(hit.objectID)) continue;
      seen.add(hit.objectID);
      let domain = '';
      try {
        domain = new URL(hit.url).hostname.replace(/^www\./, '');
      } catch {
        continue;
      }
      items.push({
        id: hit.objectID,
        title: hit.title,
        url: hit.url,
        domain,
        points: hit.points ?? 0,
        comments: hit.num_comments ?? 0,
        createdAt: hit.created_at,
      });
    }

    items.sort((a, b) => b.points - a.points);
    return NextResponse.json({ items: items.slice(0, 20) }, { headers });
  } catch {
    return NextResponse.json({ items: [] }, { headers });
  }
}
