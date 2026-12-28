/* Drawing primitives shared by the editor canvas and the raster exports. */
import type { Background, Fill, ImageElement, PaintLayer } from '@/types';
import { getImage, getPattern } from './assets';
import { maskPath } from './paths';

const pathCache = new Map<string, Path2D>();
export function toPath2D(d: string): Path2D {
  let path = pathCache.get(d);
  if (!path) {
    if (pathCache.size > 20_000) pathCache.clear();
    path = new Path2D(d);
    pathCache.set(d, path);
  }
  return path;
}

/** End points of a gradient line that covers a w x h box at the given angle. */
export function gradientLine(angle: number, w: number, h: number): [number, number, number, number] {
  const a = (angle * Math.PI) / 180;
  const half = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2;
  const dx = Math.cos(a) * half;
  const dy = Math.sin(a) * half;
  return [w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy];
}

export function toCanvasFill(ctx: CanvasRenderingContext2D, fill: Fill, w: number, h: number) {
  if (typeof fill === 'string') return fill;
  const g =
    fill.type === 'linear'
      ? ctx.createLinearGradient(...gradientLine(fill.angle, w, h))
      : ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
  for (const s of fill.stops) g.addColorStop(s.offset, s.color);
  return g;
}

/** Paint layers whose coordinates run from 0,0 to w,h. */
export function paintLayers(ctx: CanvasRenderingContext2D, layers: PaintLayer[], w: number, h: number) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const alpha = ctx.globalAlpha;
  for (const l of layers) {
    const path = toPath2D(l.d);
    ctx.globalAlpha = alpha * (l.opacity ?? 1);
    if (l.fill) {
      ctx.fillStyle = toCanvasFill(ctx, l.fill, w, h);
      ctx.fill(path);
    }
    if (l.stroke && l.strokeWidth) {
      ctx.strokeStyle = l.stroke;
      ctx.lineWidth = l.strokeWidth;
      ctx.stroke(path);
    }
  }
  ctx.globalAlpha = alpha;
}

/** Source rectangle that fills a w x h box without distortion. */
export function coverRect(sx: number, sy: number, sw: number, sh: number, w: number, h: number) {
  const scale = Math.max(w / sw, h / sh);
  const cw = w / scale;
  const ch = h / scale;
  return { x: sx + (sw - cw) / 2, y: sy + (sh - ch) / 2, width: cw, height: ch };
}

/** Visible source rectangle of a photo, in source pixels. */
export function photoSource(el: ImageElement, img: { naturalWidth: number; naturalHeight: number }) {
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  return coverRect(el.crop.x * W, el.crop.y * H, el.crop.width * W, el.crop.height * H, el.width, el.height);
}

export function paintPhoto(ctx: CanvasRenderingContext2D, el: ImageElement, showPlaceholder: boolean) {
  const { width: w, height: h } = el;
  const outline = toPath2D(maskPath(el.mask, w, h));
  const img = el.src ? getImage(el.src) : undefined;
  if (!img && !showPlaceholder) return;
  ctx.save();
  ctx.clip(outline);
  if (img) {
    const s = photoSource(el, img);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, s.x, s.y, s.width, s.height, 0, 0, w, h);
  } else {
    paintPlaceholder(ctx, w, h);
  }
  ctx.restore();
  if (el.borderWidth > 0) {
    ctx.strokeStyle = el.borderColor;
    ctx.lineWidth = el.borderWidth;
    ctx.lineJoin = 'round';
    ctx.stroke(outline);
  }
}

/** A small landscape that marks an empty photo frame. */
export function paintPlaceholder(ctx: CanvasRenderingContext2D, w: number, h: number, words = 'Your photo here') {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#CFE3EA');
  sky.addColorStop(1, '#F7E6D4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const u = Math.min(w, h);
  ctx.fillStyle = '#FFF6DF';
  ctx.beginPath();
  ctx.arc(w * 0.66, h * 0.36, u * 0.11, 0, Math.PI * 2);
  ctx.fill();
  const hill = (color: string, y0: number, c1: number, c2: number, y1: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h * y0);
    ctx.bezierCurveTo(w * 0.3, h * c1, w * 0.6, h * c2, w, h * y1);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fill();
  };
  hill('#A9C2B4', 0.62, 0.38, 0.8, 0.52);
  hill('#7FA392', 0.78, 0.6, 0.84, 0.66);
  const size = Math.max(16, u * 0.062);
  ctx.font = `600 ${size}px Figtree, Jost, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(words, w / 2, h * 0.88);
}

export function paintBackground(ctx: CanvasRenderingContext2D, bg: Background, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = toCanvasFill(ctx, bg.fill, w, h);
  ctx.fillRect(0, 0, w, h);
  const alpha = ctx.globalAlpha;
  const img = bg.image ? getImage(bg.image) : undefined;
  if (img) {
    const s = coverRect(0, 0, img.naturalWidth, img.naturalHeight, w, h);
    ctx.globalAlpha = alpha * (bg.imageOpacity ?? 1);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, s.x, s.y, s.width, s.height, 0, 0, w, h);
  }
  const tile = bg.pattern && getPattern(bg.pattern.id);
  if (bg.pattern && tile) {
    ctx.globalAlpha = alpha * bg.pattern.opacity;
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    const color = bg.pattern.color;
    const layers = tile.layers.map((l) => ({
      ...l,
      fill: l.fill && color,
      stroke: l.stroke && color,
    }));
    const k = bg.pattern.scale;
    for (let y = 0; y < h; y += tile.height * k) {
      for (let x = 0; x < w; x += tile.width * k) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(k, k);
        paintLayers(ctx, layers, tile.width, tile.height);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}
