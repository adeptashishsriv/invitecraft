/* Designs live in IndexedDB in this browser. For someone who is signed in, those
   that belong to the account are also copied there by features/account/sync.ts. */
import type { CardDocument, SavedDesign, UploadedImage, PendingDeletion } from '@/types';
import { fromPageOne, parseDocument } from '@/features/editor/document';
import { currentUserId } from '@/features/account/session';
import { database } from '@/features/storage/database';
import { createId } from '@/utils';

const FILE_FORMAT = 'torancards-design';
/** Files exported before the site was renamed still open. */
const OLD_FILE_FORMAT = 'invitecraft-design';

/** Fired on window after any change, with a DesignChange as its detail. */
export const DESIGNS_CHANGED = 'torancards:designs';
export interface DesignChange { id: string; ownerId: string | null; synced: boolean }
const announce = (detail: DesignChange) => window.dispatchEvent(new CustomEvent(DESIGNS_CHANGED, { detail }));

export const isSynced = (d: SavedDesign) => d.sync?.updatedAt === d.updatedAt;
const visible = (d: SavedDesign) => !d.ownerId || d.ownerId === currentUserId();

/** Designs kept in this browser, plus those of the person who is signed in. */
export const listDesigns = async (): Promise<SavedDesign[]> =>
  (await (await database()).getAllFromIndex('designs', 'updatedAt')).reverse().filter(visible);

export async function getDesign(id: string) {
  const design = await (await database()).get('designs', id);
  return design && visible(design) ? design : undefined;
}

export type DesignInput = Pick<SavedDesign, 'id' | 'name' | 'templateId' | 'thumbnail' | 'document'>;

export async function saveDesign({ id, name, templateId, thumbnail, document }: DesignInput): Promise<SavedDesign> {
  try {
    const tx = (await database()).transaction('designs', 'readwrite');
    const existing = await tx.store.get(id);
    const now = Date.now();
    const design: SavedDesign = {
      id, name, templateId, thumbnail, document: fromPageOne(document),
      createdAt: existing?.createdAt ?? now,
      // Always later than before, because this is how a change is recognised.
      updatedAt: Math.max(now, (existing?.updatedAt ?? 0) + 1),
      ownerId: existing ? (existing.ownerId ?? null) : currentUserId(),
      ...(existing?.sync ? { sync: existing.sync } : {}),
    };
    await tx.store.put(design);
    await tx.done;
    announce({ id, ownerId: design.ownerId ?? null, synced: false });
    return design;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('This browser is out of storage space. Delete an old design or export it as a file.', { cause: error });
    }
    throw error;
  }
}

export async function renameDesign(id: string, name: string): Promise<SavedDesign | undefined> {
  const design = await getDesign(id);
  return design && saveDesign({ ...design, name: name.trim().slice(0, 100) || design.name });
}

export async function duplicateDesign(id: string): Promise<SavedDesign | undefined> {
  const design = await getDesign(id);
  return design && saveDesign({ ...design, id: createId(), name: `${design.name} (copy)`.slice(0, 100) });
}

export async function deleteDesign(id: string): Promise<void> {
  const tx = (await database()).transaction(['designs', 'deletions'], 'readwrite');
  const design = await tx.objectStore('designs').get(id);
  await tx.objectStore('designs').delete(id);
  if (design?.ownerId) await tx.objectStore('deletions').put({ id, ownerId: design.ownerId, version: design.sync?.version ?? null });
  await tx.done;
  announce({ id, ownerId: design?.ownerId ?? null, synced: false });
}

/* Account copies: used by features/account/sync.ts ------------------------------ */

export const listOwnedDesigns = async (ownerId: string) =>
  (await (await database()).getAll('designs')).filter((d) => d.ownerId === ownerId);
export const listDeletions = async (ownerId: string) =>
  (await (await database()).getAll('deletions')).filter((d) => d.ownerId === ownerId);
export async function forgetDeletion({ id, ownerId }: Pick<PendingDeletion, 'id' | 'ownerId'>): Promise<void> {
  await (await database()).delete('deletions', id);
  announce({ id, ownerId, synced: true });
}

/** Move designs from this browser into an account. */
export async function claimDesigns(ids: string[], ownerId: string): Promise<void> {
  const tx = (await database()).transaction('designs', 'readwrite');
  for (const id of ids) {
    const design = await tx.store.get(id);
    if (design && !design.ownerId) await tx.store.put({ ...design, ownerId });
  }
  await tx.done;
  ids.forEach((id) => announce({ id, ownerId, synced: false }));
}

/**
 * Record which version the account holds, and which local change it matches.
 * Edits made meanwhile stay marked as unsaved. No version: the account has none.
 */
export async function markSynced(id: string, version: string | undefined, updatedAt: number): Promise<void> {
  const tx = (await database()).transaction(['designs', 'deletions'], 'readwrite');
  const design = await tx.objectStore('designs').get(id);
  const deletion = await tx.objectStore('deletions').get(id);
  if (design) await tx.objectStore('designs').put({ ...design, sync: version ? { version, updatedAt } : undefined });
  else if (deletion) await tx.objectStore('deletions').put({ ...deletion, version: version ?? null });
  await tx.done;
  if (design) announce({ id, ownerId: design.ownerId ?? null, synced: version !== undefined && design.updatedAt === updatedAt });
}

/** Store or remove an account copy, unless it changed here in the meantime. */
export async function applyRemote(id: string, expected: SavedDesign | undefined, next: SavedDesign | null): Promise<void> {
  const tx = (await database()).transaction(['designs', 'deletions'], 'readwrite');
  const current = await tx.objectStore('designs').get(id);
  const deleted = await tx.objectStore('deletions').get(id);
  if (!deleted && current?.updatedAt === expected?.updatedAt) {
    if (next) await tx.objectStore('designs').put(next);
    else await tx.objectStore('designs').delete(id);
  }
  await tx.done;
  announce({ id, ownerId: next?.ownerId ?? null, synced: next ? isSynced(next) : true });
}

/** Remove an account's designs from this browser. They stay in the account. */
export async function forgetAccount(ownerId: string): Promise<void> {
  const tx = (await database()).transaction(['designs', 'deletions'], 'readwrite');
  for (const name of ['designs', 'deletions'] as const) {
    for (const item of await tx.objectStore(name).getAll()) if (item.ownerId === ownerId) await tx.objectStore(name).delete(item.id);
  }
  await tx.done;
  announce({ id: '', ownerId: null, synced: true });
}

/* Design files --------------------------------------------------------------- */

export function serializeDesign(name: string, templateId: string | null, document: CardDocument): string {
  return JSON.stringify({ format: FILE_FORMAT, version: 1, name, templateId, document: fromPageOne(document) }, null, 2);
}

/** Read an exported design. Throws an explanation the person can act on. */
export function parseDesignFile(json: string): Pick<SavedDesign, 'name' | 'templateId' | 'document'> {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  const file = raw as Partial<Record<'format' | 'name' | 'templateId' | 'document', unknown>> | null;
  if (file?.format !== FILE_FORMAT && file?.format !== OLD_FILE_FORMAT) throw new Error('This file is not a Toran Cards design.');
  return {
    name: typeof file.name === 'string' && file.name.trim() ? file.name.trim().slice(0, 100) : 'Imported design',
    templateId: typeof file.templateId === 'string' ? file.templateId.slice(0, 80) : null,
    document: parseDocument(file.document),
  };
}

/* Uploaded pictures ------------------------------------------------------------- */

export const listUploads = async (): Promise<UploadedImage[]> =>
  (await (await database()).getAllFromIndex('uploads', 'createdAt')).reverse();
export const saveUpload = async (image: UploadedImage) => { await (await database()).put('uploads', image); };
export const deleteUpload = async (id: string) => (await database()).delete('uploads', id);

/* Preferences ------------------------------------------------------------------------ */

export interface Preferences {
  lastFormat: string;
  hideStorageNotice: boolean;
  /** Leave the torancards.com line off downloads. */
  hideSiteLink: boolean;
  /** How the shared link of a design opens, by design id. */
  shareEffects: Record<string, string>;
}
const PREFS_KEY = 'invitecraft:preferences';

export function getPreferences(): Partial<Preferences> {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') as Partial<Preferences>;
  } catch {
    return {};
  }
}
export function setPreferences(patch: Partial<Preferences>) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...getPreferences(), ...patch }));
  } catch {
    // Private browsing can refuse storage. Preferences are a convenience only.
  }
}
