/* Designs live in IndexedDB on this device, in this browser. Nothing is synced. */
import type { CardDocument, SavedDesign, UploadedImage } from '@/types';
import { parseDocument } from '@/features/editor/document';
import { database } from '@/features/storage/database';
import { createId } from '@/utils';

const FILE_FORMAT = 'invitecraft-design';

export const listDesigns = async (): Promise<SavedDesign[]> =>
  (await (await database()).getAllFromIndex('designs', 'updatedAt')).reverse();

export const getDesign = async (id: string) => (await database()).get('designs', id);

export async function saveDesign(input: Omit<SavedDesign, 'createdAt' | 'updatedAt'>): Promise<SavedDesign> {
  const db = await database();
  const now = Date.now();
  const existing = await db.get('designs', input.id);
  const design: SavedDesign = { ...input, createdAt: existing?.createdAt ?? now, updatedAt: now };
  try {
    await db.put('designs', design);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('This browser is out of storage space. Delete an old design or export it as a file.', { cause: error });
    }
    throw error;
  }
  return design;
}

export async function renameDesign(id: string, name: string): Promise<void> {
  const design = await getDesign(id);
  if (design) await saveDesign({ ...design, name: name.trim().slice(0, 100) || design.name });
}

export async function duplicateDesign(id: string): Promise<SavedDesign | undefined> {
  const design = await getDesign(id);
  return design && saveDesign({ ...design, id: createId(), name: `${design.name} (copy)`.slice(0, 100) });
}

export const deleteDesign = async (id: string) => (await database()).delete('designs', id);

/* Design files --------------------------------------------------------------- */

export function serializeDesign(name: string, templateId: string | null, document: CardDocument): string {
  return JSON.stringify({ format: FILE_FORMAT, version: 1, name, templateId, document }, null, 2);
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
  if (file?.format !== FILE_FORMAT) throw new Error('This file is not an InviteCraft design.');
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
