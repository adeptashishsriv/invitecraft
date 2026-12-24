import type { CardDocument, FieldDefinition } from '@/types';
import { getImage, loadDocumentAssets } from '@/features/editor/assets';
import { photoSource } from '@/features/editor/canvasPaint';
import { DPI } from '@/features/editor/document';
import { setJpegDpi, setPngDpi } from '@/features/exports/imageMetadata';
import { slugify } from '@/utils';

export type ExportFormat = 'pdf' | 'png' | 'jpg' | 'svg';
export type RasterQuality = 'standard' | 'high';

export const RASTER_DPI: Record<RasterQuality, number> = { standard: 150, high: DPI };

export interface ExportOptions {
  format: ExportFormat;
  /** PNG and JPG only. */
  quality?: RasterQuality;
  /** PDF only: 3 mm bleed and crop marks for a print shop. */
  bleed?: boolean;
}

const BLEED = Math.round((3 / 25.4) * DPI);
const SLUG = 75;

/** Render a card to a file. Runs entirely in the browser. */
export async function exportDocument(doc: CardDocument, options: ExportOptions): Promise<Blob> {
  await loadDocumentAssets(doc);
  switch (options.format) {
    case 'svg': {
      const { renderSvg } = await import('@/features/exports/svgRenderer');
      return new Blob([await renderSvg(doc)], { type: 'image/svg+xml' });
    }
    case 'pdf':
      return exportPdf(doc, options.bleed ?? false);
    default:
      return exportRaster(doc, options.format, RASTER_DPI[options.quality ?? 'high']);
  }
}

async function exportRaster(doc: CardDocument, format: 'png' | 'jpg', dpi: number): Promise<Blob> {
  const { renderToCanvas, clearFontCache } = await import('@/features/editor/fabricObjects');
  clearFontCache();
  const canvas = renderToCanvas(doc, dpi / DPI);
  const type = format === 'png' ? 'image/png' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.95));
  if (!blob) throw new Error('This device ran out of memory for such a large picture. Try Standard quality or PDF.');
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return new Blob([format === 'png' ? setPngDpi(bytes, dpi) : setJpegDpi(bytes, dpi)], { type });
}

async function exportPdf(doc: CardDocument, bleed: boolean): Promise<Blob> {
  const [{ jsPDF }, { svg2pdf }, { renderSvg }] = await Promise.all([
    import('jspdf'),
    import('svg2pdf.js'),
    import('@/features/exports/svgRenderer'),
  ]);
  const margin = bleed ? BLEED + SLUG : 0;
  const markup = await renderSvg(doc, bleed ? { bleed: BLEED, slug: SLUG } : {});
  const svg = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
  const width = ((doc.width + 2 * margin) / DPI) * 72;
  const height = ((doc.height + 2 * margin) / DPI) * 72;
  const pdf = new jsPDF({
    unit: 'pt',
    format: [width, height],
    orientation: width > height ? 'landscape' : 'portrait',
    compress: true,
    putOnlyUsedFonts: true, // text is outlined, so no fonts should be listed
  });
  pdf.setProperties({ title: 'Invitation', creator: 'InviteCraft' });
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden';
  host.append(svg);
  document.body.append(host);
  try {
    await svg2pdf(svg, pdf, { x: 0, y: 0, width, height });
  } finally {
    host.remove();
  }
  return pdf.output('blob');
}

/** Photos that will print below 150 DPI at their current size. */
export function lowResolutionPhotos(doc: CardDocument): number {
  return doc.elements.filter((el) => {
    if (el.type !== 'image' || !el.src) return false;
    const img = getImage(el.src);
    return img ? (photoSource(el, img).width / el.width) * DPI < 150 : false;
  }).length;
}

export const emptyPhotoFrames = (doc: CardDocument) =>
  doc.elements.filter((el) => el.type === 'image' && !el.src).length;

const NAME_KEYS = ['personName', 'babyName', 'groomName', 'brideName', 'partnerOne', 'partnerTwo', 'family', 'company'];

/** For example "wedding-invitation-rahul-priya.pdf". */
export function exportFileName(category: string | undefined, fields: FieldDefinition[], fallback: string, format: string): string {
  const names = NAME_KEYS.map((k) => fields.find((f) => f.key === k)?.value.trim()).filter(Boolean).slice(0, 2);
  const who = names.length ? names.join(' ') : fallback;
  const stem = slugify([category, 'invitation', who].filter(Boolean).join(' '));
  return `${stem || 'invitation'}.${format}`;
}
