import type { ExtractedPalette } from '../types/mockup';

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return toHex(r * 255, g * 255, b * 255);
}

export async function extractPaletteFromImage(src: string): Promise<ExtractedPalette> {
  const fallback: ExtractedPalette = {
    dominant: '#1e293b',
    vibrant: '#6366f1',
    muted: '#475569',
    dark: '#0f172a',
    light: '#e2e8f0',
    swatches: ['#0f172a', '#1e293b', '#4f46e5', '#38bdf8', '#e2e8f0'],
  };

  if (!src) return fallback;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(fallback);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map<string, { r: number; g: number; b: number; count: number; sat: number; lum: number }>();

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Quantize into 24-step buckets
          const kr = Math.round(r / 24) * 24;
          const kg = Math.round(g / 24) * 24;
          const kb = Math.round(b / 24) * 24;
          const key = `${kr},${kg},${kb}`;
          const [, s, l] = rgbToHsl(r, g, b);
          const existing = buckets.get(key);
          if (existing) {
            existing.r += r;
            existing.g += g;
            existing.b += b;
            existing.count += 1;
          } else {
            buckets.set(key, { r, g, b, count: 1, sat: s, lum: l });
          }
        }

        const sorted = Array.from(buckets.values())
          .map((b) => ({
            r: b.r / b.count,
            g: b.g / b.count,
            b: b.b / b.count,
            count: b.count,
            sat: b.sat,
            lum: b.lum,
          }))
          .sort((a, b) => b.count - a.count);

        if (sorted.length === 0) return resolve(fallback);

        const dom = sorted[0];
        const vibrantCand = [...sorted]
          .filter((c) => c.lum > 0.16 && c.lum < 0.82)
          .sort((a, b) => b.sat * Math.sqrt(b.count) - a.sat * Math.sqrt(a.count))[0] ?? dom;

        const [vh, vs] = rgbToHsl(vibrantCand.r, vibrantCand.g, vibrantCand.b);
        const [dh, ds] = rgbToHsl(dom.r, dom.g, dom.b);

        const dark = hslToHex(dh, Math.min(0.45, ds + 0.08), 0.11);
        const muted = hslToHex((dh + 0.04) % 1, Math.min(0.38, ds + 0.1), 0.28);
        const vibrant = hslToHex(vh, Math.max(0.48, Math.min(0.82, vs + 0.12)), 0.54);
        const complementary = hslToHex((vh + 0.12) % 1, Math.max(0.42, Math.min(0.75, vs)), 0.6);
        const light = hslToHex(vh, Math.min(0.28, ds + 0.06), 0.88);

        resolve({
          dominant: toHex(dom.r, dom.g, dom.b),
          vibrant,
          muted,
          dark,
          light,
          swatches: [dark, muted, vibrant, complementary, light],
        });
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = src;
  });
}
