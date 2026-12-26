/* Loads artwork and fonts on demand, then keeps them for synchronous drawing. */
import decorationIndex from '@/data/decorations/index.json';
import fontsJson from '@/data/fonts.json';
import patternsJson from '@/data/patterns.json';
import type {
  ArtLayer, CardDocument, Decoration, DecorationElement, Fill, FontDefinition, PaintLayer, PatternDefinition,
} from '@/types';
import { allElements } from '@/features/editor/document';
import { assetUrl } from '@/utils';

export type DecorationSummary = Omit<Decoration, 'layers'>;

export const decorationList = decorationIndex as unknown as DecorationSummary[];
export const patterns = patternsJson as PatternDefinition[];
export const fonts = fontsJson as FontDefinition[];

const loaders = import.meta.glob<{ default: Decoration }>([
  '/src/data/decorations/*.json',
  '!/src/data/decorations/index.json',
]);
const decorations = new Map<string, Decoration>();

export const getDecoration = (id: string) => decorations.get(id);
export const getPattern = (id: string) => patterns.find((p) => p.id === id);
export const getFont = (family: string) => fonts.find((f) => f.family === family);

export async function loadDecoration(id: string): Promise<Decoration | undefined> {
  if (!decorations.has(id)) {
    const load = loaders[`/src/data/decorations/${id}.json`];
    if (!load) return undefined;
    decorations.set(id, (await load()).default);
  }
  return decorations.get(id);
}

/* Fonts ------------------------------------------------------------------ */

/** The face that really exists for a family. We never fake bold or italic. */
export function faceKey(family: string, bold: boolean, italic: boolean): string {
  const faces = getFont(family)?.faces ?? [];
  const wanted = `${bold ? '700' : '400'}${italic ? 'i' : ''}`;
  return faces.includes(wanted) ? wanted : '400';
}

export const supportsStyle = (family: string, style: 'bold' | 'italic') =>
  (getFont(family)?.faces ?? []).some((f) => (style === 'bold' ? f.startsWith('700') : f.endsWith('i')));

export const fontFileUrl = (family: string, face: string, ext: 'woff2' | 'ttf') =>
  assetUrl(`fonts/${getFont(family)?.slug ?? 'jost'}-${face}.${ext}`);

const fontLoads = new Map<string, Promise<void>>();

export function loadFont(family: string, bold = false, italic = false): Promise<void> {
  if (!getFont(family)) return Promise.resolve();
  const face = faceKey(family, bold, italic);
  const key = `${family}|${face}`;
  let load = fontLoads.get(key);
  if (!load) {
    const font = new FontFace(family, `url("${fontFileUrl(family, face, 'woff2')}") format("woff2")`, {
      weight: face.slice(0, 3),
      style: face.endsWith('i') ? 'italic' : 'normal',
    });
    load = font.load().then(
      () => { document.fonts.add(font); },
      (error: unknown) => {
        fontLoads.delete(key);
        throw new Error(`The font "${family}" could not be loaded.`, { cause: error });
      },
    );
    fontLoads.set(key, load);
  }
  return load;
}

/** Everything a document needs before it can be drawn correctly. */
export async function loadDocumentAssets(doc: CardDocument): Promise<void> {
  const jobs: Promise<unknown>[] = [];
  for (const el of allElements(doc)) {
    if (el.type === 'decoration') jobs.push(loadDecoration(el.asset));
    if (el.type === 'text') jobs.push(loadFont(el.fontFamily, el.bold, el.italic));
    if (el.type === 'image' && el.src) jobs.push(loadImage(el.src));
  }
  for (const image of [doc.background.image, doc.otherPage?.background.image]) if (image) jobs.push(loadImage(image));
  await Promise.all(jobs);
}

/* Images ----------------------------------------------------------------- */

const images = new Map<string, HTMLImageElement>();

export const getImage = (src: string) => images.get(src);

export async function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = images.get(src);
  if (cached) return cached;
  const img = new Image();
  img.src = src.startsWith('data:') ? src : assetUrl(src);
  try {
    await img.decode();
  } catch (error) {
    throw new Error('One of the pictures could not be read.', { cause: error });
  }
  images.set(src, img);
  return img;
}

/* Colours ------------------------------------------------------------------ */

const paint = (value: string | undefined, colors: Record<string, Fill>): Fill | undefined =>
  value === undefined ? undefined : (colors[value] ?? value);

export const flatColor = (fill: Fill): string =>
  typeof fill === 'string' ? fill : fill.stops[Math.floor(fill.stops.length / 2)].color;

export function colorLayers(layers: ArtLayer[], colors: Record<string, Fill>): PaintLayer[] {
  return layers.map((l) => {
    const stroke = paint(l.stroke, colors);
    return { ...l, fill: paint(l.fill, colors), stroke: stroke && flatColor(stroke) };
  });
}

export function decorationLayers(el: DecorationElement): { layers: PaintLayer[]; width: number; height: number } {
  const art = decorations.get(el.asset);
  if (!art) return { layers: [], width: 100, height: 100 };
  return { layers: colorLayers(art.layers, { ...art.colors, ...el.colors }), width: art.width, height: art.height };
}
