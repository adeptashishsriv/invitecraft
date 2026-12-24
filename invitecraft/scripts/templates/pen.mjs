/* Tiny drawing kit used to author InviteCraft's original artwork.
   Paths use absolute M, L, C and Z only, so they are easy to transform. */

const r1 = (n) => String(Math.round(n * 10) / 10);
const K = 0.5523;

export const seeded = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* Matrices are [a, b, c, d, e, f] as in SVG. */
export const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
/** Move to x, y; rotate by deg; scale. */
export const at = (x, y, deg = 0, sx = 1, sy = sx) => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c * sx, s * sx, -s * sy, c * sy, x, y];
};

export const move = (d, m) => {
  if (!m) return d;
  return d.replace(/([MLC])([^MLCZ]*)/g, (_, cmd, args) => {
    const v = args.match(/-?\d*\.?\d+(?:e-?\d+)?/g).map(Number);
    const out = [];
    for (let i = 0; i < v.length; i += 2) {
      out.push(r1(m[0] * v[i] + m[2] * v[i + 1] + m[4]), r1(m[1] * v[i] + m[3] * v[i + 1] + m[5]));
    }
    return cmd + out.join(' ');
  });
};

export const M = (...v) => `M${v.map(r1).join(' ')}`;
export const L = (...v) => `L${v.map(r1).join(' ')}`;
export const C = (...v) => `C${v.map(r1).join(' ')}`;
export const poly = (...v) => {
  let d = M(v[0], v[1]);
  for (let i = 2; i < v.length; i += 2) d += L(v[i], v[i + 1]);
  return `${d}Z`;
};
export const line = (...v) => poly(...v).slice(0, -1);
export const circle = (x, y, rx, ry = rx) =>
  M(x - rx, y) + C(x - rx, y - ry * K, x - rx * K, y - ry, x, y - ry) +
  C(x + rx * K, y - ry, x + rx, y - ry * K, x + rx, y) +
  C(x + rx, y + ry * K, x + rx * K, y + ry, x, y + ry) +
  C(x - rx * K, y + ry, x - rx, y + ry * K, x - rx, y) + 'Z';
export const rect = (x, y, w, h, r = 0) => {
  const q = Math.min(r, w / 2, h / 2);
  if (!q) return poly(x, y, x + w, y, x + w, y + h, x, y + h);
  const c = q * (1 - K);
  return M(x + q, y) + L(x + w - q, y) + C(x + w - c, y, x + w, y + c, x + w, y + q) +
    L(x + w, y + h - q) + C(x + w, y + h - c, x + w - c, y + h, x + w - q, y + h) +
    L(x + q, y + h) + C(x + c, y + h, x, y + h - c, x, y + h - q) + L(x, y + q) +
    C(x, y + c, x + c, y, x + q, y) + 'Z';
};
/** Leaf or pointed petal growing from 0,0 up to 0,-len. */
export const leaf = (len, w, belly = 0.45) =>
  M(0, 0) + C(-w * 0.9, -len * belly * 0.6, -w * 0.62, -len * (belly + 0.32), 0, -len) +
  C(w * 0.62, -len * (belly + 0.32), w * 0.9, -len * belly * 0.6, 0, 0) + 'Z';
/** Rounded petal, widest near the tip. */
export const petal = (len, w) =>
  M(0, 0) + C(-w * 0.35, -len * 0.3, -w * 0.75, -len * 0.62, -w * 0.5, -len * 0.86) +
  C(-w * 0.3, -len * 1.05, w * 0.3, -len * 1.05, w * 0.5, -len * 0.86) +
  C(w * 0.75, -len * 0.62, w * 0.35, -len * 0.3, 0, 0) + 'Z';
/** Heart-tipped petal. */
export const notchPetal = (len, w) =>
  M(0, 0) + C(-w * 0.4, -len * 0.25, -w * 0.8, -len * 0.7, -w * 0.42, -len * 0.97) +
  C(-w * 0.2, -len * 1.06, -w * 0.05, -len * 0.98, 0, -len * 0.86) +
  C(w * 0.05, -len * 0.98, w * 0.2, -len * 1.06, w * 0.42, -len * 0.97) +
  C(w * 0.8, -len * 0.7, w * 0.4, -len * 0.25, 0, 0) + 'Z';
/** Smooth open curve through points (Catmull-Rom). */
export const curve = (pts, closed = false) => {
  const n = pts.length;
  const q = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = M(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += C(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  return closed ? `${d}Z` : d;
};
/** Point and heading (deg) at t on a cubic. */
export const cubicAt = (b, t) => {
  const u = 1 - t;
  const f = (i) => u ** 3 * b[i] + 3 * u * u * t * b[i + 2] + 3 * u * t * t * b[i + 4] + t ** 3 * b[i + 6];
  const g = (i) => 3 * u * u * (b[i + 2] - b[i]) + 6 * u * t * (b[i + 4] - b[i + 2]) + 3 * t * t * (b[i + 6] - b[i + 4]);
  return [f(0), f(1), (Math.atan2(g(1), g(0)) * 180) / Math.PI];
};

/** Collects painted layers; `with` nests a transform. */
export class Pen {
  layers = [];
  m = null;
  with(m, fn) {
    const old = this.m;
    this.m = old ? mul(old, m) : m;
    fn(this);
    this.m = old;
    return this;
  }
  fill(d, fill, opacity) {
    this.push({ d: move(d, this.m), fill, ...(opacity ? { opacity } : {}) });
    return this;
  }
  stroke(d, stroke, strokeWidth, opacity) {
    const k = this.m ? Math.sqrt(Math.abs(this.m[0] * this.m[3] - this.m[1] * this.m[2])) : 1;
    this.push({ d: move(d, this.m), stroke, strokeWidth: Math.round(strokeWidth * k * 10) / 10, ...(opacity ? { opacity } : {}) });
    return this;
  }
  push(layer) {
    // Join runs of identical strokes: they can never punch holes in each other.
    const last = this.layers.at(-1);
    if (last && layer.stroke && !layer.fill && !last.fill && !layer.opacity && !last.opacity &&
      last.stroke === layer.stroke && last.strokeWidth === layer.strokeWidth) last.d += layer.d;
    else this.layers.push(layer);
  }
  ring(count, fn, start = 0) {
    for (let i = 0; i < count; i++) this.with(at(0, 0, start + (i * 360) / count), () => fn(i));
    return this;
  }
}
