/* Development-only page that draws previews with the app's own renderer.
   Driven by scripts/render-previews.mjs. */
import { pagesOf, parseDocument } from '@/features/editor/document';
import { decorationLayers, decorationList, loadDecoration, loadDocumentAssets, loadFont } from '@/features/editor/assets';
import { paintLayers } from '@/features/editor/canvasPaint';
import { clearFontCache, renderToCanvas } from '@/features/editor/fabricObjects';
import { createDecoration } from '@/features/editor/document';
import { ENVELOPE } from '@/features/effects/envelope';
import '@/styles/index.css';
import { chatPicture } from './chat';
import { envelopePicture } from './envelope';
import templateIndex from '@/data/template-index.json';

const templates = import.meta.glob<{ default: unknown }>('/src/data/templates/*.json');

Object.assign(window, {
  templateIds: templateIndex.map((t) => t.id),
  twoPageIds: templateIndex.filter((t) => 'pages' in t).map((t) => t.id),
  decorationIds: decorationList.map((d) => d.id),
  async renderTemplate(id: string, longSide: number, page = 1) {
    const doc = pagesOf(parseDocument((await templates[`/src/data/templates/${id}.json`]()).default))[page - 1];
    await loadDocumentAssets(doc);
    await loadFont('Jost');
    clearFontCache();
    const canvas = renderToCanvas(doc, longSide / Math.max(doc.width, doc.height), { placeholders: true });
    return canvas.toDataURL('image/webp', 0.86);
  },
  renderChat: async (id: string) => chatPicture(id, parseDocument((await templates[`/src/data/templates/${id}.json`]()).default)),
  async renderDecoration(id: string, box: number) {
    await loadDecoration(id);
    const el = createDecoration({ asset: id });
    const art = decorationLayers(el);
    const s = Math.min(box / art.width, box / art.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(art.width * s);
    canvas.height = Math.ceil(art.height * s);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(s, s);
    paintLayers(ctx, art.layers, art.width, art.height);
    return canvas.toDataURL('image/webp', 0.85);
  },
  envelopeIds: Object.keys(ENVELOPE),
  renderEnvelope: (effect: keyof typeof ENVELOPE) => envelopePicture(effect),
  ready: true,
});
