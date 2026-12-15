/**
 * components/inspire/WallpaperCard.tsx
 *
 * Full-height snap card in the "Wallpapers" tab: a live preview of a generated
 * wallpaper (phone or desktop shape) with download buttons for each format.
 * The artwork comes from lib/wallpaper.ts — nothing is fetched.
 */

'use client';

import { useMemo, useState } from 'react';
import { Download, Monitor, Smartphone } from 'lucide-react';
import type { InspireCardData } from '@/lib/inspire-content';
import {
  buildWallpaperSvg,
  downloadWallpaperPng,
  svgToDataUrl,
  WALLPAPER_SIZES,
  type WallpaperFormat,
} from '@/lib/wallpaper';

export function WallpaperCard({ card }: { card: InspireCardData }) {
  const [format, setFormat] = useState<WallpaperFormat>('phone');
  const [busy, setBusy] = useState(false);

  const preview = useMemo(() => svgToDataUrl(buildWallpaperSvg(card, format)), [card, format]);
  const { w, h } = WALLPAPER_SIZES[format];

  const handleDownload = async () => {
    setBusy(true);
    try {
      await downloadWallpaperPng(card, format);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex h-full w-full shrink-0 snap-start snap-always flex-col items-center justify-center gap-4 bg-nf-black px-4 py-4">
      {/* Preview — sized to fit the viewport while keeping the wallpaper's aspect ratio */}
      <div
        role="img"
        aria-label={`${format} wallpaper: ${card.author}`}
        className="overflow-hidden rounded-2xl border border-white/10 bg-cover shadow-2xl"
        style={{
          backgroundImage: `url("${preview}")`,
          aspectRatio: `${w} / ${h}`,
          height: format === 'phone' ? 'min(100%, 60vh)' : undefined,
          width: format === 'desktop' ? 'min(100%, 640px)' : undefined,
          maxHeight: '100%',
        }}
      />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex rounded-full bg-white/10 p-1" role="group" aria-label="Wallpaper shape">
          <FormatButton active={format === 'phone'} onClick={() => setFormat('phone')} label="Phone">
            <Smartphone className="h-4 w-4" />
          </FormatButton>
          <FormatButton active={format === 'desktop'} onClick={() => setFormat('desktop')} label="Desktop">
            <Monitor className="h-4 w-4" />
          </FormatButton>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          disabled={busy}
          className="flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {busy ? 'Saving…' : `Download ${w}×${h}`}
        </button>
      </div>
    </section>
  );
}

function FormatButton({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
        active ? 'bg-white text-black' : 'text-white/70 hover:text-white'
      }`}
    >
      {children}
      {label}
    </button>
  );
}
