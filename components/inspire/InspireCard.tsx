/**
 * components/inspire/InspireCard.tsx
 *
 * One full-screen "reel" card in the Inspire feed. Three kinds share this layout:
 *   quote → founder quote      ibm → IBM history fact      news → live tech/AI headline
 *
 * UI behaviour:
 *   - Gradient background that slowly drifts (theme picked per card)
 *   - Text reveals word-by-word (CSS animation, runs when the card mounts / scrolls in)
 *   - Double-click / double-tap anywhere likes the card and pops a big heart
 *   - Right-hand action rail: like, save, share (Instagram-style)
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, ExternalLink, Heart, MessageSquare, Share2, TrendingUp } from 'lucide-react';
import { INSPIRE_THEME_COLORS, type InspireCardData } from '@/lib/inspire-content';
import type { NewsItem } from '@/app/api/news/route';

export type FeedItem =
  | { type: 'card'; data: InspireCardData }
  | { type: 'news'; data: NewsItem };

const KIND_LABEL = {
  quote: 'Founder quote',
  ibm: 'IBM story',
  achievement: 'IBM achievement',
  deal: 'Acquisition',
  news: 'Tech news',
} as const;

interface Props {
  item: FeedItem;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onToggleLike: () => void;
  onToggleSave: () => void;
}

export function InspireCard({ item, liked, saved, onLike, onToggleLike, onToggleSave }: Props) {
  const [burst, setBurst] = useState(0);
  const [copied, setCopied] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const news = item.type === 'news' ? item.data : null;
  const card = item.type === 'card' ? item.data : null;

  const kind = news ? 'news' : card!.kind;
  const [tint, glow] = INSPIRE_THEME_COLORS[card ? card.theme : 'news'];
  const body = news ? news.title : card!.text;
  const isQuote = kind === 'quote';
  const words = body.split(' ');

  // Replay the word-by-word reveal each time the card scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio > 0.6), { threshold: [0, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleDoubleClick = () => {
    onLike();
    setBurst((b) => b + 1);
  };

  const handleShare = async () => {
    const shareText = news ? `${news.title} — ${news.url}` : `"${card!.text}" — ${card!.author}`;
    try {
      if (navigator.share) {
        await navigator.share({ text: shareText });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user dismissed the share sheet or clipboard is blocked — nothing to do */
    }
  };

  return (
    <section
      ref={ref}
      onDoubleClick={handleDoubleClick}
      className={`relative h-full w-full shrink-0 snap-start snap-always select-none overflow-hidden ${inView ? 'is-in' : ''}`}
      style={{ touchAction: 'manipulation', background: `linear-gradient(135deg, ${tint}, #050811 60%)` }}
    >
      {/* Slowly drifting colour glow */}
      <div
        aria-hidden
        className="inspire-drift absolute -inset-1/4 opacity-60"
        style={{ background: `radial-gradient(circle at 30% 30%, ${glow}, transparent 55%)` }}
      />

      {/* Card content */}
      <div className="relative z-10 flex h-full flex-col justify-center px-[8%] pr-20 sm:px-[12%] sm:pr-28">
        <span className="mb-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white/80 backdrop-blur">
          {news && <TrendingUp className="h-3 w-3" />}
          {KIND_LABEL[kind]}
        </span>

        <p className={`max-w-3xl font-black leading-tight text-white ${news ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl'}`}>
          {isQuote && <span aria-hidden>&ldquo;</span>}
          {words.map((w, i) => (
            <span key={i} className="inspire-word" style={{ animationDelay: `${i * 70}ms` }}>
              {w}&nbsp;
            </span>
          ))}
          {isQuote && <span aria-hidden>&rdquo;</span>}
        </p>

        <div className="inspire-meta mt-6" style={{ animationDelay: `${Math.min(words.length, 24) * 70 + 200}ms` }}>
          {news ? (
            <>
              <p className="text-sm font-semibold text-white/90">{news.domain}</p>
              <p className="mt-1 flex items-center gap-3 text-xs text-white/60">
                <span>{news.points} points</span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {news.comments}
                </span>
              </p>
              <a
                href={news.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-bold text-black transition-colors hover:bg-white/80"
              >
                Read story <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </>
          ) : (
            <>
              <p className="text-base font-bold text-white">{card!.author}</p>
              <p className="text-sm text-white/70">{card!.role}</p>
              <p className="mt-2 text-xs italic text-white/50">Source: {card!.source}</p>
            </>
          )}
        </div>
      </div>

      {/* Double-tap heart burst — keyed so each tap restarts the animation */}
      {burst > 0 && (
        <Heart
          key={burst}
          aria-hidden
          className="inspire-burst pointer-events-none absolute left-1/2 top-1/2 z-20 h-28 w-28 fill-white text-white"
        />
      )}

      {/* Action rail */}
      <div className="absolute bottom-[18%] right-3 z-20 flex flex-col items-center gap-5 sm:right-6">
        <RailButton label={liked ? 'Unlike' : 'Like'} onClick={onToggleLike}>
          <Heart className={`h-7 w-7 transition-transform ${liked ? 'scale-110 fill-brand text-brand' : 'text-white'}`} />
        </RailButton>
        <RailButton label={saved ? 'Remove from saved' : 'Save'} onClick={onToggleSave}>
          <Bookmark className={`h-7 w-7 ${saved ? 'fill-warn text-warn' : 'text-white'}`} />
        </RailButton>
        <RailButton label="Share" onClick={handleShare}>
          {copied ? <Check className="h-7 w-7 text-success" /> : <Share2 className="h-7 w-7 text-white" />}
        </RailButton>
      </div>
    </section>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onDoubleClick={(e) => e.stopPropagation()}
      className="flex h-12 w-12 items-center justify-center rounded-full bg-black/30 backdrop-blur transition-transform hover:bg-black/50 active:scale-90"
    >
      {children}
    </button>
  );
}
