/* Keeps this browser and the account equal. Work always happens on the local
   copy first, so the editor stays fast and keeps working offline.

   If a design changed in both places, neither version is lost: the one from the
   account is kept as a separate copy. */
import { applyRemote, forgetDeletion, isSynced, listDeletions, listOwnedDesigns, markSynced } from '@/services/storageService';
import type { SavedDesign } from '@/types';
import { createId } from '@/utils';
import { loadBackend } from './backend';
import { currentUserId } from './session';
import { AccountError, type AccountErrorCode } from './types';

/** Held by the editor, so that a design is not replaced while someone works on it. */
export const editLock = (id: string) => `torancards-design-${id}`;

async function unlessOpen(id: string, job: () => Promise<void>) {
  if (!navigator.locks) return job();
  await navigator.locks.request(editLock(id), { ifAvailable: true }, async (lock) => { if (lock) await job(); });
}

const is = (error: unknown, code: AccountErrorCode): error is AccountError => error instanceof AccountError && error.code === code;

interface Outcome { problem: string | null; conflict: boolean }

/** Send changes made here. Costs nothing when there are none. */
async function sendChanges(owner: string): Promise<Outcome> {
  const backend = await loadBackend();
  const outcome: Outcome = { problem: null, conflict: false };
  for (const d of await listDeletions(owner)) {
    try {
      // A design that never reached the account can still have a link.
      await (d.version ? backend.remove(d.id, d.version) : backend.removeLink(d.id));
    } catch (error) {
      // A newer version from another device wins over the deletion.
      if (!is(error, 'conflict')) throw error;
      outcome.conflict = true;
    }
    await forgetDeletion(d);
  }
  for (const design of await listOwnedDesigns(owner)) {
    if (isSynced(design)) continue;
    try {
      await markSynced(design.id, await backend.push(design, design.sync?.version), design.updatedAt);
    } catch (error) {
      if (is(error, 'refused')) outcome.problem = error.message;
      else if (is(error, 'conflict')) outcome.conflict = true;
      else throw error;
    }
  }
  return outcome;
}

/** Bring in changes made elsewhere, and prepare conflicting designs for sending. */
async function receiveChanges(owner: string): Promise<void> {
  const backend = await loadBackend();
  const remote = new Map((await backend.list()).map((d) => [d.id, d.version]));
  const pull = async (id: string): Promise<SavedDesign | null> => {
    try {
      return await backend.pull(id);
    } catch (error) {
      if (is(error, 'missing')) return null;
      throw error;
    }
  };
  const local = await listOwnedDesigns(owner);
  for (const design of local) {
    const version = remote.get(design.id);
    if (version === design.sync?.version) continue;
    if (isSynced(design)) {
      await unlessOpen(design.id, async () => applyRemote(design.id, design, version ? await pull(design.id) : null));
      continue;
    }
    const other = version ? await pull(design.id) : null;
    if (other) {
      const { sync: _sync, ...copy } = { ...other, id: createId(), name: `${other.name} (from another device)`.slice(0, 100) };
      await applyRemote(copy.id, undefined, copy);
    }
    // From here on, our version is known to come after the one in the account.
    await markSynced(design.id, other?.sync?.version, design.sync?.updatedAt ?? 0);
  }
  const known = new Set(local.map((d) => d.id));
  for (const id of remote.keys()) {
    if (!known.has(id)) await applyRemote(id, undefined, await pull(id));
  }
}

async function run(full: boolean): Promise<string | null> {
  const owner = currentUserId();
  if (!owner) return null;
  let outcome = await sendChanges(owner);
  if (full || outcome.conflict) {
    await receiveChanges(owner);
    outcome = await sendChanges(owner);
  }
  return outcome.problem;
}

let queue: Promise<unknown> = Promise.resolve();
/**
 * `full` also looks for changes from other devices, which reads the whole list.
 * Resolves to a message when something could not be stored in the account.
 */
export function syncDesigns(full: boolean): Promise<string | null> {
  const job = () => run(full);
  const next = queue.then(() => (navigator.locks ? navigator.locks.request('torancards-sync', job) : job()));
  queue = next.catch(() => undefined);
  return next;
}

/** How many changes the account has not received. */
export async function countPending(ownerId: string): Promise<number> {
  const [designs, deletions] = await Promise.all([listOwnedDesigns(ownerId), listDeletions(ownerId)]);
  return designs.filter((d) => !isSynced(d)).length + deletions.length;
}
