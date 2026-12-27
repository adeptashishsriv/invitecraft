/* The small "Made with torancards.com" line that people can leave on a download or switch off. */
import type { CardDocument, DesignElement } from '@/types';
import { loadDocumentAssets } from '@/features/editor/assets';
import { createShape, createText, fromPageOne, pagesOf, turnPage } from '@/features/editor/document';

export const SITE_LINK_ID = 'site-link';
export const SITE_LINK_TEXT = 'Made with torancards.com';
export const SITE_LINK_URL = 'https://www.torancards.com/';

export interface Box { x: number; y: number; width: number; height: number }
export interface Pixels { data: ArrayLike<number>; width: number; height: number }

/** The smallest upright box around an element, with room for its rotation. */
function around({ x, y, width, height, angle }: Box & { angle: number }): Box {
  const a = (angle * Math.PI) / 180;
  const w = Math.abs(width * Math.cos(a)) + Math.abs(height * Math.sin(a));
  const h = Math.abs(width * Math.sin(a)) + Math.abs(height * Math.cos(a));
  return { x: x + (width - w) / 2, y: y + (height - h) / 2, width: w, height: h };
}
const overlap = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

const linear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]: number[]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
export const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** The usual colour inside a box, and the share of the box that looks different from it. */
export function survey(pixels: Pixels, box: Box): { color: number[]; busy: number } {
  const x0 = Math.max(0, Math.floor(box.x));
  const y0 = Math.max(0, Math.floor(box.y));
  const x1 = Math.min(pixels.width, Math.ceil(box.x + box.width));
  const y1 = Math.min(pixels.height, Math.ceil(box.y + box.height));
  const channels: number[][] = [[], [], []];
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) for (let c = 0; c < 3; c++) channels[c].push(pixels.data[(y * pixels.width + x) * 4 + c]);
  }
  const count = channels[0].length;
  if (!count) return { color: [255, 255, 255], busy: 1 };
  const color = channels.map((v) => [...v].sort((a, b) => a - b)[count >> 1]);
  let different = 0;
  for (let i = 0; i < count; i++) if (channels.reduce((sum, v, c) => sum + Math.abs(v[i] - color[c]), 0) > 60) different++;
  return { color, busy: different / count };
}

export interface Spot extends Box { color: number[]; busy: number }

/** The calmest place near the bottom edge, away from photos where possible. Centred and low wins a tie. Null when every place would cover wording. */
export function findSpot(pixels: Pixels, size: { width: number; height: number }, card: { width: number; height: number }, words: Box[], photos: Box[]): Spot | null {
  const k = pixels.width / card.width;
  const edge = Math.min(card.width, card.height) * 0.02;
  const room = card.width - 2 * edge - size.width;
  let best: { cost: number; spot: Spot } | undefined;
  for (let row = 0; row < 12; row++) {
    const y = card.height - edge - size.height - row * size.height * 0.35;
    for (let column = 0; column <= 8; column++) {
      const box = { x: edge + (room * column) / 8, y, ...size };
      if (words.some((b) => overlap(box, b))) continue;
      const seen = survey(pixels, { x: box.x * k, y: box.y * k, width: box.width * k, height: box.height * k });
      const cost = seen.busy + row * 0.006 + Math.abs(column - 4) * 0.008 + (photos.some((b) => overlap(box, b)) ? 10 : 0);
      if (!best || cost < best.cost) best = { cost, spot: { ...box, ...seen } };
    }
  }
  return best?.spot ?? null;
}

const DARK = [31, 41, 55];
const WHITE = [255, 255, 255];
const hex = (c: number[]) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;

/** Add the line to the last page, in a colour that can be read there. A card with no free place stays as it is. */
export async function addSiteLink(source: CardDocument): Promise<CardDocument> {
  const doc = fromPageOne(source);
  const page = pagesOf(doc).at(-1)!;
  const fontSize = Math.min(page.width, page.height) * 0.0185;
  const line = createText({ id: SITE_LINK_ID, text: SITE_LINK_TEXT, fontFamily: 'Jost', fontSize, lineHeight: 1.2, maxLines: 1 });
  await loadDocumentAssets({ ...doc, elements: [...doc.elements, line] });
  const { clearFontCache, renderToCanvas, TextObject } = await import('@/features/editor/fabricObjects');
  clearFontCache();

  const measured = new TextObject({ ...line, width: page.width }, []);
  const pad = fontSize * 0.45;
  const size = { width: measured.getLineWidth(0) * 1.02 + 2 * pad, height: measured.height + pad };
  const words = page.elements.flatMap((el) => {
    if (el.type !== 'text') return [];
    const text = new TextObject(el, page.fields);
    if (!text.text.trim()) return [];
    // Turned text turns around the centre of its whole box, so only level text is taken line by line.
    if (el.angle) return [around({ ...el, height: text.height })];
    return text.getLayout().map((r) => ({ x: el.x + r.x, y: el.y + r.baseline - text.fontSize * 0.85, width: r.width, height: text.fontSize * 1.15 }));
  });
  const photos = page.elements.filter((el) => el.type === 'image').map(around);

  const canvas = renderToCanvas(page, Math.min(1, 600 / page.width));
  const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
  const spot = findSpot(pixels, size, page, words, photos);
  if (!spot) return source; // The words on the card matter more than our link.

  // On busy artwork the line gets a small plate of its own.
  const plate = spot.busy > 0.04;
  const ink = contrast(DARK, spot.color) >= contrast(WHITE, spot.color) ? DARK : WHITE;
  const added: DesignElement[] = [
    ...(plate ? [createShape({ id: `${SITE_LINK_ID}-plate`, shape: 'rounded', x: spot.x, y: spot.y, width: spot.width, height: spot.height, radius: spot.height / 2, fill: hex(ink === DARK ? WHITE : DARK), opacity: 0.88 })] : []),
    { ...line, x: spot.x + pad, y: spot.y + (spot.height - measured.height) / 2, width: spot.width - 2 * pad, fill: hex(ink) },
  ];
  if (!doc.otherPage) return { ...doc, elements: [...doc.elements, ...added] };
  const back = turnPage(doc);
  return turnPage({ ...back, elements: [...back.elements, ...added] });
}

/** Where the line sits on a page, or undefined. */
export const siteLinkOn = (page: CardDocument) => page.elements.find((el) => el.id === SITE_LINK_ID);
