/* Creating, validating and transforming card documents. No DOM, no Fabric. */
import type {
  Background, BorderElement, CardDocument, CardPage, DecorationElement, DesignElement, FieldDefinition,
  FieldType, Fill, ImageElement, Measures, ShapeElement, TextElement,
} from '@/types';
import { clamp, createId, round } from '@/utils';

export const DPI = 300;
export const MIN_SIDE = 300; // 1 inch
export const MAX_SIDE = 4800; // 16 inches

export const STANDARD_FIELDS: FieldDefinition[] = [
  { key: 'eventName', label: 'Event name', type: 'text', value: '', hint: 'Birthday party' },
  { key: 'personName', label: "Person's name", type: 'text', value: '', hint: 'Who is it for?' },
  { key: 'hostName', label: 'Host name', type: 'text', value: '', hint: 'Who is inviting?' },
  { key: 'eventDate', label: 'Date', type: 'date', value: '' },
  { key: 'eventTime', label: 'Time', type: 'time', value: '' },
  { key: 'venue', label: 'Venue', type: 'text', value: '', hint: 'Name of the place' },
  { key: 'address', label: 'Address', type: 'textarea', value: '', hint: 'Street and city' },
  { key: 'rsvp', label: 'RSVP details', type: 'text', value: '', hint: 'Phone number or email' },
  { key: 'message', label: 'Personal message', type: 'textarea', value: '', hint: 'A line for your guests' },
];

const base = (type: string) => ({
  id: createId(), type, x: 0, y: 0, width: 300, height: 300, angle: 0, opacity: 1, locked: false,
});

const DEFAULTS = {
  text: {
    text: 'Your text', fontFamily: 'Jost', fontSize: 60, bold: false, italic: false, underline: false,
    uppercase: false, align: 'center', fill: '#1F2937', lineHeight: 1.2, letterSpacing: 0,
  },
  image: {
    src: '', mask: 'none', crop: { x: 0, y: 0, width: 1, height: 1 }, borderColor: '#FFFFFF', borderWidth: 0,
  },
  shape: { shape: 'rect', fill: '#C2387A', stroke: '#1F2937', strokeWidth: 0, radius: 0 },
  decoration: { asset: '', colors: {}, flipX: false, flipY: false },
  border: { style: 'line', color: '#C9A45C', thickness: 5 },
} as const;

export const createText = (o: Partial<TextElement> = {}) =>
  ({ ...base('text'), ...DEFAULTS.text, ...o }) as TextElement;
export const createImage = (o: Partial<ImageElement> = {}) =>
  ({ ...base('image'), ...DEFAULTS.image, ...o }) as ImageElement;
export const createShape = (o: Partial<ShapeElement> = {}) =>
  ({ ...base('shape'), ...DEFAULTS.shape, ...o }) as ShapeElement;
export const createDecoration = (o: Partial<DecorationElement> = {}) =>
  ({ ...base('decoration'), ...DEFAULTS.decoration, ...o }) as DecorationElement;
export const createBorder = (o: Partial<BorderElement> = {}) =>
  ({ ...base('border'), ...DEFAULTS.border, ...o }) as BorderElement;

export const normalizeBackground = (bg: Background | string): Background =>
  typeof bg === 'string' ? { fill: bg } : bg;

export const createBlankDocument = (width = 1500, height = 2100): CardDocument => ({
  width,
  height,
  background: { fill: '#FFFFFF' },
  elements: [],
  fields: STANDARD_FIELDS.map((f) => ({ ...f })),
});

/* Pages ------------------------------------------------------------------- */

/** Show the other side of a two-page card. Cards with one page stay as they are. */
export function turnPage(doc: CardDocument): CardDocument {
  if (!doc.otherPage) return doc;
  const { shown, otherPage, background, elements, ...rest } = doc;
  return { ...rest, ...otherPage, otherPage: { background, elements }, ...(shown ? {} : { shown: 2 as const }) };
}

/** The card opened at its first page, as it is stored and exported. */
export const fromPageOne = (doc: CardDocument): CardDocument => (doc.shown ? turnPage(doc) : doc);

/** Each page as a card of its own, in reading order. */
export function pagesOf(doc: CardDocument): CardDocument[] {
  const first = fromPageOne(doc);
  const alone = ({ otherPage: _other, shown: _shown, ...page }: CardDocument): CardDocument => page;
  return first.otherPage ? [alone(first), alone(turnPage(first))] : [first];
}

/** Every element on every page. */
export const allElements = (doc: CardDocument): DesignElement[] =>
  doc.otherPage ? [...doc.elements, ...doc.otherPage.elements] : doc.elements;

/* Validation ------------------------------------------------------------ */

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, fallback: number, min = -20000, max = 20000) =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(v, min, max) : fallback;
const str = (v: unknown, fallback: string, max = 5000) =>
  typeof v === 'string' ? v.slice(0, max) : fallback;
const bool = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback);

/** Hex, rgb(), hsl() or a plain name. Nothing that could break out of markup. */
const COLOR = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl)a?\([\d\s.,%/]+\))$/i;
export const safeColor = (v: unknown, fallback: string) =>
  typeof v === 'string' && COLOR.test(v.trim()) ? v.trim() : fallback;

export function safeFill(v: unknown, fallback: Fill): Fill {
  if (typeof v === 'string') return safeColor(v, typeof fallback === 'string' ? fallback : '#FFFFFF');
  if (isObject(v) && (v.type === 'linear' || v.type === 'radial') && Array.isArray(v.stops) && v.stops.length > 1) {
    return {
      type: v.type,
      angle: num(v.angle, 90, -360, 360),
      stops: v.stops.filter(isObject).slice(0, 12).map((s) => ({
        offset: num(s.offset, 0, 0, 1),
        color: safeColor(s.color, '#FFFFFF'),
      })),
    };
  }
  return fallback;
}

/** Only embedded raster images and files that ship with the site are allowed. */
export const safeImageSource = (v: unknown): string => {
  if (typeof v !== 'string') return '';
  if (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(v)) return v;
  return /^images\/[\w./-]+$/.test(v) && !v.includes('..') ? v : '';
};

function parseHome(raw: unknown): Pick<DesignElement, 'home'> {
  const read = (v: unknown): Measures =>
    Object.fromEntries(MEASURES.filter((k) => isObject(v) && typeof v[k] === 'number' && Number.isFinite(v[k])).map((k) => [k, num((v as Raw)[k], 0)]));
  if (!isObject(raw)) return {};
  const home = { at: read(raw.at), placed: read(raw.placed) };
  return home.at.width > 0 && home.placed.width > 0 ? { home } : {};
}

export function parseElement(raw: unknown): DesignElement | null {
  if (!isObject(raw)) return null;
  const shared = {
    id: str(raw.id, createId(), 64) || createId(),
    x: num(raw.x, 0),
    y: num(raw.y, 0),
    width: num(raw.width, 300, 1),
    height: num(raw.height, 100, 1),
    angle: num(raw.angle, 0, -3600, 3600),
    opacity: num(raw.opacity, 1, 0, 1),
    locked: bool(raw.locked, false),
    ...parseHome(raw.home),
  };
  switch (raw.type) {
    case 'text': {
      const d = DEFAULTS.text;
      const align = raw.align === 'left' || raw.align === 'right' ? raw.align : 'center';
      return {
        ...shared, type: 'text',
        text: str(raw.text, ''),
        fontFamily: str(raw.fontFamily, d.fontFamily, 80).replace(/["'<>&;]/g, ''),
        fontSize: num(raw.fontSize, d.fontSize, 4, 2000),
        bold: bool(raw.bold, false), italic: bool(raw.italic, false),
        underline: bool(raw.underline, false), uppercase: bool(raw.uppercase, false),
        align, fill: safeFill(raw.fill, d.fill),
        lineHeight: num(raw.lineHeight, d.lineHeight, 0.5, 4),
        letterSpacing: num(raw.letterSpacing, 0, -200, 2000),
        ...(typeof raw.maxLines === 'number' ? { maxLines: Math.round(num(raw.maxLines, 1, 1, 50)) } : {}),
      };
    }
    case 'image': {
      const c = isObject(raw.crop) ? raw.crop : {};
      const x = num(c.x, 0, 0, 0.99);
      const y = num(c.y, 0, 0, 0.99);
      const masks = ['rounded', 'circle', 'arch', 'heart'] as const;
      return {
        ...shared, type: 'image',
        src: safeImageSource(raw.src),
        mask: masks.find((m) => m === raw.mask) ?? 'none',
        crop: { x, y, width: num(c.width, 1, 0.01, 1 - x), height: num(c.height, 1, 0.01, 1 - y) },
        borderColor: safeColor(raw.borderColor, '#FFFFFF'),
        borderWidth: num(raw.borderWidth, 0, 0, 300),
      };
    }
    case 'shape':
      return {
        ...shared, type: 'shape',
        shape: str(raw.shape, 'rect', 40),
        fill: safeFill(raw.fill, DEFAULTS.shape.fill),
        stroke: safeColor(raw.stroke, DEFAULTS.shape.stroke),
        strokeWidth: num(raw.strokeWidth, 0, 0, 300),
        radius: num(raw.radius, 0, 0, 3000),
      };
    case 'decoration': {
      const colors: Record<string, Fill> = {};
      if (isObject(raw.colors)) {
        for (const [k, v] of Object.entries(raw.colors).slice(0, 20)) colors[k] = safeFill(v, '#888888');
      }
      return {
        ...shared, type: 'decoration',
        asset: str(raw.asset, '', 60).replace(/[^\w-]/g, ''),
        colors, flipX: bool(raw.flipX, false), flipY: bool(raw.flipY, false),
      };
    }
    case 'border':
      return {
        ...shared, type: 'border',
        style: str(raw.style, 'line', 40),
        color: safeFill(raw.color, DEFAULTS.border.color),
        thickness: num(raw.thickness, 5, 0.5, 100),
      };
    default:
      return null;
  }
}

function parseBackground(raw: unknown): Background {
  if (typeof raw === 'string') return { fill: safeColor(raw, '#FFFFFF') };
  if (!isObject(raw)) return { fill: '#FFFFFF' };
  const bg: Background = { fill: safeFill(raw.fill, '#FFFFFF') };
  if (isObject(raw.pattern)) {
    bg.pattern = {
      id: str(raw.pattern.id, 'dots', 40),
      color: safeColor(raw.pattern.color, '#E5E7EB'),
      scale: num(raw.pattern.scale, 1, 0.2, 5),
      opacity: num(raw.pattern.opacity, 1, 0, 1),
    };
  }
  const image = safeImageSource(raw.image);
  if (image) {
    bg.image = image;
    bg.imageOpacity = num(raw.imageOpacity, 1, 0, 1);
  }
  return bg;
}

function parseFields(raw: unknown): FieldDefinition[] {
  const fields: FieldDefinition[] = [];
  if (Array.isArray(raw)) {
    for (const f of raw.slice(0, 40)) {
      if (!isObject(f) || typeof f.key !== 'string' || !/^[a-zA-Z]\w{0,40}$/.test(f.key)) continue;
      if (fields.some((x) => x.key === f.key)) continue;
      const types: FieldType[] = ['text', 'textarea', 'date', 'time'];
      fields.push({
        key: f.key,
        label: str(f.label, f.key, 60),
        type: types.find((t) => t === f.type) ?? 'text',
        value: str(f.value, '', 1000),
        ...(typeof f.hint === 'string' ? { hint: f.hint.slice(0, 80) } : {}),
      });
    }
  }
  // The standard fields are always on offer, whatever the template defines.
  for (const f of STANDARD_FIELDS) if (!fields.some((x) => x.key === f.key)) fields.push({ ...f });
  return fields;
}

/** Turn untrusted or abbreviated JSON into a complete, safe document. */
export function parseDocument(raw: unknown): CardDocument {
  if (!isObject(raw) || !Array.isArray(raw.elements)) throw new Error('This file is not a Toran Cards design.');
  // Ids are unique across both pages, because the canvas tells elements apart by them.
  const seen = new Set<string>();
  const parsePage = (page: Raw, items: unknown[]): CardPage => {
    const elements: DesignElement[] = [];
    for (const item of items.slice(0, 500)) {
      const el = parseElement(item);
      if (!el) continue;
      if (seen.has(el.id)) el.id = createId();
      seen.add(el.id);
      elements.push(el);
    }
    return { background: parseBackground(page.background), elements };
  };
  const page = parsePage(raw, raw.elements);
  const other = isObject(raw.otherPage) && Array.isArray(raw.otherPage.elements) ? parsePage(raw.otherPage, raw.otherPage.elements) : undefined;
  const side = (v: unknown, fallback: number) => Math.round(num(v, fallback, MIN_SIDE, MAX_SIDE));
  const width = side(raw.width, 1500);
  const height = side(raw.height, 2100);
  const designed = isObject(raw.designed) ? { width: side(raw.designed.width, width), height: side(raw.designed.height, height) } : undefined;
  return fromPageOne({
    width,
    height,
    ...(designed && !sameSize(designed, { width, height }) ? { designed } : {}),
    ...page,
    fields: parseFields(raw.fields),
    ...(other ? { otherPage: other, ...(raw.shown === 2 ? { shown: 2 as const } : {}) } : {}),
  });
}

/* Resizing --------------------------------------------------------------- */

function scaleElement<T extends DesignElement>(el: T, s: number): T {
  const next = { ...el, x: el.x * s, y: el.y * s, width: el.width * s, height: el.height * s };
  if (next.type === 'text') next.fontSize = round(next.fontSize * s, 1);
  if (next.type === 'shape') { next.strokeWidth *= s; next.radius *= s; }
  if (next.type === 'border') next.thickness *= s;
  if (next.type === 'image') next.borderWidth *= s;
  return next;
}

/** How an element should follow one axis when the card changes proportions. */
function follow(start: number, size: number, oldSide: number, newSide: number, s: number, artwork: boolean) {
  const end = oldSide - start - size;
  const near = oldSide * 0.06;
  const offset = (newSide - oldSide * s) / 2;
  if (artwork) {
    if (start <= near && end <= near) return 'both' as const;
    if (start <= near && end > near) return start * s;
    if (end <= near && start > near) return newSide - (end + size) * s;
  }
  return start * s + offset;
}

interface Size { width: number; height: number }
const sameSize = (a: Size, b: Size) => a.width === b.width && a.height === b.height;

const MEASURES = ['x', 'y', 'width', 'height', 'fontSize', 'strokeWidth', 'radius', 'thickness', 'borderWidth'];
const measure = (el: DesignElement): Measures =>
  Object.fromEntries(Object.entries(el).filter((e): e is [string, number] => MEASURES.includes(e[0]) && typeof e[1] === 'number'));

/** A resized element as it is at the designed size, with whatever has been changed on it since. */
function homeOf(el: DesignElement, from: Size, designed: Size): DesignElement {
  const { home, ...bare } = el;
  if (!home) return sameSize(from, designed) ? el : fitElement(el, from, designed, designed);
  const { at, placed } = home;
  // Artwork and text keep their shape, so their own width tells how much they were scaled.
  const s = el.type === 'decoration' || el.type === 'text' ? placed.width / at.width : Math.min(from.width / designed.width, from.height / designed.height);
  const back = Object.entries(measure(el)).map(([k, v]) => {
    const value = k in at && k in placed ? at[k] + (v - placed[k]) / s : v;
    return [k, k === 'x' || k === 'y' ? value : Math.max(value, 0)];
  });
  return { ...bare, ...Object.fromEntries(back) } as DesignElement;
}

/** Move one element between the designed size and another size, in either direction. */
function fitElement(el: DesignElement, from: Size, to: Size, designed: Size): DesignElement {
  const even = (z: Size) => Math.min(z.width / designed.width, z.height / designed.height);
  const s = even(to) / even(from);
  const next = scaleElement(el, s);
  const artwork = el.type !== 'text' && el.angle % 90 === 0;
  const fx = follow(el.x, el.width, from.width, to.width, s, artwork);
  const fy = follow(el.y, el.height, from.height, to.height, s, artwork);
  const stretch = el.type === 'border' || el.type === 'shape' || el.type === 'image';
  if (el.type === 'decoration' && (fx === 'both' || fy === 'both')) {
    // Artwork that spans the card grows evenly until it spans the new card.
    const span = (z: Size) => Math.max(fx === 'both' ? z.width / designed.width : 0, fy === 'both' ? z.height / designed.height : 0, even(z));
    const k = span(to) / span(from);
    next.width = el.width * k;
    next.height = el.height * k;
    const place = (f: number | 'both', start: number, size: number, old: number, side: number) => {
      if (f === 'both') return side / 2 + (start + size / 2 - old / 2) * k;
      const end = old - start - size;
      if (start <= old * 0.06) return start * k;
      if (end <= old * 0.06) return side - (end + size) * k;
      return side / 2 + (start + size / 2 - old / 2) * s - (size * k) / 2;
    };
    next.x = place(fx, el.x, el.width, from.width, to.width) - (fx === 'both' ? next.width / 2 : 0);
    next.y = place(fy, el.y, el.height, from.height, to.height) - (fy === 'both' ? next.height / 2 : 0);
    return next;
  }
  const axis = (f: number | 'both', start: number, size: number, old: number, side: number) => {
    if (f !== 'both') return [f, size * s];
    if (stretch) return [start * s, side - (old - size) * s];
    return [(side - size * s) / 2, size * s];
  };
  [next.x, next.width] = axis(fx, el.x, el.width, from.width, to.width);
  [next.y, next.height] = axis(fy, el.y, el.height, from.height, to.height);
  return next;
}

/**
 * Fit a design to another card size. Nothing is stretched: content is scaled
 * evenly and centred, corner artwork stays in its corner, and borders and full
 * width panels grow to the new edges. The result is always worked out from the
 * size the card was designed at, so going back and forth never wears it down.
 */
export function resizeDocument(doc: CardDocument, width: number, height: number): CardDocument {
  const to = { width: Math.round(clamp(width, MIN_SIDE, MAX_SIDE)), height: Math.round(clamp(height, MIN_SIDE, MAX_SIDE)) };
  if (sameSize(to, doc)) return doc;
  const { designed = { width: doc.width, height: doc.height }, ...rest } = doc;
  const fit = (el: DesignElement) => {
    const home = homeOf(el, doc, designed);
    if (sameSize(to, designed)) return home;
    const next = fitElement(home, designed, to, designed);
    return { ...next, home: { at: measure(home), placed: measure(next) } };
  };
  return {
    ...rest, ...to, elements: doc.elements.map(fit),
    ...(doc.otherPage ? { otherPage: { ...doc.otherPage, elements: doc.otherPage.elements.map(fit) } } : {}),
    ...(sameSize(to, designed) ? {} : { designed }),
  };
}

export const orientationOf = (d: { width: number; height: number }) =>
  d.width === d.height ? 'square' : d.width > d.height ? 'landscape' : 'portrait';
