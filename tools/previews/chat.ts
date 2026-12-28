/* The picture that chat apps show with a link to a card made from a template: the design
   with "You have a card" in place of its sample names and dates. */
import { loadDocumentAssets, loadFont } from '@/features/editor/assets';
import { paintPlaceholder } from '@/features/editor/canvasPaint';
import { pagesOf } from '@/features/editor/document';
import { clearFontCache, renderToCanvas } from '@/features/editor/fabricObjects';
import type { CardDocument, DesignElement, TextElement } from '@/types';

const WORDS = 'You have a card';
const WIDTH = 1200;
const HEIGHT = 630;

/** An empty frame without its instructions. */
function landscape(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  paintPlaceholder(canvas.getContext('2d')!, canvas.width, canvas.height, '');
  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Where the words go when the middle of the card, at the height of the title, is taken by artwork:
 * left edge, width and middle as parts of the card, then the number of lines.
 */
const PLACES: Record<string, [left: number, width: number, middle?: number, lines?: 1 | 2]> = {
  'birthday-002': [0.07, 0.6, 0.2, 2], 'birthday-003': [0.25, 0.5], 'birthday-006': [0.47, 0.46, 0.4, 2],
  'christmas-003': [0.06, 0.62, 0.17, 2], 'christmas-004': [0.13, 0.74, 0.76], 'christmas-005': [0.22, 0.5, 0.38, 2],
  'corporate-002': [0.05, 0.6], 'corporate-005': [0.06, 0.52, 0.24, 2], 'corporate-007': [0.07, 0.54, 0.24, 2], 'corporate-009': [0.06, 0.6, 0.2, 2],
  'corporate-011': [0.07, 0.4, 0.24, 2], 'corporate-013': [0.05, 0.37, 0.4, 2], 'corporate-014': [0.06, 0.66],
  'engagement-002': [0.22, 0.56, 0.45, 2], 'engagement-004': [0.25, 0.5, 0.5, 2],
  'haldi-001': [0.2, 0.6, 0.36, 2], 'haldi-002': [0.22, 0.56, 0.27], 'housewarming-002': [0.2, 0.6], 'housewarming-003': [0.07, 0.6],
  'mehndi-001': [0.2, 0.6, 0.66, 2],
  'new-year-008': [0.07, 0.56, 0.36, 2], 'new-year-012': [0.23, 0.54, 0.4, 2], 'new-year-014': [0.07, 0.62], 'new-year-016': [0.1, 0.8, 0.83],
  'new-year-020': [0.15, 0.7, 0.83], 'new-year-029': [0.18, 0.64, 0.6], 'new-year-032': [0.2, 0.6, 0.48, 2], 'new-year-034': [0.09, 0.62],
  'party-001': [0.24, 0.52, 0.4, 2], 'reception-002': [0.18, 0.64, 0.5, 2], 'religious-002': [0.26, 0.48, 0.38, 2], 'retirement-002': [0.07, 0.56, 0.17, 2],
  'sangeet-002': [0.2, 0.6, 0.42, 2], 'school-002': [0.12, 0.76, 0.86], 'school-005': [0.18, 0.64], 'wedding-006': [0.13, 0.74, 0.7],
  'wedding-007': [0.13, 0.22, 0.5, 2], 'wedding-008': [0.345, 0.31, 0.86], 'wedding-009': [0.48, 0.46, 0.45, 2], 'wedding-010': [0.2, 0.6, 0.62],
};

const inside = (t: DesignElement, box: DesignElement) => {
  const x = t.x + t.width / 2;
  const y = t.y + t.height / 2;
  return x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height;
};

export async function chatPicture(id: string, whole: CardDocument) {
  const doc = pagesOf(whole)[0];
  await loadDocumentAssets(doc);
  const texts = doc.elements.filter((e): e is TextElement => e.type === 'text');
  const bySize = [...texts].sort((a, b) => b.fontSize - a.fontSize);
  const title = bySize.find((e) => e.text.includes('eventName')) ?? bySize[0];

  const c = document.createElement('canvas').getContext('2d')!;
  await loadFont(title.fontFamily);
  const [left, width, place, lines = 1] = PLACES[id] ?? [0.12, 0.76];
  const text = lines === 2 ? 'You have\na card' : WORDS;
  const longest = lines === 2 ? 'You have' : WORDS;
  const words = title.uppercase ? longest.toUpperCase() : longest;
  c.font = `${title.italic ? 'italic ' : ''}${title.bold ? 700 : 400} 100px "${title.fontFamily}"`;
  const fontSize = Math.min((doc.width * width * 100) / c.measureText(words).width, doc.height * 0.13);
  const middle = place ? place * doc.height : title.y + title.height / 2;
  const height = fontSize * 1.16 * lines;
  const flyer = id.startsWith('corporate');

  const elements = doc.elements.flatMap((e): DesignElement[] => {
    if (e === title) {
      return [{ ...title, text, x: (left - 0.05) * doc.width, width: (width + 0.1) * doc.width, y: middle - height / 2, height, fontSize, align: 'center', letterSpacing: 0, lineHeight: 1.16, maxLines: lines, angle: 0 }];
    }
    if (e.type === 'text') return [];
    // Panels, bars and lines that only served the words. Those with a gradient are artwork.
    const panel = e.type === 'shape' && ['rounded', 'ribbon', 'burst', 'rect'].includes(e.shape) && e.width < doc.width && e.height < doc.height && typeof e.fill === 'string';
    if (panel && !inside(title, e) && texts.some((t) => inside(t, e))) return [];
    if (flyer && (e.type === 'shape' ? e.shape === 'line' || Math.min(e.width, e.height) < 200 && e.width < doc.width : e.type === 'decoration' && Math.max(e.width, e.height) < 170)) return [];
    return [e.type === 'image' && !e.src ? { ...e, src: landscape(e.width, e.height) } : e];
  });
  const picture = { ...doc, elements };
  await loadDocumentAssets(picture);
  clearFontCache();
  const card = renderToCanvas(picture, 1050 / Math.max(doc.width, doc.height));
  return frame(card).toDataURL('image/jpeg', 0.82);
}

/** The whole card on its own colours, blurred. WhatsApp often keeps only the square in the middle. */
function frame(card: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  const small = document.createElement('canvas');
  small.width = 12;
  small.height = 6;
  const strip = Math.min(card.height, (card.width * HEIGHT) / WIDTH);
  small.getContext('2d')!.drawImage(card, 0, (card.height - strip) / 2, card.width, strip, 0, 0, 12, 6);
  c.drawImage(small, 0.5, 0.5, 11, 5, 0, 0, WIDTH, HEIGHT);
  c.fillStyle = 'rgb(18 52 59 / 0.22)';
  c.fillRect(0, 0, WIDTH, HEIGHT);
  const scale = Math.min((HEIGHT - 30) / card.height, (HEIGHT - 30) / card.width);
  const width = card.width * scale;
  const height = card.height * scale;
  c.shadowColor = 'rgb(10 25 40 / 0.45)';
  c.shadowBlur = 36;
  c.shadowOffsetY = 10;
  c.drawImage(card, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
  return canvas;
}
