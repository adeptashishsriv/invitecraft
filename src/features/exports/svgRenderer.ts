/* Draws a card as a standalone SVG. Shapes and text are vectors; only photos
   stay raster. The PDF export is made from this same SVG. */
import type { Background, CardDocument, DesignElement, Fill, PaintLayer } from '@/types';
import { round } from '@/utils';
import { decorationLayers, flatColor, getImage, getPattern } from '@/features/editor/assets';
import { coverRect, gradientLine, photoSource } from '@/features/editor/canvasPaint';
import { renderToCanvas, TextObject } from '@/features/editor/fabricObjects';
import { borderLayers, maskPath, rectPath, shapeLayers } from '@/features/editor/paths';
import { loadOutlineFace, outlineText } from './textOutlines';

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);
const n = (v: number) => String(round(v, 3));

class SvgWriter {
  defs: string[] = [];
  body: string[] = [];
  private count = 0;

  id(prefix: string) {
    this.count += 1;
    return `${prefix}${this.count}`;
  }

  paint(fill: Fill, w: number, h: number): string {
    if (typeof fill === 'string') return esc(fill);
    const id = this.id('g');
    const stops = fill.stops.map((s) => `<stop offset="${n(s.offset)}" stop-color="${esc(s.color)}"/>`).join('');
    if (fill.type === 'linear') {
      const [x1, y1, x2, y2] = gradientLine(fill.angle, w, h);
      this.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${stops}</linearGradient>`);
    } else {
      this.defs.push(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(w / 2)}" cy="${n(h / 2)}" r="${n(Math.hypot(w, h) / 2)}">${stops}</radialGradient>`);
    }
    return `url(#${id})`;
  }

  path(layer: PaintLayer, w: number, h: number, alpha: number): string {
    const a = round(alpha * (layer.opacity ?? 1), 3);
    const fill = layer.fill
      ? `fill="${this.paint(layer.fill, w, h)}"${a < 1 ? ` fill-opacity="${a}"` : ''}`
      : 'fill="none"';
    const stroke = layer.stroke && layer.strokeWidth
      ? ` stroke="${esc(layer.stroke)}" stroke-width="${n(layer.strokeWidth)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` stroke-opacity="${a}"` : ''}`
      : '';
    return `<path d="${layer.d}" ${fill}${stroke}/>`;
  }

  clip(d: string): string {
    const id = this.id('c');
    this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    return id;
  }
}

/** PDF writers only understand PNG and JPEG, so re-encode anything else. */
function embeddable(src: string): string {
  if (/^data:image\/(png|jpeg);/i.test(src)) return src;
  const img = getImage(src);
  if (!img) return '';
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  canvas.getContext('2d')?.drawImage(img, 0, 0);
  return canvas.toDataURL('image/png');
}

function imageTag(src: string, s: { x: number; y: number; width: number; height: number }, w: number, h: number, alpha: number) {
  const img = getImage(src);
  if (!img) return '';
  const kx = w / s.width;
  const ky = h / s.height;
  return (
    `<image x="${n(-s.x * kx)}" y="${n(-s.y * ky)}" width="${n(img.naturalWidth * kx)}" height="${n(img.naturalHeight * ky)}"` +
    ` preserveAspectRatio="none"${alpha < 1 ? ` opacity="${n(alpha)}"` : ''} href="${esc(embeddable(src))}" xlink:href="${esc(embeddable(src))}"/>`
  );
}

function drawBackground(svg: SvgWriter, bg: Background, w: number, h: number) {
  svg.body.push(svg.path({ d: rectPath(0, 0, w, h), fill: bg.fill }, w, h, 1));
  const img = bg.image ? getImage(bg.image) : undefined;
  if (img && bg.image) {
    const s = coverRect(0, 0, img.naturalWidth, img.naturalHeight, w, h);
    svg.body.push(`<g clip-path="url(#${svg.clip(rectPath(0, 0, w, h))})">${imageTag(bg.image, s, w, h, bg.imageOpacity ?? 1)}</g>`);
  }
  const tile = bg.pattern && getPattern(bg.pattern.id);
  if (bg.pattern && tile) {
    const { color, scale, opacity } = bg.pattern;
    const cell = tile.layers
      .map((l) => svg.path({ ...l, fill: l.fill && color, stroke: l.stroke && color }, tile.width, tile.height, opacity))
      .join('');
    let out = '';
    for (let y = 0; y < h; y += tile.height * scale) {
      for (let x = 0; x < w; x += tile.width * scale) {
        out += `<g transform="translate(${n(x)} ${n(y)}) scale(${n(scale)})">${cell}</g>`;
      }
    }
    svg.body.push(`<g clip-path="url(#${svg.clip(rectPath(0, 0, w, h))})">${out}</g>`);
  }
}

async function drawText(svg: SvgWriter, doc: CardDocument, el: Extract<DesignElement, { type: 'text' }>) {
  const object = new TextObject(el, doc.fields);
  if (!object.text.trim()) return;
  const { width: w, height: h, fontSize } = object;
  const spacing = (fontSize * object.charSpacing) / 1000;
  const face = await loadOutlineFace(el.fontFamily, el.bold, el.italic);
  const rows = object.getLayout();
  const paths = face
    ? await Promise.all(rows.map((r) => outlineText(face, { text: r.text, x: r.x, baseline: r.baseline, fontSize, spacing })))
    : [null];
  if (paths.includes(null)) {
    // Emoji and scripts our fonts lack: embed this one text as a 300 DPI picture.
    const layer = renderToCanvas({ ...doc, background: { fill: 'rgba(0,0,0,0)' }, elements: [el] }, 1);
    svg.body.push(`<image x="0" y="0" width="${doc.width}" height="${doc.height}" href="${layer.toDataURL('image/png')}" xlink:href="${layer.toDataURL('image/png')}"/>`);
    return;
  }
  const fill = typeof el.fill !== 'string' && el.fill.type === 'radial' ? flatColor(el.fill) : el.fill;
  let out = svg.path({ d: paths.join(''), fill }, w, h, el.opacity);
  if (el.underline) {
    const t = (fontSize * object.textDecorationThickness) / 1000;
    for (const r of rows) {
      if (r.width > 0) out += svg.path({ d: rectPath(r.x, r.baseline + object.offsets.underline * fontSize, r.width, t), fill }, w, h, el.opacity);
    }
  }
  const label = esc(object.text.replace(/\s+/g, ' '));
  svg.body.push(
    `<g role="img" aria-label="${label}" transform="translate(${n(object.left)} ${n(object.top)}) rotate(${n(el.angle)}) translate(${n(-w / 2)} ${n(-h / 2)})">${out}</g>`,
  );
}

function drawArt(svg: SvgWriter, el: Exclude<DesignElement, { type: 'text' }>) {
  const place = `translate(${n(el.x + el.width / 2)} ${n(el.y + el.height / 2)}) rotate(${n(el.angle)})`;
  if (el.type === 'image') {
    const img = el.src ? getImage(el.src) : undefined;
    if (!img) return;
    const outline = maskPath(el.mask, el.width, el.height);
    const border = el.borderWidth > 0
      ? svg.path({ d: outline, stroke: el.borderColor, strokeWidth: el.borderWidth }, el.width, el.height, el.opacity)
      : '';
    svg.body.push(
      `<g transform="${place} translate(${n(-el.width / 2)} ${n(-el.height / 2)})"><g clip-path="url(#${svg.clip(outline)})">` +
        `${imageTag(el.src, photoSource(el, img), el.width, el.height, el.opacity)}</g>${border}</g>`,
    );
    return;
  }
  let layers: PaintLayer[];
  let w = el.width;
  let h = el.height;
  let scale = '';
  if (el.type === 'decoration') {
    const art = decorationLayers(el);
    ({ layers, width: w, height: h } = art);
    scale = ` scale(${n((el.flipX ? -1 : 1) * (el.width / w))} ${n((el.flipY ? -1 : 1) * (el.height / h))})`;
  } else layers = el.type === 'shape' ? shapeLayers(el) : borderLayers(el);
  svg.body.push(
    `<g transform="${place}${scale} translate(${n(-w / 2)} ${n(-h / 2)})">${layers.map((l) => svg.path(l, w, h, el.opacity)).join('')}</g>`,
  );
}

/** Push artwork that ends exactly on the trim line out into the bleed. */
function extendIntoBleed(doc: CardDocument, b: number): CardDocument {
  const elements = doc.elements.map((el) => {
    const plain = (el.type === 'shape' && el.shape === 'rect') || (el.type === 'image' && el.mask === 'none');
    if (!plain || el.angle % 360 !== 0) return el;
    const left = el.x <= 0 ? b : 0;
    const top = el.y <= 0 ? b : 0;
    const right = el.x + el.width >= doc.width ? b : 0;
    const bottom = el.y + el.height >= doc.height ? b : 0;
    return { ...el, x: el.x - left, y: el.y - top, width: el.width + left + right, height: el.height + top + bottom };
  });
  return { ...doc, elements };
}

export interface SvgOptions {
  /** Extra artwork beyond the trim edge, in card pixels. */
  bleed?: number;
  /** Blank margin outside the bleed that carries the crop marks. */
  slug?: number;
}

/** Assets must already be loaded with loadDocumentAssets(). */
export async function renderSvg(source: CardDocument, { bleed = 0, slug = 0 }: SvgOptions = {}): Promise<string> {
  const doc = bleed ? extendIntoBleed(source, bleed) : source;
  const { width: w, height: h } = doc;
  const svg = new SvgWriter();
  const full = { w: w + 2 * bleed, h: h + 2 * bleed };
  const clip = svg.clip(rectPath(-bleed, -bleed, full.w, full.h));
  svg.body.push(`<g clip-path="url(#${clip})"><g transform="translate(${n(-bleed)} ${n(-bleed)})">`);
  drawBackground(svg, doc.background, full.w, full.h);
  svg.body.push('</g>');
  for (const el of doc.elements) {
    if (el.type === 'text') await drawText(svg, doc, el);
    else drawArt(svg, el);
  }
  svg.body.push('</g>');
  if (slug) {
    const gap = bleed + slug * 0.15;
    const end = bleed + slug * 0.9;
    let d = '';
    for (const x of [0, w]) d += `M${n(x)} ${n(-gap)}L${n(x)} ${n(-end)}M${n(x)} ${n(h + gap)}L${n(x)} ${n(h + end)}`;
    for (const y of [0, h]) d += `M${n(-gap)} ${n(y)}L${n(-end)} ${n(y)}M${n(w + gap)} ${n(y)}L${n(w + end)} ${n(y)}`;
    svg.body.push(svg.path({ d, stroke: '#000000', strokeWidth: 1.5 }, w, h, 1));
  }
  const m = bleed + slug;
  const W = w + 2 * m;
  const H = h + 2 * m;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${n(W / 300)}in" height="${n(H / 300)}in"` +
    ` viewBox="${n(-m)} ${n(-m)} ${n(W)} ${n(H)}"><defs>${svg.defs.join('')}</defs>${svg.body.join('')}</svg>`
  );
}
