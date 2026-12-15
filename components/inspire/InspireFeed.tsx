/**
 * components/inspire/InspireFeed.tsx
 *
 * The Inspire tab UI — an Instagram-reels-style vertical feed.
 *
 *   ┌──────────────────────────────┐
 *   │ [For you][Founders][IBM]...  │  ← "stories" filter chips + daily streak
 *   ├──────────────────────────────┤
 *   │                              │
 *   │   full-height snap cards     │  ← scroll-snap-y; one card per screen
 *   │   (InspireCard)              │
 *   │                              │
 *   └──────────────────────────────┘
 *
 * Content: founder quotes, IBM history / achievements / acquisitions, with a live news
 * card after every third card (from /api/news). The Wallpapers filter swaps the cards
 * for downloadable wallpaper previews (WallpaperCard). Likes / saves / streak live in
 * useInspireState.
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronDown, Flame } from 'lucide-react';
import { INSPIRE_CARDS, INSPIRE_FILTERS, type InspireFilter } from '@/lib/inspire-content';
import { useInspireState } from '@/hooks/use-inspire-state';
import type { NewsItem } from '@/app/api/news/route';
import { InspireCard, type FeedItem } from './InspireCard';
import { WallpaperCard } from './WallpaperCard';

/** Put one news card after every N static cards so the "For you" feed stays varied */
const NEWS_EVERY = 3;

function buildFeed(filter: InspireFilter, news: NewsItem[], saved: string[]): FeedItem[] {
  const cards: FeedItem[] = INSPIRE_CARDS.map((data) => ({ type: 'card', data }));
  const newsItems: FeedItem[] = news.map((data) => ({ type: 'news', data }));

  switch (filter) {
    case 'founders':
      return cards.filter((c) => c.type === 'card' && c.data.kind === 'quote');
    case 'ibm':
      return cards.filter((c) => c.type === 'card' && c.data.kind === 'ibm');
    case 'wins':
      return cards.filter((c) => c.type === 'card' && c.data.kind === 'achievement');
    case 'deals':
      return cards.filter((c) => c.type === 'card' && c.data.kind === 'deal');
    case 'wallpapers':
      return cards;
    case 'news':
      return newsItems;
    case 'saved':
      return [...cards, ...newsItems].filter((i) => saved.includes(i.data.id));
    default: {
      const mixed: FeedItem[] = [];
      let n = 0;
      cards.forEach((card, i) => {
        mixed.push(card);
        if ((i + 1) % NEWS_EVERY === 0 && n < newsItems.length) mixed.push(newsItems[n++]);
      });
      return mixed;
    }
  }
}

const EMPTY_COPY: Partial<Record<InspireFilter, string>> = {
  news: 'No headlines right now. Check back in a few minutes.',
  saved: 'Nothing saved yet. Tap the bookmark on any card to keep it here.',
};

export function InspireFeed() {
  const [filter, setFilter] = useState<InspireFilter>('all');
  const [news, setNews] = useState<NewsItem[]>([]);
  const { liked, saved, streak, toggleLike, toggleSave, like } = useInspireState();

  // Fetch the live headlines once; the feed works without them
  useEffect(() => {
    let cancelled = false;
    fetch('/api/news')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d: { items: NewsItem[] }) => { if (!cancelled) setNews(d.items); })
      .catch(() => { /* silent — static cards still work */ });
    return () => { cancelled = true; };
  }, []);

  const feed = useMemo(() => buildFeed(filter, news, saved), [filter, news, saved]);

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col bg-nf-bg">
      {/* Filter chips + streak */}
      <div className="z-30 flex items-center gap-3 border-b border-white/10 bg-nf-bg/95 px-[4%] py-2.5 backdrop-blur">
        <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto" role="tablist" aria-label="Inspire filters">
          {INSPIRE_FILTERS.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                filter === f.id ? 'bg-white text-black' : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {f.id === 'saved' && <Bookmark className="h-3.5 w-3.5" />}
              {f.label}
            </button>
          ))}
        </div>
        {streak > 0 && (
          <span
            className="flex shrink-0 items-center gap-1 rounded-full bg-warn/15 px-3 py-1.5 text-sm font-bold text-warn"
            title="Days in a row you opened Inspire"
          >
            <Flame className="h-4 w-4" />
            {streak}
          </span>
        )}
      </div>

      {/* Snap-scrolling feed. Keyed by filter so switching tabs resets scroll to the top. */}
      {feed.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-6 text-center text-white/60">
          {EMPTY_COPY[filter] ?? 'Nothing here yet.'}
        </div>
      ) : (
        <div className="relative flex-1 overflow-hidden">
          <div
            key={filter}
            className="no-scrollbar flex h-full snap-y snap-mandatory flex-col overflow-y-auto overscroll-contain"
          >
            {feed.map((item) =>
              item.type === 'card' && filter === 'wallpapers' ? (
                <WallpaperCard key={`wall-${item.data.id}`} card={item.data} />
              ) : (
              <InspireCard
                key={`${item.type}-${item.data.id}`}
                item={item}
                liked={liked.includes(item.data.id)}
                saved={saved.includes(item.data.id)}
                onLike={() => like(item.data.id)}
                onToggleLike={() => toggleLike(item.data.id)}
                onToggleSave={() => toggleSave(item.data.id)}
              />
              ),
            )}
          </div>

          {/* Swipe hint */}
          <div aria-hidden className="inspire-hint pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-white/60">
            <ChevronDown className="h-6 w-6" />
          </div>
        </div>
      )}
    </div>
  );
}
