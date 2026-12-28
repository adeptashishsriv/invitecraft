/* Accounts on Firebase: Google sign-in, and designs in Cloud Firestore.

   users/{uid}/designs/{id}                     { version, parts, updatedAt }
   users/{uid}/parts/{id}_{version}_{number}    { data }
   users/{uid}/links/{design id}                { id, updatedAt }
   shared/{link id}                             { owner, design, pages }

   firestore.rules lets people reach nothing but their own folder, and shared
   cards whose link they have. The API key in
   the configuration is a public identifier, not a secret. */
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator, deleteUser, getAuth, GoogleAuthProvider, reauthenticateWithPopup, signInWithPopup, signOut, type User,
} from 'firebase/auth';
import {
  Bytes, collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, runTransaction, setDoc, type Transaction,
} from 'firebase/firestore/lite';
import { site } from '@/data/site';
import type { SavedDesign } from '@/types';
import { packDesign, unpackDesign } from './payload';
import { newShareId } from './share';
import type { AccountUser } from './session';
import { AccountError, type AccountBackend, type SharedLink } from './types';

const app = initializeApp({ apiKey: site.firebase.apiKey, authDomain: site.firebase.authDomain, projectId: site.firebase.projectId });
const auth = getAuth(app);
const db = getFirestore(app);
if (import.meta.env.VITE_FIREBASE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const toUser = (u: User): AccountUser => ({ id: u.uid, email: u.email ?? '', name: u.displayName || u.email?.split('@')[0] || 'Your account' });

const MESSAGES: Record<string, string> = {
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site and try again.',
  'auth/unauthorized-domain': 'This web address has not been approved for sign-in yet. The site owner has to add it in Firebase.',
  'auth/operation-not-allowed': 'Google sign-in is not switched on yet. The site owner has to enable it in Firebase.',
  'auth/internal-error': 'Google sign-in could not start. Check your connection, or allow apis.google.com in your content blocker.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/user-mismatch': 'That is a different Google account. Choose the one you are signed in with.',
  'resource-exhausted': 'The daily limit for saving to accounts has been reached. Your work is safe in this browser and will be saved tomorrow.',
};

function explain(error: unknown): AccountError {
  if (error instanceof AccountError) return error;
  const code = String((error as { code?: unknown } | null)?.code ?? '');
  const make = (kind: AccountError['code'], message: string) => new AccountError(kind, MESSAGES[code] ?? message, { cause: error });
  if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(code)) return make('cancelled', 'Sign-in was cancelled.');
  if (['unauthenticated', 'permission-denied', 'auth/user-token-expired', 'auth/invalid-user-token', 'auth/user-not-found'].includes(code)) return make('signed-out', 'Please sign in again.');
  if (['unavailable', 'unknown', 'deadline-exceeded', 'auth/network-request-failed'].includes(code) || !navigator.onLine) return make('offline', 'Your account cannot be reached right now.');
  console.error('Account request failed', error);
  return make('failed', 'Something went wrong with your account. Please try again.');
}

/** Turn any Firebase error into one that the rest of the app understands. */
const guard = <A extends unknown[], R>(job: (...args: A) => Promise<R>) => async (...args: A): Promise<R> => {
  try {
    return await job(...args);
  } catch (error) {
    throw explain(error);
  }
};

const me = () => {
  if (!auth.currentUser) throw new AccountError('signed-out', 'Please sign in again.');
  return auth.currentUser.uid;
};
const google = () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
};
interface Meta { version: string; parts: number; updatedAt: number }
const designRef = (uid: string, id: string) => doc(db, 'users', uid, 'designs', id);
const partRefs = (uid: string, id: string, meta: Pick<Meta, 'version' | 'parts'>) =>
  Array.from({ length: meta.parts }, (_, i) => doc(db, 'users', uid, 'parts', `${id}_${meta.version}_${i}`));
/** Best effort: a part that stays behind is unreachable and goes with the account. */
const dropParts = (uid: string, id: string, meta: Pick<Meta, 'version' | 'parts'>) =>
  Promise.allSettled(partRefs(uid, id, meta).map((ref) => deleteDoc(ref)));

async function pull(id: string): Promise<SavedDesign> {
  const uid = me();
  // A second try covers a design that was replaced between the two reads.
  for (let attempt = 0; attempt < 2; attempt++) {
    const meta = (await getDoc(designRef(uid, id))).data() as Meta | undefined;
    if (!meta) break;
    const parts = await Promise.all(partRefs(uid, id, meta).map((ref) => getDoc(ref)));
    if (parts.every((p) => p.exists())) {
      return unpackDesign(id, uid, meta.version, parts.map((p) => (p.data()!.data as Bytes).toUint8Array()));
    }
  }
  throw new AccountError('missing', 'That design is no longer in your account.');
}

async function push(design: SavedDesign, base: string | undefined): Promise<string> {
  const uid = me();
  const data = await packDesign(design);
  const next: Meta = { version: crypto.randomUUID(), parts: data.length, updatedAt: design.updatedAt };
  const refs = partRefs(uid, design.id, next);
  try {
    for (const [i, ref] of refs.entries()) await setDoc(ref, { data: Bytes.fromUint8Array(data[i]) });
    // Only now switch over, and only if nobody else saved in the meantime.
    const previous = await runTransaction(db, async (tx) => {
      const current = (await tx.get(designRef(uid, design.id))).data() as Meta | undefined;
      if (current?.version !== base) throw new AccountError('conflict', 'This design was changed on another device.');
      tx.set(designRef(uid, design.id), next);
      return current;
    });
    if (previous) await dropParts(uid, design.id, previous);
    return next.version;
  } catch (error) {
    // The switch may have happened even though the answer got lost.
    const now = await getDoc(designRef(uid, design.id)).catch(() => null);
    if (now?.data()?.version === next.version) return next.version;
    if (now) await dropParts(uid, design.id, next);
    throw error;
  }
}

const linkRef = (uid: string, designId: string) => doc(db, 'users', uid, 'links', designId);
const sharedRef = (id: string) => doc(db, 'shared', id);
const readLink = async (tx: Transaction, uid: string, designId: string) =>
  ((await tx.get(linkRef(uid, designId))).data() as SharedLink | undefined) ?? null;
const dropLink = (tx: Transaction, uid: string, designId: string, link: SharedLink) => {
  tx.delete(sharedRef(link.id));
  tx.delete(linkRef(uid, designId));
};

async function listLinks(): Promise<Map<string, SharedLink>> {
  return new Map((await getDocs(collection(db, 'users', me(), 'links'))).docs.map((d) => [d.id, d.data() as SharedLink]));
}

async function confirmLink(designId: string, updatedAt: number): Promise<void> {
  const uid = me();
  await runTransaction(db, async (tx) => {
    const link = await readLink(tx, uid, designId);
    if (link) tx.set(linkRef(uid, designId), { ...link, updatedAt });
  });
}

async function findLink(designId: string): Promise<SharedLink | null> {
  return ((await getDoc(linkRef(me(), designId))).data() as SharedLink | undefined) ?? null;
}

async function putLink(designId: string, pages: Uint8Array[], updatedAt: number, preview?: Uint8Array | null): Promise<SharedLink> {
  const uid = me();
  return runTransaction(db, async (tx) => {
    const link = { id: (await readLink(tx, uid, designId))?.id ?? newShareId(), updatedAt };
    tx.set(sharedRef(link.id), { owner: uid, design: designId, pages: pages.map((p) => Bytes.fromUint8Array(p)), ...(preview ? { preview: Bytes.fromUint8Array(preview) } : {}) });
    tx.set(linkRef(uid, designId), link);
    return link;
  });
}

async function removeLink(designId: string): Promise<void> {
  const uid = me();
  await runTransaction(db, async (tx) => {
    const link = await readLink(tx, uid, designId);
    if (link) dropLink(tx, uid, designId, link);
  });
}

async function remove(id: string, version: string): Promise<void> {
  const uid = me();
  const removed = await runTransaction(db, async (tx) => {
    const current = (await tx.get(designRef(uid, id))).data() as Meta | undefined;
    if (current && current.version !== version) throw new AccountError('conflict', 'This design was changed on another device.');
    const link = await readLink(tx, uid, id);
    if (link) dropLink(tx, uid, id, link);
    if (current) tx.delete(designRef(uid, id));
    return current;
  });
  if (removed) await dropParts(uid, id, removed);
}

async function removeEverything(): Promise<void> {
  if (!auth.currentUser) throw new AccountError('signed-out', 'Please sign in again.');
  // Firebase requires a fresh sign-in for this. Doing it first means that a
  // cancelled window leaves everything untouched.
  const { user } = await reauthenticateWithPopup(auth.currentUser, google());
  for (const link of (await getDocs(collection(db, 'users', user.uid, 'links'))).docs) await removeLink(link.id);
  for (const name of ['designs', 'parts']) {
    for (const item of (await getDocs(collection(db, 'users', user.uid, name))).docs) await deleteDoc(item.ref);
  }
  await deleteUser(user);
}

export const firebaseBackend: AccountBackend = {
  restore: guard(async () => {
    await auth.authStateReady();
    return auth.currentUser && toUser(auth.currentUser);
  }),
  signIn: guard(async () => toUser((await signInWithPopup(auth, google())).user)),
  signOut: guard(() => signOut(auth)),
  deleteAccount: guard(removeEverything),
  list: guard(async () => (await getDocs(collection(db, 'users', me(), 'designs'))).docs.map((d) => ({ id: d.id, version: String(d.data().version) }))),
  pull: guard(pull),
  push: guard(push),
  remove: guard(remove),
  listLinks: guard(listLinks),
  findLink: guard(findLink),
  confirmLink: guard(confirmLink),
  putLink: guard(putLink),
  removeLink: guard(removeLink),
};
