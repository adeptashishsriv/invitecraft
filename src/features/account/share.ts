/* Share links. A link shows pictures of the card as it was when the link was made
   or last updated, never the design itself.

   Guests read the pictures over plain HTTPS, so they download nothing from
   Firebase but the card. */
import { accountsEnabled, site } from '@/data/site';
import type { Effect } from '@/features/effects/effects';
import { getTemplate } from '@/services/templateService';
import { getDesign, claimDesigns } from '@/services/storageService';
import { useAccountStore } from '@/store/accountStore';
import type { CardDocument } from '@/types';
import { loadBackend } from './backend';
import { AccountError, type AccountBackend, type SharedLink } from './types';

/** Largest picture of one page. Mirrored in firestore.rules. Two fit in one document. */
export const MAX_PICTURE_BYTES = 400_000;
const LONG_SIDE = 1500;
/** Tried in order until the picture is small enough. */
const ATTEMPTS = [[1, 0.86], [1, 0.74], [0.85, 0.7], [0.7, 0.65], [0.5, 0.6]] as const;

/** 122 random bits: nobody finds a card by guessing. */
export const newShareId = () => crypto.randomUUID().replaceAll('-', '');
export const isShareId = (id: string) => /^[0-9a-f]{32}$/.test(id);
/**
 * Every template has a page of its own, so that chat apps show its design: /card/wedding-001/#id-petals.
 * They show an envelope for a card without a template, in the colours of the effect: /card/petals/#id.
 * The id follows a #, which browsers do not send to servers or to other sites.
 */
export function shareAddress(id: string, effect: Effect = 'none', templateId: string | null = null) {
  const pages = `${window.location.origin}${import.meta.env.BASE_URL}card/`;
  if (getTemplate(templateId)) return `${pages}${templateId}/#${id}${effect === 'none' ? '' : `-${effect}`}`;
  return `${pages}${effect === 'none' ? '' : `${effect}/`}#${id}`;
}

/** A JPEG of every page. */
export async function sharePictures(doc: CardDocument): Promise<Uint8Array[]> {
  const [{ loadDocumentAssets }, { pagesOf }, { clearFontCache, renderToCanvas }] = await Promise.all([
    import('@/features/editor/assets'), import('@/features/editor/document'), import('@/features/editor/fabricObjects'),
  ]);
  await loadDocumentAssets(doc);
  clearFontCache();
  const pictures: Uint8Array[] = [];
  for (const page of pagesOf(doc)) {
    let picture: Blob | null = null;
    for (const [size, quality] of ATTEMPTS) {
      const canvas = renderToCanvas(page, (LONG_SIDE * size) / Math.max(page.width, page.height));
      picture = await new Promise<Blob | null>((resolve) => { canvas.toBlob(resolve, 'image/jpeg', quality); });
      if (picture && picture.size <= MAX_PICTURE_BYTES) break;
    }
    if (!picture || picture.size > MAX_PICTURE_BYTES) throw new AccountError('refused', 'A picture of this card could not be made. Try again with fewer photos.');
    pictures.push(new Uint8Array(await picture.arrayBuffer()));
  }
  return pictures;
}

/** After a reload the session has to be checked before the first request. */
async function backendFor(userId: string): Promise<AccountBackend> {
  const backend = await loadBackend();
  if ((await backend.restore())?.id !== userId) throw new AccountError('signed-out', 'Please sign in again.');
  return backend;
}

export const listLinks = async (userId: string) => (await backendFor(userId)).listLinks();
export const confirmLink = async (userId: string, designId: string, updatedAt: number) => (await backendFor(userId)).confirmLink(designId, updatedAt);
export const findLink = async (userId: string, designId: string) => (await backendFor(userId)).findLink(designId);
export const removeLink = async (userId: string, designId: string) => (await backendFor(userId)).removeLink(designId);

/**
 * Make a link for a saved design, or show its latest version behind the link it has.
 * The design joins the account, so that deleting it there also ends the link.
 */
export async function putLink(userId: string, designId: string): Promise<SharedLink> {
  const backend = await backendFor(userId);
  const design = await getDesign(designId);
  if (!design) throw new AccountError('missing', 'Save this design first, then share it.');
  if (!design.ownerId) {
    await claimDesigns([designId], userId);
    void useAccountStore.getState().syncNow(false);
  }
  return backend.putLink(designId, await sharePictures(design.document), design.updatedAt);
}

/** What a guest sees. Null: the link was stopped, or never existed. */
export async function openShared(id: string): Promise<string[] | null> {
  if (!accountsEnabled || !isShareId(id)) return null;
  const host = import.meta.env.VITE_FIREBASE_EMULATOR ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com';
  const response = await fetch(`${host}/v1/projects/${site.firebase.projectId}/databases/(default)/documents/shared/${id}?key=${site.firebase.apiKey}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The card could not be loaded (${response.status}).`);
  const card = (await response.json()) as { fields?: { pages?: { arrayValue?: { values?: { bytesValue?: string }[] } } } };
  const pages = (card.fields?.pages?.arrayValue?.values ?? []).flatMap((v) => (v.bytesValue ? [`data:image/jpeg;base64,${v.bytesValue}`] : []));
  return pages.length ? pages : null;
}
