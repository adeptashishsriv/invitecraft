/* Checks firestore.rules in the official emulator. Run with: npm run test:accounts */
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { Bytes, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, setLogLevel, where, writeBatch } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;
const meta = { version: 'v1', parts: 1, updatedAt: 1 };
const part = { data: Bytes.fromUint8Array(new Uint8Array(10)) };

beforeAll(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({
    projectId: 'demo-torancards',
    firestore: { host: '127.0.0.1', port: 8080, rules: readFileSync('firestore.rules', 'utf8') },
  });
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

const ana = () => env.authenticatedContext('ana').firestore();
const ben = () => env.authenticatedContext('ben').firestore();
const nobody = () => env.unauthenticatedContext().firestore();

const LINK = '0123456789abcdef0123456789abcdef';
const pictures = (...sizes: number[]) => sizes.map((n) => Bytes.fromUint8Array(new Uint8Array(n)));
/** Share a design the way the site does: both documents at once. */
const share = (db: ReturnType<typeof ana>, uid: string, id = LINK, card: object = {}, design = 'd') => {
  const batch = writeBatch(db);
  batch.set(doc(db, `shared/${id}`), { owner: uid, design, pages: pictures(10), ...card });
  batch.set(doc(db, `users/${uid}/links/${design}`), { id, updatedAt: 1 });
  return batch.commit();
};

describe('shared cards', () => {
  it('open for anyone who has the address, and cannot be listed', async () => {
    await assertSucceeds(share(ana(), 'ana'));
    for (const db of [ana(), ben(), nobody()]) {
      await assertSucceeds(getDoc(doc(db, `shared/${LINK}`)));
      await assertFails(getDocs(collection(db, 'shared')));
      await assertFails(getDocs(query(collection(db, 'shared'), where('owner', '==', 'ana'))));
    }
    for (const db of [ben(), nobody()]) await assertFails(getDoc(doc(db, 'users/ana/links/d')));
    // My Designs lists a person's own links.
    await assertSucceeds(getDocs(collection(ana(), 'users/ana/links')));
    for (const db of [ben(), nobody()]) await assertFails(getDocs(collection(db, 'users/ana/links')));
  });
  it('can be changed and removed only by the person who made them', async () => {
    await share(ana(), 'ana');
    await assertSucceeds(share(ana(), 'ana', LINK, { pages: pictures(400_000, 400_000) }));
    await assertSucceeds(share(ana(), 'ana', LINK, { pages: pictures(400_000, 400_000), preview: pictures(200_000)[0] }));
    await assertFails(share(ben(), 'ben'));
    await assertFails(share(ben(), 'ana'));
    for (const db of [ben(), nobody()]) {
      await assertFails(setDoc(doc(db, `shared/${LINK}`), { owner: 'ana', design: 'd', pages: pictures(1) }));
      await assertFails(deleteDoc(doc(db, `shared/${LINK}`)));
    }
    // The note about the link must not outlive, or leave behind, the card itself.
    await assertFails(deleteDoc(doc(ana(), 'users/ana/links/d')));
    const db = ana();
    const batch = writeBatch(db);
    batch.delete(doc(db, `shared/${LINK}`));
    batch.delete(doc(db, 'users/ana/links/d'));
    await assertSucceeds(batch.commit());
  });
  it('hold one or two pictures of limited size and nothing else', async () => {
    const other = LINK.replace('0', 'f');
    await assertFails(share(ana(), 'ana', 'short'));
    await assertFails(share(ana(), 'ana', LINK, { owner: 'ben' }));
    await assertFails(share(ana(), 'ana', LINK, { note: 'hello' }));
    await assertFails(share(ana(), 'ana', LINK, { pages: [] }));
    await assertFails(share(ana(), 'ana', LINK, { pages: ['text'] }));
    await assertFails(share(ana(), 'ana', LINK, { pages: pictures(1, 1, 1) }));
    await assertFails(share(ana(), 'ana', LINK, { pages: pictures(400_001) }));
    await assertFails(share(ana(), 'ana', LINK, { pages: pictures(1, 400_001) }));
    await assertFails(share(ana(), 'ana', LINK, { preview: 'text' }));
    await assertFails(share(ana(), 'ana', LINK, { preview: pictures(200_001)[0] }));
    // Without the note, nobody could find the card again to remove it.
    await assertFails(setDoc(doc(ana(), `shared/${LINK}`), { owner: 'ana', design: 'd', pages: pictures(1) }));
    await assertSucceeds(share(ana(), 'ana'));
    await assertFails(share(ana(), 'ana', other));
    await assertSucceeds(share(ana(), 'ana', other, {}, 'e'));
  });
});

describe('firestore.rules', () => {
  it('gives people full use of their own designs', async () => {
    await assertSucceeds(setDoc(doc(ana(), 'users/ana/parts/d_v1_0'), part));
    await assertSucceeds(setDoc(doc(ana(), 'users/ana/designs/d'), meta));
    await assertSucceeds(getDocs(collection(ana(), 'users/ana/designs')));
    await assertSucceeds(getDocs(collection(ana(), 'users/ana/parts')));
    await assertSucceeds(setDoc(doc(ana(), 'users/ana/designs/d'), { ...meta, version: 'v2' }));
    await assertSucceeds(deleteDoc(doc(ana(), 'users/ana/designs/d')));
    await assertSucceeds(deleteDoc(doc(ana(), 'users/ana/parts/d_v1_0')));
  });
  it('keeps everyone else out', async () => {
    await setDoc(doc(ana(), 'users/ana/designs/d'), meta);
    await setDoc(doc(ana(), 'users/ana/parts/d_v1_0'), part);
    for (const db of [ben(), nobody()]) {
      await assertFails(getDoc(doc(db, 'users/ana/designs/d')));
      await assertFails(getDoc(doc(db, 'users/ana/parts/d_v1_0')));
      await assertFails(getDocs(collection(db, 'users/ana/designs')));
      await assertFails(setDoc(doc(db, 'users/ana/designs/x'), meta));
      await assertFails(setDoc(doc(db, 'users/ana/parts/x'), part));
      await assertFails(deleteDoc(doc(db, 'users/ana/designs/d')));
    }
  });
  it('accepts nothing but designs', async () => {
    await assertFails(setDoc(doc(ana(), 'users/ana'), { admin: true }));
    await assertFails(setDoc(doc(ana(), 'anything/else'), { a: 1 }));
    await assertFails(setDoc(doc(ana(), 'users/ana/designs/d'), { ...meta, extra: 1 }));
    await assertFails(setDoc(doc(ana(), 'users/ana/designs/d'), { ...meta, parts: 13 }));
    await assertFails(setDoc(doc(ana(), 'users/ana/designs/d'), { version: 'v1' }));
    await assertFails(setDoc(doc(ana(), 'users/ana/parts/p'), { data: 'text' }));
    await setDoc(doc(ana(), 'users/ana/parts/p'), part);
    await assertFails(setDoc(doc(ana(), 'users/ana/parts/p'), part));
  });
});
