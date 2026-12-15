import { describe, it, expect } from 'vitest';
import { INSPIRE_CARDS } from '@/lib/inspire-content';
import { buildWallpaperSvg, WALLPAPER_SIZES, type WallpaperFormat } from '@/lib/wallpaper';

describe('inspire content', () => {
  it('has unique ids and a source on every card', () => {
    const ids = INSPIRE_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of INSPIRE_CARDS) expect(c.source.trim().length).toBeGreaterThan(0);
  });
});

describe('buildWallpaperSvg', () => {
  const formats: WallpaperFormat[] = ['phone', 'desktop'];

  it.each(formats)('produces well-formed %s SVG for every card, with text inside the canvas', (format) => {
    const { w, h } = WALLPAPER_SIZES[format];
    for (const card of INSPIRE_CARDS) {
      const svg = buildWallpaperSvg(card, format);
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).toContain(`width="${w}" height="${h}"`);
      // No unescaped ampersands / angle brackets leaking from card text
      expect(svg).not.toMatch(/&(?!amp;|lt;|gt;|quot;)/);
      // Every text baseline stays within the canvas
      const ys = [...svg.matchAll(/ y="([\d.]+)"/g)].map((m) => Number(m[1]));
      expect(Math.max(...ys)).toBeLessThanOrEqual(h);
      expect(Math.min(...ys)).toBeGreaterThan(0);
    }
  });
});
