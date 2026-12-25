/* Firestore documents hold at most 1 MiB, but a design with photos can be larger.
   Designs are therefore compressed and stored in parts. */
import { parseDocument } from '@/features/editor/document';
import type { SavedDesign } from '@/types';
import { AccountError } from './types';

export const PART_BYTES = 900_000;
/** About ten large photos after compression. Mirrored in firestore.rules. */
export const MAX_PARTS = 12;

const through = async (data: BodyInit, stream: ReadableWritablePair<Uint8Array<ArrayBuffer>, BufferSource>) =>
  new Uint8Array(await new Response(new Response(data).body!.pipeThrough(stream)).arrayBuffer());

export async function packDesign(design: SavedDesign): Promise<Uint8Array[]> {
  const { name, templateId, createdAt, updatedAt, thumbnail, document } = design;
  const bytes = await through(JSON.stringify({ name, templateId, createdAt, updatedAt, thumbnail, document }), new CompressionStream('gzip'));
  const parts: Uint8Array[] = [];
  for (let i = 0; i < bytes.length; i += PART_BYTES) parts.push(bytes.slice(i, i + PART_BYTES));
  if (parts.length > MAX_PARTS) {
    throw new AccountError('refused', `“${name}” has too many large photos for your account. It is still saved in this browser.`);
  }
  return parts;
}

/** Rebuild a design, checking it as carefully as an imported file. */
export async function unpackDesign(id: string, ownerId: string, version: string, parts: Uint8Array[]): Promise<SavedDesign> {
  const packed = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    packed.set(part, at);
    at += part.length;
  }
  const bytes = await through(packed, new DecompressionStream('gzip'));
  const raw = JSON.parse(new TextDecoder().decode(bytes)) as Partial<Record<keyof SavedDesign, unknown>>;
  const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Date.now());
  const updatedAt = time(raw.updatedAt);
  return {
    id,
    ownerId,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.slice(0, 100) : 'Untitled invitation',
    templateId: typeof raw.templateId === 'string' ? raw.templateId.slice(0, 80) : null,
    createdAt: time(raw.createdAt),
    updatedAt,
    thumbnail: typeof raw.thumbnail === 'string' && raw.thumbnail.startsWith('data:image/') ? raw.thumbnail : '',
    document: parseDocument(raw.document),
    sync: { version, updatedAt },
  };
}
