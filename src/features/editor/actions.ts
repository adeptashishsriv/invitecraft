/* What the side panels do: add things to the card, sensibly sized and placed. */
import { toast } from 'sonner';
import { saveUpload } from '@/services/storageService';
import { loadTemplateDocument } from '@/services/templateService';
import { useEditorStore } from '@/store/editorStore';
import type { CardDocument, DesignElement, PhotoMask, UploadedImage } from '@/types';
import { loadImage, type DecorationSummary } from './assets';
import { createBorder, createDecoration, createImage, createShape, createText } from './document';
import { SHAPES } from './paths';
import { readImageFile } from './uploads';

export interface Point { x: number; y: number }
/** Something being dragged from a panel onto the card. */
export type Draggable =
  | { kind: 'text'; preset: TextPreset }
  | { kind: 'shape'; shape: string }
  | { kind: 'decoration'; id: string; width: number; height: number }
  | { kind: 'border'; style: string }
  | { kind: 'frame'; mask: PhotoMask }
  | { kind: 'upload'; src: string; width: number; height: number };

export const DRAG_TYPE = 'application/x-invitecraft';
export type TextPreset = 'heading' | 'names' | 'body' | 'caps';

const store = () => useEditorStore.getState();
const card = () => store().document;

/** Centre a box on a point, or on the card. */
const place = (width: number, height: number, at?: Point) => {
  const c = at ?? { x: card().width / 2, y: card().height / 2 };
  return { x: c.x - width / 2, y: c.y - height / 2, width, height };
};
const unit = () => Math.min(card().width, card().height);

export function addDraggable(item: Draggable, at?: Point) {
  const u = unit();
  switch (item.kind) {
    case 'text': {
      const presets = {
        heading: { text: 'Add a heading', fontFamily: 'Playfair Display', bold: true, fontSize: u * 0.09 },
        names: { text: 'Your names', fontFamily: 'Great Vibes', fontSize: u * 0.13 },
        body: { text: 'Add a line of text', fontFamily: 'Jost', fontSize: u * 0.036 },
        caps: { text: 'Small capitals', fontFamily: 'Jost', fontSize: u * 0.03, uppercase: true, letterSpacing: 180 },
      } as const;
      const preset = presets[item.preset];
      store().add(createText({ ...preset, ...place(u * 0.8, preset.fontSize * 1.2, at) }));
      break;
    }
    case 'shape': {
      const def = SHAPES.find((s) => s.id === item.shape);
      const width = def?.open ? u * 0.5 : u * 0.35;
      store().add(createShape({
        shape: item.shape, strokeWidth: def?.open ? 5 : 0, stroke: def?.open ? '#C9A45C' : '#12343B',
        ...place(width, width / (def?.aspect ?? 1), at),
      }));
      break;
    }
    case 'decoration': {
      const scale = Math.min((u * (item.width / item.height > 2.2 ? 0.95 : 0.45)) / item.width, (card().height * 0.6) / item.height);
      store().add(createDecoration({ asset: item.id, ...place(item.width * scale, item.height * scale, at) }));
      break;
    }
    case 'border': {
      const inset = u * 0.05;
      store().add(createBorder({ style: item.style, x: inset, y: inset, width: card().width - 2 * inset, height: card().height - 2 * inset }));
      break;
    }
    case 'frame': {
      const width = u * 0.5;
      store().add(createImage({ mask: item.mask, ...place(width, item.mask === 'arch' ? width * 1.3 : width, at) }));
      break;
    }
    case 'upload':
      addPhoto(item, at);
  }
}

export const decorationDrag = (d: DecorationSummary): Draggable => ({ kind: 'decoration', id: d.id, width: d.width, height: d.height });

/** Fill the selected photo frame, or add a new picture. */
export function addPhoto(image: Pick<UploadedImage, 'src' | 'width' | 'height'>, at?: Point) {
  const { selection, document: doc, update } = store();
  const target = at ? undefined : doc.elements.find((e) => e.id === selection[0]);
  const empty = doc.elements.find((e) => e.type === 'image' && !e.src);
  const frame = selection.length === 1 && target?.type === 'image' && !target.locked ? target : at ? undefined : empty;
  if (frame) {
    update([frame.id], { src: image.src, crop: { x: 0, y: 0, width: 1, height: 1 } });
    store().select([frame.id]);
    return;
  }
  const scale = Math.min((unit() * 0.6) / image.width, (unit() * 0.6) / image.height);
  store().add(createImage({ src: image.src, ...place(image.width * scale, image.height * scale, at) }));
}

/** Import picture files, remember them under Uploads, and hand them back. */
export async function importImages(files: Iterable<File>): Promise<UploadedImage[]> {
  const done: UploadedImage[] = [];
  for (const file of files) {
    try {
      const image = await readImageFile(file);
      await loadImage(image.src);
      done.push(image);
      await saveUpload(image).catch(() => toast.warning('The picture is on your card, but this browser had no room to keep it under Uploads.'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'That picture could not be added.');
    }
  }
  if (done.length) window.dispatchEvent(new Event('invitecraft:uploads'));
  return done;
}

/** Switch design but keep the event details already typed in. */
export async function applyTemplate(templateId: string) {
  const next = await loadTemplateDocument(templateId);
  const { document: current, original } = store();
  const before = new Map(original.fields.map((f) => [f.key, f.value]));
  const typed = new Map(current.fields.filter((f) => f.value !== before.get(f.key)).map((f) => [f.key, f.value]));
  const document: CardDocument = { ...next, fields: next.fields.map((f) => ({ ...f, value: typed.get(f.key) ?? f.value })) };
  store().commit(() => document);
  useEditorStore.setState({ templateId, original: next, selection: [] });
}

/** Put an unused event detail on the card as a linked line of text. */
export function addFieldText(key: string) {
  const u = unit();
  store().add(createText({ text: `{{${key}}}`, fontSize: u * 0.036, ...place(u * 0.8, u * 0.045) }));
}

type AlignTarget = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
/** Line elements up with the card. */
export function alignToCard(target: AlignTarget) {
  const { width, height } = card();
  const margin = unit() * 0.06;
  store().update(store().selection, (el: DesignElement) => {
    if (el.locked) return el;
    switch (target) {
      case 'left': return { ...el, x: margin };
      case 'center': return { ...el, x: (width - el.width) / 2 };
      case 'right': return { ...el, x: width - el.width - margin };
      case 'top': return { ...el, y: margin };
      case 'middle': return { ...el, y: (height - el.height) / 2 };
      case 'bottom': return { ...el, y: height - el.height - margin };
    }
  });
}
