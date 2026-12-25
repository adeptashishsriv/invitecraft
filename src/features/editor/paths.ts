/* Path data for basic shapes, photo masks and borders. All pure functions of
   the box size, so a resized border keeps its corners and line weight. */
import type { BorderElement, PaintLayer, PhotoMask, ShapeElement } from '@/types';
import { round } from '@/utils';

const K = 0.5523;
const n = (v: number) => String(round(v, 2));
const p = (...v: number[]) => v.map(n).join(' ');

export const rectPath = (x: number, y: number, w: number, h: number, r = 0): string => {
  const q = Math.min(r, w / 2, h / 2);
  if (q <= 0) return `M${p(x, y)}H${n(x + w)}V${n(y + h)}H${n(x)}Z`;
  const c = q * (1 - K);
  return (
    `M${p(x + q, y)}L${p(x + w - q, y)}C${p(x + w - c, y, x + w, y + c, x + w, y + q)}` +
    `L${p(x + w, y + h - q)}C${p(x + w, y + h - c, x + w - c, y + h, x + w - q, y + h)}` +
    `L${p(x + q, y + h)}C${p(x + c, y + h, x, y + h - c, x, y + h - q)}` +
    `L${p(x, y + q)}C${p(x, y + c, x + c, y, x + q, y)}Z`
  );
};

export const ellipsePath = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${p(cx - rx, cy)}C${p(cx - rx, cy - ry * K, cx - rx * K, cy - ry, cx, cy - ry)}` +
  `C${p(cx + rx * K, cy - ry, cx + rx, cy - ry * K, cx + rx, cy)}` +
  `C${p(cx + rx, cy + ry * K, cx + rx * K, cy + ry, cx, cy + ry)}` +
  `C${p(cx - rx * K, cy + ry, cx - rx, cy + ry * K, cx - rx, cy)}Z`;

const polygon = (pts: [number, number][]) => `M${pts.map((q) => p(...q)).join('L')}Z`;

const radial = (w: number, h: number, count: number, inner?: number) => {
  const pts: [number, number][] = [];
  const total = inner ? count * 2 : count;
  for (let i = 0; i < total; i++) {
    const r = inner && i % 2 ? inner : 1;
    const a = (i / total) * Math.PI * 2 - Math.PI / 2;
    pts.push([w / 2 + (Math.cos(a) * r * w) / 2, h / 2 + (Math.sin(a) * r * h) / 2]);
  }
  return polygon(pts);
};

export const heartPath = (w: number, h: number) =>
  `M${p(w * 0.5, h)}C${p(w * 0.18, h * 0.76, 0, h * 0.56, 0, h * 0.3)}` +
  `C${p(0, h * 0.1, w * 0.13, 0, w * 0.27, 0)}C${p(w * 0.37, 0, w * 0.46, h * 0.06, w * 0.5, h * 0.17)}` +
  `C${p(w * 0.54, h * 0.06, w * 0.63, 0, w * 0.73, 0)}C${p(w * 0.87, 0, w, h * 0.1, w, h * 0.3)}` +
  `C${p(w, h * 0.56, w * 0.82, h * 0.76, w * 0.5, h)}Z`;

export const archPath = (w: number, h: number) => {
  const r = Math.min(w / 2, h);
  return (
    `M${p(0, h)}L${p(0, r)}C${p(0, r * (1 - K), (w / 2) * (1 - K), 0, w / 2, 0)}` +
    `C${p(w / 2 + (w / 2) * K, 0, w, r * (1 - K), w, r)}L${p(w, h)}Z`
  );
};

/** Pointed Mughal-style arch. */
export const jharokhaPath = (w: number, h: number, x = 0, y = 0) => {
  const s = Math.min(w * 0.55, h * 0.5);
  const at = (fx: number, fy: number) => p(x + fx * w, y + fy * s);
  return (
    `M${p(x, y + h)}L${at(0, 0.92)}C${at(0, 0.74)} ${at(0.09, 0.72)} ${at(0.11, 0.6)}` +
    `C${at(0.13, 0.47)} ${at(0.24, 0.5)} ${at(0.27, 0.36)}C${at(0.3, 0.22)} ${at(0.44, 0.24)} ${at(0.5, 0)}` +
    `C${at(0.56, 0.24)} ${at(0.7, 0.22)} ${at(0.73, 0.36)}C${at(0.76, 0.5)} ${at(0.87, 0.47)} ${at(0.89, 0.6)}` +
    `C${at(0.91, 0.72)} ${at(1, 0.74)} ${at(1, 0.92)}L${p(x + w, y + h)}Z`
  );
};

export interface ShapeDefinition {
  id: string;
  name: string;
  /** Open shapes are drawn with a stroke only. */
  open?: boolean;
  aspect: number;
}

export const SHAPES: ShapeDefinition[] = [
  { id: 'rect', name: 'Rectangle', aspect: 1.4 },
  { id: 'rounded', name: 'Rounded', aspect: 1.4 },
  { id: 'ellipse', name: 'Circle', aspect: 1 },
  { id: 'triangle', name: 'Triangle', aspect: 1.1 },
  { id: 'diamond', name: 'Diamond', aspect: 1 },
  { id: 'hexagon', name: 'Hexagon', aspect: 1 },
  { id: 'star', name: 'Star', aspect: 1 },
  { id: 'burst', name: 'Burst', aspect: 1 },
  { id: 'heart', name: 'Heart', aspect: 1.1 },
  { id: 'arch', name: 'Arch', aspect: 0.7 },
  { id: 'jharokha', name: 'Palace arch', aspect: 0.7 },
  { id: 'ribbon', name: 'Ribbon', aspect: 4 },
  { id: 'line', name: 'Line', open: true, aspect: 20 },
  { id: 'wave', name: 'Wave', open: true, aspect: 12 },
];

export function shapePath(shape: string, w: number, h: number, radius = 0): string {
  switch (shape) {
    case 'rounded':
      return rectPath(0, 0, w, h, radius || Math.min(w, h) * 0.15);
    case 'ellipse':
      return ellipsePath(w / 2, h / 2, w / 2, h / 2);
    case 'triangle':
      return polygon([[w / 2, 0], [w, h], [0, h]]);
    case 'diamond':
      return radial(w, h, 4);
    case 'hexagon':
      return radial(w, h, 6);
    case 'star':
      return radial(w, h, 5, 0.42);
    case 'burst':
      return radial(w, h, 20, 0.86);
    case 'heart':
      return heartPath(w, h);
    case 'arch':
      return archPath(w, h);
    case 'jharokha':
      return jharokhaPath(w, h);
    case 'ribbon': {
      const t = Math.min(h * 0.5, w * 0.12);
      return polygon([[0, 0], [w, 0], [w - t, h / 2], [w, h], [0, h], [t, h / 2]]);
    }
    case 'line':
      return `M${p(0, h / 2)}L${p(w, h / 2)}`;
    case 'wave': {
      const count = Math.max(2, Math.round(w / Math.max(h * 2, 20)));
      const step = w / count;
      let d = `M${p(0, h / 2)}`;
      for (let i = 0; i < count; i++) {
        const x = i * step;
        d += `C${p(x + step * 0.25, 0, x + step * 0.25, 0, x + step * 0.5, h / 2)}`;
        d += `C${p(x + step * 0.75, h, x + step * 0.75, h, x + step, h / 2)}`;
      }
      return d;
    }
    default:
      return rectPath(0, 0, w, h, radius);
  }
}

export const isOpenShape = (shape: string) => SHAPES.some((s) => s.id === shape && s.open);

export function shapeLayers(el: ShapeElement): PaintLayer[] {
  const d = shapePath(el.shape, el.width, el.height, el.radius);
  const stroke = el.strokeWidth > 0 ? { stroke: el.stroke, strokeWidth: el.strokeWidth } : {};
  if (isOpenShape(el.shape)) return [{ d, stroke: el.stroke, strokeWidth: Math.max(1, el.strokeWidth) }];
  return [{ d, fill: el.fill, ...stroke }];
}

export function maskPath(mask: PhotoMask, w: number, h: number): string {
  switch (mask) {
    case 'rounded':
      return rectPath(0, 0, w, h, Math.min(w, h) * 0.08);
    case 'circle':
      return ellipsePath(w / 2, h / 2, w / 2, h / 2);
    case 'arch':
      return archPath(w, h);
    case 'heart':
      return heartPath(w, h);
    default:
      return rectPath(0, 0, w, h);
  }
}

/* Borders --------------------------------------------------------------- */

export const BORDERS = [
  { id: 'line', name: 'Fine line' },
  { id: 'double', name: 'Double line' },
  { id: 'rounded', name: 'Soft corners' },
  { id: 'notched', name: 'Notched' },
  { id: 'deco', name: 'Art deco' },
  { id: 'scallop', name: 'Scalloped' },
  { id: 'beads', name: 'Beaded' },
  { id: 'palace', name: 'Palace arch' },
  { id: 'corners', name: 'Corner brackets' },
  { id: 'dashes', name: 'Stitched' },
] as const;

/** Concave (ticket-style) corners. */
const notchedPath = (x: number, y: number, w: number, h: number, r: number) => {
  const c = r * K;
  return (
    `M${p(x + r, y)}L${p(x + w - r, y)}C${p(x + w - r, y + c, x + w - c, y + r, x + w, y + r)}` +
    `L${p(x + w, y + h - r)}C${p(x + w - c, y + h - r, x + w - r, y + h - c, x + w - r, y + h)}` +
    `L${p(x + r, y + h)}C${p(x + r, y + h - c, x + c, y + h - r, x, y + h - r)}` +
    `L${p(x, y + r)}C${p(x + c, y + r, x + r, y + c, x + r, y)}Z`
  );
};

export function borderLayers(el: BorderElement): PaintLayer[] {
  const { width: w, height: h, thickness: t } = el;
  const stroke = strokeColor(el.color);
  const line = (d: string, sw = t): PaintLayer => ({ d, stroke, strokeWidth: sw });
  const u = Math.min(w, h);
  switch (el.style) {
    case 'double': {
      const g = t * 4;
      return [line(rectPath(0, 0, w, h), t * 1.6), line(rectPath(g, g, w - 2 * g, h - 2 * g), t * 0.7)];
    }
    case 'rounded':
      return [line(rectPath(0, 0, w, h, u * 0.09))];
    case 'notched': {
      const g = t * 4;
      return [
        line(notchedPath(0, 0, w, h, u * 0.08)),
        line(notchedPath(g, g, w - 2 * g, h - 2 * g, u * 0.08), t * 0.5),
      ];
    }
    case 'deco': {
      const s = u * 0.045;
      const layers: PaintLayer[] = [];
      for (let i = 0; i < 3; i++) {
        const o = i * s * 0.55;
        const k = s * (3 - i) + s;
        layers.push(
          line(
            polygon([
              [k + o, o], [w - k - o, o], [w - k - o, k * 0.5 + o], [w - k * 0.5 - o, k * 0.5 + o],
              [w - k * 0.5 - o, k + o], [w - o, k + o], [w - o, h - k - o], [w - k * 0.5 - o, h - k - o],
              [w - k * 0.5 - o, h - k * 0.5 - o], [w - k - o, h - k * 0.5 - o], [w - k - o, h - o],
              [k + o, h - o], [k + o, h - k * 0.5 - o], [k * 0.5 + o, h - k * 0.5 - o],
              [k * 0.5 + o, h - k - o], [o, h - k - o], [o, k + o], [k * 0.5 + o, k + o],
              [k * 0.5 + o, k * 0.5 + o], [k + o, k * 0.5 + o],
            ]),
            i === 0 ? t * 1.4 : t * 0.7,
          ),
        );
      }
      return layers;
    }
    case 'scallop': {
      const size = u * 0.06;
      const nx = Math.max(4, Math.round(w / size));
      const ny = Math.max(4, Math.round(h / size));
      const sx = w / nx;
      const sy = h / ny;
      let d = 'M0 0';
      for (let i = 0; i < nx; i++) d += `C${p(i * sx + sx * 0.1, sx * 0.6, (i + 1) * sx - sx * 0.1, sx * 0.6, (i + 1) * sx, 0)}`;
      for (let i = 0; i < ny; i++) d += `C${p(w - sy * 0.6, i * sy + sy * 0.1, w - sy * 0.6, (i + 1) * sy - sy * 0.1, w, (i + 1) * sy)}`;
      for (let i = nx; i > 0; i--) d += `C${p(i * sx - sx * 0.1, h - sx * 0.6, (i - 1) * sx + sx * 0.1, h - sx * 0.6, (i - 1) * sx, h)}`;
      for (let i = ny; i > 0; i--) d += `C${p(sy * 0.6, i * sy - sy * 0.1, sy * 0.6, (i - 1) * sy + sy * 0.1, 0, (i - 1) * sy)}`;
      const g = size * 0.85;
      return [line(`${d}Z`), line(rectPath(g, g, w - 2 * g, h - 2 * g), t * 0.5)];
    }
    case 'beads': {
      const gap = Math.max(t * 5, u * 0.022);
      const nx = Math.round(w / gap);
      const ny = Math.round(h / gap);
      let d = '';
      for (let i = 0; i <= nx; i++) d += ellipsePath((i * w) / nx, 0, t, t) + ellipsePath((i * w) / nx, h, t, t);
      for (let i = 1; i < ny; i++) d += ellipsePath(0, (i * h) / ny, t, t) + ellipsePath(w, (i * h) / ny, t, t);
      return [{ d, fill: el.color }, line(rectPath(gap, gap, w - 2 * gap, h - 2 * gap), t * 0.5)];
    }
    case 'palace': {
      const g = t * 5;
      return [line(jharokhaPath(w, h), t * 1.4), line(jharokhaPath(w - 2 * g, h - 2 * g, g, g * 1.3), t * 0.6)];
    }
    case 'corners': {
      const k = u * 0.16;
      return [
        line(
          `M${p(0, k)}L0 0L${p(k, 0)}M${p(w - k, 0)}L${p(w, 0)}L${p(w, k)}` +
            `M${p(w, h - k)}L${p(w, h)}L${p(w - k, h)}M${p(k, h)}L${p(0, h)}L${p(0, h - k)}`,
        ),
      ];
    }
    case 'dashes': {
      const gap = Math.max(t * 7, u * 0.024);
      const nx = Math.round(w / gap);
      const ny = Math.round(h / gap);
      let d = '';
      for (let i = 0; i < nx; i++) {
        const a = ((i + 0.2) * w) / nx;
        const b = ((i + 0.8) * w) / nx;
        d += `M${p(a, 0)}L${p(b, 0)}M${p(a, h)}L${p(b, h)}`;
      }
      for (let i = 0; i < ny; i++) {
        const a = ((i + 0.2) * h) / ny;
        const b = ((i + 0.8) * h) / ny;
        d += `M${p(0, a)}L${p(0, b)}M${p(w, a)}L${p(w, b)}`;
      }
      return [line(d)];
    }
    default:
      return [line(rectPath(0, 0, w, h))];
  }
}

/** Strokes are always a flat colour: PDF strokes cannot carry our gradients. */
function strokeColor(fill: BorderElement['color']): string {
  return typeof fill === 'string' ? fill : fill.stops[Math.floor(fill.stops.length / 2)].color;
}
