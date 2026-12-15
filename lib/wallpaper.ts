/**
 * lib/wallpaper.ts
 *
 * Builds downloadable wallpapers from Inspire cards. Everything is generated
 * in the browser as SVG (no image hosts needed) and can be rasterised to PNG.
 *
 *   buildWallpaperSvg(card, 'phone' | 'desktop')  → SVG markup string
 *   svgToDataUrl(svg)                            → data: URL for previews
 *   downloadWallpaperPng(card, format)           → saves a PNG file
 */

import { INSPIRE_THEME_COLORS, type InspireCardData } from '@/lib/inspire-content';

export type WallpaperFormat = 'phone' | 'desktop';

export const WALLPAPER_SIZES: Record<WallpaperFormat, { w: number; h: number }> = {
  phone: { w: 1080, h: 1920 },
  desktop: { w: 1920, h: 1080 },
};

const FONT = "-apple-system, 'Segoe UI', system-ui, sans-serif";

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Greedy word wrap by approximate character width (bold sans-serif ≈ 0.56 × font size) */
function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Pick the biggest font size whose wrapped text fits the available box */
function fitText(text: string, boxW: number, boxH: number, maxSize: number) {
  for (let size = maxSize; size >= 28; size -= 4) {
    const lines = wrap(text, Math.floor(boxW / (size * 0.56)));
    if (lines.length * size * 1.25 <= boxH) return { size, lines };
  }
  const size = 28;
  return { size, lines: wrap(text, Math.floor(boxW / (size * 0.56))) };
}

export function buildWallpaperSvg(card: InspireCardData, format: WallpaperFormat): string {
  const { w, h } = WALLPAPER_SIZES[format];
  const [tint, glow] = INSPIRE_THEME_COLORS[card.theme];
  const isQuote = card.kind === 'quote';
  const text = isQuote ? `\u201C${card.text}\u201D` : card.text;

  const padX = w * 0.1;
  const boxW = w - padX * 2;
  const boxH = h * (format === 'phone' ? 0.42 : 0.5);
  const { size, lines } = fitText(text, boxW, boxH, format === 'phone' ? 84 : 76);
  const lineH = size * 1.25;
  const textTop = (h - lines.length * lineH) / 2 - h * 0.02;

  const body = lines
    .map((l, i) => `<tspan x="${padX}" y="${textTop + (i + 1) * lineH}">${escapeXml(l)}</tspan>`)
    .join('');

  const metaY = textTop + lines.length * lineH + size * 1.1;
  const metaSize = Math.max(30, Math.round(size * 0.5));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tint}"/><stop offset="0.65" stop-color="#050811"/></linearGradient>
<radialGradient id="glow" cx="0.3" cy="0.25" r="0.6"><stop offset="0" stop-color="${glow}" stop-opacity="0.75"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${w}" height="${h}" fill="url(#bg)"/>
<rect width="${w}" height="${h}" fill="url(#glow)"/>
<text font-family="${FONT}" font-size="${size}" font-weight="800" fill="#ffffff">${body}</text>
<text x="${padX}" y="${metaY}" font-family="${FONT}" font-size="${metaSize}" font-weight="700" fill="#ffffff">${escapeXml(card.author)}</text>
<text x="${padX}" y="${metaY + metaSize * 1.4}" font-family="${FONT}" font-size="${Math.round(metaSize * 0.8)}" fill="#ffffff" fill-opacity="0.65">${escapeXml(card.role)}</text>
<text x="${padX}" y="${h - h * 0.05}" font-family="${FONT}" font-size="${Math.round(metaSize * 0.8)}" font-weight="800" fill="#e50914" letter-spacing="2">CERTQUIZ.AI</text>
</svg>`;
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Rasterise the wallpaper at full size and trigger a PNG download */
export async function downloadWallpaperPng(card: InspireCardData, format: WallpaperFormat): Promise<void> {
  const { w, h } = WALLPAPER_SIZES[format];
  const img = new Image();
  img.src = svgToDataUrl(buildWallpaperSvg(card, format));
  await img.decode();

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `certquiz-${card.id}-${format}.png`;
  a.click();
  URL.revokeObjectURL(url);
}
