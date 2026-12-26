import {
  getFinishById,
  getGradientById,
  getWallpaperById,
} from '../data/presets';
import type {
  DeviceFrameType,
  ExportSettings,
  MockupState,
} from '../types/mockup';
import { computeMotionDelta } from './motionMath';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function roundRectTopPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function roundRectBottomPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h));
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.closePath();
}

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: 'cover' | 'contain' = 'cover'
) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const ir = iw / ih;
  const cr = w / h;

  if (fit === 'contain') {
    let dw = w;
    let dh = h;
    if (ir > cr) {
      dh = w / ir;
    } else {
      dw = h * ir;
    }
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    return;
  }

  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (ir > cr) {
    sw = ih * cr;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / cr;
    sy = (ih - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

let noiseTileCanvas: HTMLCanvasElement | null = null;
function getNoiseTile(): HTMLCanvasElement {
  if (noiseTileCanvas) return noiseTileCanvas;
  const size = 180;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const nctx = c.getContext('2d')!;
  const imgData = nctx.createImageData(size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  nctx.putImageData(imgData, 0, 0);
  noiseTileCanvas = c;
  return c;
}

function drawLinearGradientCssAngle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  angleDeg: number,
  stops: string[]
) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = w / 2;
  const cy = h / 2;
  const len = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
  const x0 = cx - Math.cos(rad) * (len / 2);
  const y0 = cy - Math.sin(rad) * (len / 2);
  const x1 = cx + Math.cos(rad) * (len / 2);
  const y1 = cy + Math.sin(rad) * (len / 2);
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  const validStops = stops.filter(Boolean);
  validStops.forEach((col, i) => {
    grad.addColorStop(validStops.length === 1 ? 0 : i / (validStops.length - 1), col);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawMeshGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stops: string[]
) {
  const base = stops[stops.length - 1] || '#0f172a';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const anchors: Array<[number, number, number]> = [
    [0.16, 0.22, 0.72],
    [0.84, 0.2, 0.68],
    [0.65, 0.85, 0.76],
    [0.24, 0.78, 0.64],
  ];
  const colorStops = stops.slice(0, Math.min(4, stops.length));
  colorStops.forEach((col, idx) => {
    const [ax, ay, ar] = anchors[idx % anchors.length];
    const rx = ax * w;
    const ry = ay * h;
    const radius = Math.max(w, h) * ar;
    const rg = ctx.createRadialGradient(rx, ry, 0, rx, ry, radius);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  });
}

async function drawBackground(
  ctx: CanvasRenderingContext2D,
  state: MockupState,
  w: number,
  h: number,
  forceTransparent: boolean,
  bgImg: HTMLImageElement | null
) {
  if (forceTransparent || state.backgroundType === 'transparent') {
    ctx.clearRect(0, 0, w, h);
    return;
  }

  ctx.save();
  if (state.backgroundBlur > 0 && (state.backgroundType === 'wallpaper' || state.backgroundType === 'custom')) {
    const blurScale = Math.max(w, h) / 1000;
    ctx.filter = `blur(${state.backgroundBlur * blurScale}px)`;
  }

  if (state.backgroundType === 'solid') {
    ctx.fillStyle = state.solidColor;
    ctx.fillRect(0, 0, w, h);
  } else if (state.backgroundType === 'wallpaper' || state.backgroundType === 'custom') {
    if (bgImg) {
      const bleed = state.backgroundBlur > 0 ? state.backgroundBlur * 2.5 : 0;
      drawCoverImage(ctx, bgImg, -bleed, -bleed, w + bleed * 2, h + bleed * 2, 'cover');
    } else {
      ctx.fillStyle = '#111216';
      ctx.fillRect(0, 0, w, h);
    }
  } else if (state.backgroundType === 'mesh') {
    const g = getGradientById(state.gradientId);
    drawMeshGradient(ctx, w, h, g.stops);
  } else {
    // gradient
    const g = getGradientById(state.gradientId);
    if (g.type === 'mesh') {
      drawMeshGradient(ctx, w, h, g.stops);
    } else {
      drawLinearGradientCssAngle(ctx, w, h, g.angle ?? state.customGradientAngle, g.stops);
    }
  }
  ctx.restore();

  // Dim / brightness tint
  if (state.backgroundDim > 0) {
    ctx.fillStyle = `rgba(0,0,0,${Math.min(0.65, state.backgroundDim)})`;
    ctx.fillRect(0, 0, w, h);
  } else if (state.backgroundDim < 0) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, -state.backgroundDim)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // Pattern overlay
  if (state.pattern !== 'none' && state.patternOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = state.patternOpacity;
    const step = Math.round(Math.min(w, h) * 0.032);
    if (state.pattern === 'dots') {
      ctx.fillStyle = '#ffffff';
      const dotR = Math.max(1.2, step * 0.055);
      for (let x = step / 2; x < w; x += step) {
        for (let y = step / 2; y < h; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (state.pattern === 'grid') {
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = Math.max(1, step * 0.025);
      ctx.beginPath();
      for (let x = 0; x <= w; x += step * 1.5) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y <= h; y += step * 1.5) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Spotlight radial highlight
  if (state.spotlight > 0) {
    const rad = Math.max(w, h) * 0.72;
    const sg = ctx.createRadialGradient(w * 0.5, h * 0.14, 0, w * 0.5, h * 0.14, rad);
    sg.addColorStop(0, `rgba(255,255,255,${state.spotlight * 0.48})`);
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);
  }

  // Vignette
  if (state.vignette > 0) {
    const innerR = Math.min(w, h) * 0.34;
    const outerR = Math.max(w, h) * 0.78;
    const vg = ctx.createRadialGradient(w / 2, h / 2, innerR, w / 2, h / 2, outerR);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, state.vignette * 0.9)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  // Film grain noise
  if (state.noise > 0) {
    ctx.save();
    ctx.globalAlpha = state.noise * 0.42;
    const pattern = ctx.createPattern(getNoiseTile(), 'repeat');
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }
}

interface DeviceRenderSpec {
  frame: DeviceFrameType;
  img: HTMLImageElement | null;
  width: number;
  height: number;
  state: MockupState;
  overrideUrl?: string;
}

function drawScreenGlare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  intensity: number
) {
  if (intensity <= 0) return;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x + w * 0.85, y + h * 0.85);
  grad.addColorStop(0, `rgba(255,255,255,${intensity * 0.42})`);
  grad.addColorStop(0.38, `rgba(255,255,255,${intensity * 0.1})`);
  grad.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function drawBrowserChrome(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  barH: number,
  topR: number,
  variant: 'safari-dark' | 'safari-light' | 'chrome-dark' | 'chrome-light' | 'arc-minimal',
  url: string,
  showControls: boolean
) {
  const isDark = variant.includes('dark') || variant === 'arc-minimal';
  const bg =
    variant === 'safari-dark'
      ? '#1d1e24'
      : variant === 'chrome-dark'
      ? '#202229'
      : variant === 'arc-minimal'
      ? '#17171b'
      : variant === 'safari-light'
      ? '#f3f3f5'
      : '#e8eaed';
  const border = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.09)';

  ctx.save();
  roundRectTopPath(ctx, x, y, w, barH, topR);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = border;
  ctx.fillRect(x, y + barH - 1, w, 1);

  if (showControls) {
    const dotY = y + barH / 2;
    const dotR = Math.max(4, barH * 0.155);
    const startX = x + barH * 0.56;
    const gap = dotR * 3.1;
    const colors = variant === 'arc-minimal'
      ? [isDark ? '#52525b' : '#a1a1aa', isDark ? '#52525b' : '#a1a1aa', isDark ? '#52525b' : '#a1a1aa']
      : ['#ff5f57', '#febc2e', '#28c840'];
    colors.forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(startX + i * gap, dotY, dotR, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
  }

  // URL pill
  if (url && w > 240 && variant !== 'arc-minimal') {
    const pillW = Math.min(w * 0.44, 340);
    const pillH = barH * 0.58;
    const pillX = x + (w - pillW) / 2;
    const pillY = y + (barH - pillH) / 2;
    roundRectPath(ctx, pillX, pillY, pillW, pillH, pillH * 0.36);
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.06)';
    ctx.fill();
    ctx.fillStyle = isDark ? 'rgba(244,244,245,0.72)' : 'rgba(15,23,42,0.68)';
    ctx.font = `500 ${Math.max(10, Math.round(barH * 0.3))}px "DM Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const trimmed = url.length > 34 ? url.slice(0, 32) + '…' : url;
    ctx.fillText(trimmed, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();
}

function getDeviceDimensions(
  frame: DeviceFrameType,
  img: HTMLImageElement | null,
  maxW: number,
  maxH: number,
  cornerRadius: number
): { w: number; h: number; padX: number; padTop: number; padBottom: number; innerR: number } {
  const isPhone = frame === 'iphone-16' || frame === 'pixel-9';
  const isTablet = frame === 'ipad-pro';
  const isLaptop = frame === 'macbook-pro';

  if (isPhone) {
    const aspect = 9 / 19.5;
    let h = maxH;
    let w = h * aspect;
    if (w > maxW) {
      w = maxW;
      h = w / aspect;
    }
    const bezel = Math.max(8, w * 0.036);
    return { w, h, padX: bezel, padTop: bezel, padBottom: bezel, innerR: w * 0.135 };
  }

  if (isTablet) {
    const aspect = 4 / 3;
    let w = maxW;
    let h = w / aspect;
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }
    const bezel = Math.max(14, Math.min(w, h) * 0.044);
    return { w, h, padX: bezel, padTop: bezel, padBottom: bezel, innerR: Math.max(12, bezel * 0.85) };
  }

  if (isLaptop) {
    const screenAspect = 16 / 10;
    const baseRatio = 0.068; // height of base relative to total width
    const lidBezelRatio = 0.022;
    let screenW = maxW * 0.86;
    let lidW = screenW * (1 + lidBezelRatio * 2);
    let lidH = screenW / screenAspect + screenW * lidBezelRatio * 2.4;
    let totalH = lidH + maxW * baseRatio;
    if (totalH > maxH) {
      const s = maxH / totalH;
      screenW *= s;
      lidW *= s;
      lidH *= s;
      totalH *= s;
    }
    return {
      w: lidW / 0.88,
      h: totalH,
      padX: (lidW - screenW) / 2,
      padTop: screenW * lidBezelRatio * 1.4,
      padBottom: screenW * lidBezelRatio,
      innerR: Math.max(6, screenW * 0.014),
    };
  }

  const iw = img?.naturalWidth || 1440;
  const ih = img?.naturalHeight || 900;
  const imgAspect = iw / ih;
  const isBrowser =
    frame === 'safari-dark' ||
    frame === 'safari-light' ||
    frame === 'chrome-dark' ||
    frame === 'chrome-light' ||
    frame === 'arc-minimal';
  const barH = isBrowser ? Math.max(28, Math.min(48, maxW * 0.042)) : 0;
  const matX = frame === 'polaroid' ? Math.max(18, maxW * 0.032) : 0;
  const matBottom = frame === 'polaroid' ? Math.max(52, maxW * 0.088) : matX;

  let contentW = maxW - matX * 2;
  let contentH = contentW / imgAspect;
  if (contentH + barH + matX + matBottom > maxH) {
    contentH = Math.max(80, maxH - barH - matX - matBottom);
    contentW = contentH * imgAspect;
  }

  return {
    w: contentW + matX * 2,
    h: contentH + barH + matX + matBottom,
    padX: matX,
    padTop: barH + matX,
    padBottom: matBottom,
    innerR: cornerRadius,
  };
}

function renderDeviceToCanvas(spec: DeviceRenderSpec, shadowMargin: number): {
  canvas: HTMLCanvasElement;
  bodyX: number;
  bodyY: number;
  bodyW: number;
  bodyH: number;
  bodyR: number;
} {
  const { frame, img, width, height, state } = spec;
  const finish = getFinishById(state.finish);
  const isGlassFrame = frame === 'glass';
  const isBrowserFrame =
    frame === 'safari-dark' ||
    frame === 'safari-light' ||
    frame === 'chrome-dark' ||
    frame === 'chrome-light' ||
    frame === 'arc-minimal';
  const baseRingPx =
    frame === 'none'
      ? 0
      : isGlassFrame
      ? Math.max(state.outerRingWidth, 10)
      : isBrowserFrame
      ? state.outerRingWidth
      : 0;
  const ringOpacity = isGlassFrame
    ? Math.max(state.outerRingOpacity, 0.2)
    : state.outerRingOpacity;
  const ringW =
    baseRingPx > 0 && ringOpacity > 0
      ? Math.max(0, baseRingPx * (Math.min(width, height) / 760))
      : 0;

  const totalW = Math.ceil(width + (shadowMargin + ringW) * 2);
  const totalH = Math.ceil(height + (shadowMargin + ringW) * 2);
  const c = document.createElement('canvas');
  c.width = totalW;
  c.height = totalH;
  const ctx = c.getContext('2d')!;

  const ox = shadowMargin + ringW;
  const oy = shadowMargin + ringW;
  const scaledR = state.cornerRadius * (Math.min(width, height) / 680);

  if (frame === 'macbook-pro') {
    const lidW = width * 0.88;
    const lidX = ox + (width - lidW) / 2;
    const baseH = height * 0.088;
    const lidH = height - baseH * 0.9;
    const bezel = Math.max(8, lidW * 0.022);
    const lidR = Math.max(12, lidW * 0.028);

    // Lid outer shell
    roundRectTopPath(ctx, lidX, oy, lidW, lidH, lidR);
    ctx.fillStyle = finish.frameHex;
    ctx.fill();
    ctx.strokeStyle = finish.borderHex;
    ctx.lineWidth = Math.max(1.5, lidW * 0.004);
    ctx.stroke();

    // Inner black glass
    roundRectTopPath(ctx, lidX + 4, oy + 4, lidW - 8, lidH - 8, lidR - 3);
    ctx.fillStyle = '#09090b';
    ctx.fill();

    // Screen area
    const sx = lidX + bezel;
    const sy = oy + bezel * 1.15;
    const sw = lidW - bezel * 2;
    const sh = lidH - bezel * 2.1;
    const sr = Math.max(4, lidW * 0.01);
    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, sr);
    ctx.clip();
    ctx.fillStyle = '#111216';
    ctx.fillRect(sx, sy, sw, sh);
    if (img) drawCoverImage(ctx, img, sx, sy, sw, sh, state.imageFit);
    ctx.restore();
    drawScreenGlare(ctx, sx, sy, sw, sh, sr, state.glare);

    // Camera notch
    const notchW = lidW * 0.14;
    const notchH = Math.max(8, bezel * 0.95);
    const notchX = lidX + (lidW - notchW) / 2;
    roundRectBottomPath(ctx, notchX, sy - 1, notchW, notchH, notchH * 0.42);
    ctx.fillStyle = '#09090b';
    ctx.fill();

    // Base chassis
    const baseY = oy + lidH - baseH * 0.18;
    const baseGrad = ctx.createLinearGradient(ox, baseY, ox, baseY + baseH);
    baseGrad.addColorStop(0, finish.borderHex);
    baseGrad.addColorStop(0.42, finish.frameHex);
    baseGrad.addColorStop(1, finish.innerHex);
    roundRectBottomPath(ctx, ox, baseY, width, baseH, baseH * 0.55);
    ctx.fillStyle = baseGrad;
    ctx.fill();

    // Thumb indentation
    const indW = width * 0.16;
    const indH = baseH * 0.34;
    roundRectBottomPath(ctx, ox + (width - indW) / 2, baseY, indW, indH, indH * 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fill();

    return { canvas: c, bodyX: ox, bodyY: oy, bodyW: width, bodyH: height, bodyR: lidR };
  }

  if (frame === 'iphone-16' || frame === 'pixel-9') {
    const outerR = width * 0.155;
    const bezel = Math.max(8, width * 0.036);
    const innerR = outerR - bezel * 0.78;

    // Metallic titanium outer shell
    const rimGrad = ctx.createLinearGradient(ox, oy, ox + width, oy + height);
    rimGrad.addColorStop(0, finish.borderHex);
    rimGrad.addColorStop(0.5, finish.frameHex);
    rimGrad.addColorStop(1, finish.borderHex);
    roundRectPath(ctx, ox, oy, width, height, outerR);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Side buttons
    ctx.fillStyle = finish.borderHex;
    ctx.fillRect(ox - 2.5, oy + height * 0.24, 3, height * 0.075);
    ctx.fillRect(ox - 2.5, oy + height * 0.34, 3, height * 0.075);
    ctx.fillRect(ox + width - 0.5, oy + height * 0.29, 3, height * 0.11);

    // Inner black glass
    const ix = ox + Math.max(3, bezel * 0.3);
    const iy = oy + Math.max(3, bezel * 0.3);
    const iw = width - Math.max(6, bezel * 0.6);
    const ih = height - Math.max(6, bezel * 0.6);
    roundRectPath(ctx, ix, iy, iw, ih, outerR - 3);
    ctx.fillStyle = '#09090b';
    ctx.fill();

    // Screen
    const sx = ox + bezel;
    const sy = oy + bezel;
    const sw = width - bezel * 2;
    const sh = height - bezel * 2;
    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, innerR);
    ctx.clip();
    ctx.fillStyle = '#0a0a0c';
    ctx.fillRect(sx, sy, sw, sh);
    if (img) drawCoverImage(ctx, img, sx, sy, sw, sh, state.imageFit);
    ctx.restore();
    drawScreenGlare(ctx, sx, sy, sw, sh, innerR, state.glare);

    if (frame === 'iphone-16') {
      // Dynamic Island
      const diW = sw * 0.28;
      const diH = Math.max(12, sw * 0.082);
      roundRectPath(ctx, sx + (sw - diW) / 2, sy + bezel * 0.9, diW, diH, diH / 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    } else {
      // Pixel punch hole camera
      ctx.beginPath();
      ctx.arc(sx + sw / 2, sy + bezel * 1.4, Math.max(4, sw * 0.022), 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();
    }

    return { canvas: c, bodyX: ox, bodyY: oy, bodyW: width, bodyH: height, bodyR: outerR };
  }

  if (frame === 'ipad-pro') {
    const outerR = Math.min(width, height) * 0.058;
    const bezel = Math.max(14, Math.min(width, height) * 0.045);
    const innerR = Math.max(8, outerR - bezel * 0.55);

    roundRectPath(ctx, ox, oy, width, height, outerR);
    ctx.fillStyle = finish.frameHex;
    ctx.fill();
    ctx.strokeStyle = finish.borderHex;
    ctx.lineWidth = Math.max(2, bezel * 0.14);
    ctx.stroke();

    const sx = ox + bezel;
    const sy = oy + bezel;
    const sw = width - bezel * 2;
    const sh = height - bezel * 2;
    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, innerR);
    ctx.clip();
    ctx.fillStyle = '#0a0a0c';
    ctx.fillRect(sx, sy, sw, sh);
    if (img) drawCoverImage(ctx, img, sx, sy, sw, sh, state.imageFit);
    ctx.restore();
    drawScreenGlare(ctx, sx, sy, sw, sh, innerR, state.glare);

    // Subtle front camera dot
    ctx.beginPath();
    ctx.arc(ox + width / 2, oy + bezel / 2, Math.max(2.5, bezel * 0.13), 0, Math.PI * 2);
    ctx.fillStyle = '#1f2937';
    ctx.fill();

    return { canvas: c, bodyX: ox, bodyY: oy, bodyW: width, bodyH: height, bodyR: outerR };
  }

  if (frame === 'polaroid') {
    const matX = Math.max(18, width * 0.032);
    const matBottom = Math.max(52, width * 0.088);
    const outerR = Math.max(8, scaledR * 0.65);

    roundRectPath(ctx, ox, oy, width, height, outerR);
    ctx.fillStyle = '#fbfaf8';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const sx = ox + matX;
    const sy = oy + matX;
    const sw = width - matX * 2;
    const sh = height - matX - matBottom;
    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, Math.max(4, scaledR * 0.35));
    ctx.clip();
    if (img) drawCoverImage(ctx, img, sx, sy, sw, sh, state.imageFit);
    ctx.restore();
    drawScreenGlare(ctx, sx, sy, sw, sh, Math.max(4, scaledR * 0.35), state.glare);

    return { canvas: c, bodyX: ox, bodyY: oy, bodyW: width, bodyH: height, bodyR: outerR };
  }

  // Outer glass ring border if configured
  if (ringW > 0 && ringOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = ringOpacity;
    roundRectPath(ctx, ox - ringW, oy - ringW, width + ringW * 2, height + ringW * 2, scaledR + ringW);
    ctx.fillStyle = state.outerRingColor;
    ctx.fill();
    ctx.strokeStyle = isGlassFrame ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  const isBrowser =
    frame === 'safari-dark' ||
    frame === 'safari-light' ||
    frame === 'chrome-dark' ||
    frame === 'chrome-light' ||
    frame === 'arc-minimal';
  const barH = isBrowser ? Math.max(28, Math.min(48, width * 0.042)) : 0;

  ctx.save();
  roundRectPath(ctx, ox, oy, width, height, scaledR);
  ctx.clip();

  if (isBrowser) {
    drawBrowserChrome(
      ctx,
      ox,
      oy,
      width,
      barH,
      scaledR,
      frame,
      spec.overrideUrl ?? state.browserUrl,
      state.showFrameControls
    );
  }

  const sy = oy + barH;
  const sh = height - barH;
  ctx.fillStyle = '#0f1014';
  ctx.fillRect(ox, sy, width, sh);
  if (img) drawCoverImage(ctx, img, ox, sy, width, sh, state.imageFit);
  ctx.restore();

  drawScreenGlare(ctx, ox, oy, width, height, scaledR, state.glare);

  // Crisp subtle edge rim
  roundRectPath(ctx, ox, oy, width, height, scaledR);
  ctx.strokeStyle =
    frame === 'safari-light' || frame === 'chrome-light'
      ? 'rgba(0,0,0,0.08)'
      : 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  return {
    canvas: c,
    bodyX: ox - ringW,
    bodyY: oy - ringW,
    bodyW: width + ringW * 2,
    bodyH: height + ringW * 2,
    bodyR: scaledR + ringW,
  };
}

// Project a 2D point on a plane rotated in 3D space (degrees) with perspective
function projectPoint(
  x: number,
  y: number,
  rxDeg: number,
  ryDeg: number,
  rzDeg: number,
  perspective: number
): [number, number] {
  const rx = (rxDeg * Math.PI) / 180;
  const ry = (ryDeg * Math.PI) / 180;
  const rz = (rzDeg * Math.PI) / 180;

  // Rotate Z
  let x1 = x * Math.cos(rz) - y * Math.sin(rz);
  let y1 = x * Math.sin(rz) + y * Math.cos(rz);
  let z1 = 0;

  // Rotate Y
  const x2 = x1 * Math.cos(ry) + z1 * Math.sin(ry);
  const z2 = -x1 * Math.sin(ry) + z1 * Math.cos(ry);
  x1 = x2;
  z1 = z2;

  // Rotate X
  const y3 = y1 * Math.cos(rx) - z1 * Math.sin(rx);
  const z3 = y1 * Math.sin(rx) + z1 * Math.cos(rx);
  y1 = y3;
  z1 = z3;

  const p = perspective / Math.max(120, perspective + z1);
  return [x1 * p, y1 * p];
}

// Draw affine-textured triangle
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: HTMLCanvasElement,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  dx0: number,
  dy0: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx0, dy0);
  ctx.lineTo(dx1, dy1);
  ctx.lineTo(dx2, dy2);
  ctx.closePath();
  ctx.clip();

  const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
  if (Math.abs(denom) < 1e-6) {
    ctx.restore();
    return;
  }

  const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
  const m12 = (sy1 * dy2 + sy0 * (dy1 - dy2) - sy2 * dy1 + (sy2 - sy1) * dy0) / denom;
  const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
  const m22 = -(sx1 * dy2 + sx0 * (dy1 - dy2) - sx2 * dy1 + (sx2 - sx1) * dy0) / denom;
  const dx =
    (sx0 * (sy2 * dx1 - sy1 * dx2) + sy0 * (sx1 * dx2 - sx2 * dx1) + (sx2 * sy1 - sx1 * sy2) * dx0) /
    denom;
  const dy =
    (sx0 * (sy2 * dy1 - sy1 * dy2) + sy0 * (sx1 * dy2 - sx2 * dy1) + (sx2 * sy1 - sx1 * sy2) * dy0) /
    denom;

  ctx.transform(m11, m12, m21, m22, dx, dy);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

function drawProjectedCanvas(
  ctx: CanvasRenderingContext2D,
  src: HTMLCanvasElement,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rz: number,
  perspective: number,
  shadowOptions: {
    intensity: number;
    angle: number;
    spread: number;
    color: string;
    glow: boolean;
    active: boolean;
  }
) {
  const sw = src.width;
  const sh = src.height;
  const hw = sw / 2;
  const hh = sh / 2;

  ctx.save();
  if (shadowOptions.active && shadowOptions.intensity > 0) {
    const rad = ((shadowOptions.angle - 90) * Math.PI) / 180;
    const dist = shadowOptions.spread * 0.55;
    ctx.shadowColor = shadowOptions.color;
    ctx.shadowBlur = shadowOptions.spread * 1.35;
    ctx.shadowOffsetX = Math.cos(rad) * dist;
    ctx.shadowOffsetY = Math.sin(rad) * dist + shadowOptions.spread * 0.25;
  }

  const isFlat = Math.abs(rx) < 0.15 && Math.abs(ry) < 0.15;
  if (isFlat) {
    ctx.translate(cx, cy);
    ctx.rotate((rz * Math.PI) / 180);
    ctx.drawImage(src, -hw, -hh);
    ctx.restore();
    return;
  }

  // Render shadow first using a simple polygon silhouette, then clear shadow for crisp mesh
  if (shadowOptions.active && shadowOptions.intensity > 0) {
    const tmp = document.createElement('canvas');
    tmp.width = ctx.canvas.width;
    tmp.height = ctx.canvas.height;
    const tctx = tmp.getContext('2d')!;
    const cols = 12;
    const rows = 10;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u0 = (c / cols) * sw;
        const v0 = (r / rows) * sh;
        const u1 = ((c + 1) / cols) * sw;
        const v1 = ((r + 1) / rows) * sh;
        const p00 = projectPoint(u0 - hw, v0 - hh, rx, ry, rz, perspective);
        const p10 = projectPoint(u1 - hw, v0 - hh, rx, ry, rz, perspective);
        const p01 = projectPoint(u0 - hw, v1 - hh, rx, ry, rz, perspective);
        const p11 = projectPoint(u1 - hw, v1 - hh, rx, ry, rz, perspective);
        drawTexturedTriangle(
          tctx,
          src,
          u0, v0, u1, v0, u0, v1,
          cx + p00[0], cy + p00[1],
          cx + p10[0], cy + p10[1],
          cx + p01[0], cy + p01[1]
        );
        drawTexturedTriangle(
          tctx,
          src,
          u1, v0, u1, v1, u0, v1,
          cx + p10[0], cy + p10[1],
          cx + p11[0], cy + p11[1],
          cx + p01[0], cy + p01[1]
        );
      }
    }
    ctx.drawImage(tmp, 0, 0);
    ctx.restore();
    return;
  }

  // No shadow: draw mesh directly
  const cols = 12;
  const rows = 10;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u0 = (c / cols) * sw;
      const v0 = (r / rows) * sh;
      const u1 = ((c + 1) / cols) * sw;
      const v1 = ((r + 1) / rows) * sh;
      const p00 = projectPoint(u0 - hw, v0 - hh, rx, ry, rz, perspective);
      const p10 = projectPoint(u1 - hw, v0 - hh, rx, ry, rz, perspective);
      const p01 = projectPoint(u0 - hw, v1 - hh, rx, ry, rz, perspective);
      const p11 = projectPoint(u1 - hw, v1 - hh, rx, ry, rz, perspective);
      drawTexturedTriangle(
        ctx,
        src,
        u0, v0, u1, v0, u0, v1,
        cx + p00[0], cy + p00[1],
        cx + p10[0], cy + p10[1],
        cx + p01[0], cy + p01[1]
      );
      drawTexturedTriangle(
        ctx,
        src,
        u1, v0, u1, v1, u0, v1,
        cx + p10[0], cy + p10[1],
        cx + p11[0], cy + p11[1],
        cx + p01[0], cy + p01[1]
      );
    }
  }
  ctx.restore();
}

function drawTextOverlay(
  ctx: CanvasRenderingContext2D,
  state: MockupState,
  w: number,
  h: number
): { topReserve: number; bottomReserve: number } {
  if (!state.textEnabled || (!state.headline.trim() && !state.subheadline.trim())) {
    return { topReserve: 0, bottomReserve: 0 };
  }

  const unit = Math.min(w, h) / 1000;
  const headSize = Math.round(state.textSize * unit * 1.18);
  const subSize = Math.round(Math.max(16, headSize * 0.44));
  const sidePad = w * 0.08;
  const blockH =
    (state.headline.trim() ? headSize * 1.24 : 0) +
    (state.subheadline.trim() ? subSize * 1.65 : 0);

  const align = state.textAlign;
  const anchorX = align === 'left' ? sidePad : align === 'right' ? w - sidePad : w / 2;
  const startY =
    state.textPosition === 'top'
      ? Math.max(h * 0.085, state.padding * unit * 0.85)
      : h - Math.max(h * 0.075, state.padding * unit * 0.72) - blockH;

  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = state.textColor;

  let curY = startY;
  if (state.headline.trim()) {
    ctx.font = `700 ${headSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(state.headline, anchorX, curY, w - sidePad * 2);
    curY += headSize * 1.24;
  }
  if (state.subheadline.trim()) {
    ctx.globalAlpha = 0.76;
    ctx.font = `400 ${subSize}px "DM Sans", sans-serif`;
    ctx.fillText(state.subheadline, anchorX, curY, w - sidePad * 2);
  }
  ctx.restore();

  const reserve = blockH + Math.max(h * 0.055, state.padding * unit * 0.55);
  return state.textPosition === 'top'
    ? { topReserve: reserve, bottomReserve: 0 }
    : { topReserve: 0, bottomReserve: reserve };
}

function drawWatermark(ctx: CanvasRenderingContext2D, state: MockupState, w: number, h: number) {
  if (!state.watermarkEnabled || !state.watermarkText.trim()) return;
  const unit = Math.min(w, h) / 1000;
  const fontSize = Math.max(13, Math.round(22 * unit));
  const margin = Math.max(24, Math.round(36 * unit));

  ctx.save();
  ctx.globalAlpha = state.watermarkOpacity;
  ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  const text = state.watermarkText.trim();
  const tw = ctx.measureText(text).width;

  const isRight = state.watermarkPosition.includes('right');
  const isBottom = state.watermarkPosition.includes('bottom');

  if (state.watermarkStyle === 'badge') {
    const px = fontSize * 0.85;
    const py = fontSize * 0.45;
    const bw = tw + px * 2;
    const bh = fontSize + py * 2;
    const bx = isRight ? w - margin - bw : margin;
    const by = isBottom ? h - margin - bh : margin;
    roundRectPath(ctx, bx, by, bw, bh, bh / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
  } else {
    ctx.fillStyle = state.textColor || '#ffffff';
    ctx.textAlign = isRight ? 'right' : 'left';
    ctx.textBaseline = isBottom ? 'bottom' : 'top';
    ctx.fillText(text, isRight ? w - margin : margin, isBottom ? h - margin : margin);
  }
  ctx.restore();
}

export async function renderMockupToCanvas(
  state: MockupState,
  targetWidth: number,
  targetHeight: number,
  options: {
    transparent?: boolean;
    motionProgress?: number; // 0..1
    glowColor?: string;
    canvas?: HTMLCanvasElement;
  } = {}
): Promise<HTMLCanvasElement> {
  const canvas = options.canvas ?? document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d')!;

  const forceTransparent = Boolean(options.transparent);
  const bgSrc =
    state.backgroundType === 'custom'
      ? state.customBackground || ''
      : state.backgroundType === 'wallpaper'
      ? getWallpaperById(state.wallpaperId).src
      : '';

  const [bgImg, primaryImg, secondaryImg] = await Promise.all([
    loadImage(bgSrc),
    loadImage(state.primaryImage),
    loadImage(state.secondaryImage || state.primaryImage),
  ]);

  await drawBackground(ctx, state, targetWidth, targetHeight, forceTransparent, bgImg);

  const { topReserve, bottomReserve } = drawTextOverlay(ctx, state, targetWidth, targetHeight);

  const motion =
    options.motionProgress !== undefined
      ? computeMotionDelta(state.motionPreset, options.motionProgress, state.motionIntensity)
      : { dx: 0, dy: 0, dScale: 0, dRotateX: 0, dRotateY: 0, dRotateZ: 0 };

  const padScale = Math.min(targetWidth, targetHeight) / 960;
  const pad = state.padding * padScale;
  const availW = Math.max(120, (targetWidth - pad * 2) * (state.scale + motion.dScale));
  const availH = Math.max(
    120,
    (targetHeight - pad * 2 - topReserve - bottomReserve) * (state.scale + motion.dScale)
  );

  const centerX =
    targetWidth / 2 + ((state.offsetX + motion.dx) / 100) * targetWidth;
  const centerY =
    topReserve +
    (targetHeight - topReserve - bottomReserve) / 2 +
    ((state.offsetY + motion.dy) / 100) * targetHeight;

  const rx = state.rotateX + motion.dRotateX;
  const ry = state.rotateY + motion.dRotateY;
  const rz = state.rotateZ + motion.dRotateZ;
  const persp = state.perspective * (Math.max(targetWidth, targetHeight) / 1200);

  const shadowAlpha =
    state.shadowPreset === 'none'
      ? 0
      : Math.min(0.85, state.shadowIntensity * 0.62);
  const shadowColorHex = state.useColoredGlow
    ? options.glowColor || '#6366f1'
    : state.shadowColor || '#000000';
  const r = parseInt(shadowColorHex.slice(1, 3) || '00', 16) || 0;
  const g = parseInt(shadowColorHex.slice(3, 5) || '00', 16) || 0;
  const b = parseInt(shadowColorHex.slice(5, 7) || '00', 16) || 0;
  const shadowRgba = `rgba(${r},${g},${b},${shadowAlpha})`;

  const shadowOptions = {
    intensity: state.shadowIntensity,
    angle: state.shadowAngle,
    spread: state.shadowSpread * padScale * (state.shadowPreset === 'hard' ? 0.35 : 1),
    color: shadowRgba,
    glow: state.useColoredGlow,
    active: state.shadowPreset !== 'none' && shadowAlpha > 0,
  };

  if (state.layout === 'dual-phone') {
    const gap = Math.max(20, availW * 0.055);
    const singleMaxW = (availW - gap) / 2;
    const dims = getDeviceDimensions('iphone-16', primaryImg, singleMaxW, availH * 0.94, state.cornerRadius);
    const leftCanvas = renderDeviceToCanvas(
      { frame: 'iphone-16', img: primaryImg, width: dims.w, height: dims.h, state },
      12
    );
    const rightCanvas = renderDeviceToCanvas(
      { frame: 'iphone-16', img: secondaryImg, width: dims.w, height: dims.h, state },
      12
    );
    const compositeW = Math.ceil(dims.w * 2 + gap + 64);
    const compositeH = Math.ceil(dims.h * 1.08 + 64);
    const comp = document.createElement('canvas');
    comp.width = compositeW;
    comp.height = compositeH;
    const cctx = comp.getContext('2d')!;
    cctx.drawImage(leftCanvas.canvas, 20, 20 + dims.h * 0.06);
    cctx.drawImage(rightCanvas.canvas, 20 + dims.w + gap, 20);
    drawProjectedCanvas(ctx, comp, centerX, centerY, rx, ry, rz, persp, shadowOptions);
  } else if (state.layout === 'desktop-mobile') {
    const deskFrame: DeviceFrameType =
      state.device === 'iphone-16' || state.device === 'pixel-9' || state.device === 'ipad-pro'
        ? 'safari-dark'
        : state.device;
    const deskDims = getDeviceDimensions(deskFrame, primaryImg, availW * 0.92, availH * 0.94, state.cornerRadius);
    const phoneMaxH = deskDims.h * 0.84;
    const phoneDims = getDeviceDimensions('iphone-16', secondaryImg, deskDims.w * 0.34, phoneMaxH, state.cornerRadius);

    const deskRes = renderDeviceToCanvas(
      { frame: deskFrame, img: primaryImg, width: deskDims.w, height: deskDims.h, state },
      12
    );
    const phoneRes = renderDeviceToCanvas(
      { frame: 'iphone-16', img: secondaryImg, width: phoneDims.w, height: phoneDims.h, state },
      16
    );

    const compW = Math.ceil(deskDims.w + phoneDims.w * 0.5 + 80);
    const compH = Math.ceil(deskDims.h + phoneDims.h * 0.22 + 80);
    const comp = document.createElement('canvas');
    comp.width = compW;
    comp.height = compH;
    const cctx = comp.getContext('2d')!;
    cctx.drawImage(deskRes.canvas, 16, 20);

    cctx.save();
    cctx.shadowColor = 'rgba(0,0,0,0.45)';
    cctx.shadowBlur = 42 * padScale;
    cctx.shadowOffsetY = 18 * padScale;
    cctx.drawImage(
      phoneRes.canvas,
      16 + deskDims.w - phoneDims.w * 0.58,
      20 + deskDims.h - phoneDims.h * 0.82
    );
    cctx.restore();

    drawProjectedCanvas(ctx, comp, centerX, centerY, rx, ry, rz, persp, shadowOptions);
  } else if (state.layout === 'stack') {
    const dims = getDeviceDimensions(state.device, primaryImg, availW * 0.86, availH * 0.84, state.cornerRadius);
    const backRes = renderDeviceToCanvas(
      { frame: state.device, img: secondaryImg, width: dims.w, height: dims.h, state },
      10
    );
    const frontRes = renderDeviceToCanvas(
      { frame: state.device, img: primaryImg, width: dims.w, height: dims.h, state },
      10
    );
    const shiftX = dims.w * 0.09;
    const shiftY = dims.h * 0.085;
    const comp = document.createElement('canvas');
    comp.width = Math.ceil(frontRes.canvas.width + shiftX);
    comp.height = Math.ceil(frontRes.canvas.height + shiftY);
    const cctx = comp.getContext('2d')!;
    cctx.save();
    cctx.globalAlpha = 0.82;
    cctx.drawImage(backRes.canvas, shiftX, 0);
    cctx.restore();
    cctx.save();
    cctx.shadowColor = 'rgba(0,0,0,0.42)';
    cctx.shadowBlur = 36 * padScale;
    cctx.shadowOffsetY = 18 * padScale;
    cctx.drawImage(frontRes.canvas, 0, shiftY);
    cctx.restore();

    drawProjectedCanvas(ctx, comp, centerX, centerY, rx, ry, rz, persp, shadowOptions);
  } else {
    const dims = getDeviceDimensions(state.device, primaryImg, availW, availH, state.cornerRadius);
    const res = renderDeviceToCanvas(
      { frame: state.device, img: primaryImg, width: dims.w, height: dims.h, state },
      8
    );
    drawProjectedCanvas(ctx, res.canvas, centerX, centerY, rx, ry, rz, persp, shadowOptions);
  }

  drawWatermark(ctx, state, targetWidth, targetHeight);
  return canvas;
}

export async function exportMockupBlob(
  state: MockupState,
  settings: ExportSettings,
  glowColor?: string
): Promise<Blob> {
  const w = Math.round(state.canvasWidth * settings.scale);
  const h = Math.round(state.canvasHeight * settings.scale);
  const canvas = await renderMockupToCanvas(state, w, h, {
    transparent: settings.transparent && settings.format !== 'jpeg',
    glowColor,
  });

  const mime =
    settings.format === 'jpeg'
      ? 'image/jpeg'
      : settings.format === 'webp'
      ? 'image/webp'
      : 'image/png';

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not encode image blob'));
      },
      mime,
      settings.format === 'png' ? undefined : settings.quality
    );
  });
}

export async function copyMockupToClipboard(
  state: MockupState,
  glowColor?: string
): Promise<boolean> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    return false;
  }
  const blob = await exportMockupBlob(
    state,
    {
      format: 'png',
      scale: 2,
      quality: 1,
      filename: 'framecraft',
      transparent: state.backgroundType === 'transparent',
    },
    glowColor
  );
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

export async function recordMotionWebm(
  state: MockupState,
  options: {
    fps?: number;
    width?: number;
    height?: number;
    glowColor?: string;
    onProgress?: (pct: number) => void;
  } = {}
): Promise<Blob> {
  const fps = options.fps ?? 30;
  const maxDim = 1280;
  const ratio = state.canvasWidth / state.canvasHeight;
  const targetW =
    options.width ?? (ratio >= 1 ? maxDim : Math.round(maxDim * ratio));
  const targetH =
    options.height ?? (ratio >= 1 ? Math.round(maxDim / ratio) : maxDim);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser.');
  }

  const stream = canvas.captureStream(fps);
  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';

  const recorder = new MediaRecorder(
    stream,
    mimeType ? { mimeType, videoBitsPerSecond: 6_000_000 } : undefined
  );
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const durationMs = Math.max(2000, state.motionDuration * 1000);
  const totalFrames = Math.ceil((durationMs / 1000) * fps);
  const frameInterval = 1000 / fps;

  return new Promise<Blob>((resolve, reject) => {
    recorder.onerror = () => reject(new Error('Recording failed'));
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
    };
    recorder.start();

    let frame = 0;
    const renderNext = async () => {
      if (frame >= totalFrames) {
        recorder.stop();
        options.onProgress?.(100);
        return;
      }
      const progress = frame / totalFrames;
      await renderMockupToCanvas(state, targetW, targetH, {
        canvas,
        motionProgress: progress,
        glowColor: options.glowColor,
      });
      frame += 1;
      options.onProgress?.(Math.min(99, Math.round((frame / totalFrames) * 100)));
      window.setTimeout(renderNext, frameInterval);
    };

    void renderNext();
  });
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
