/* Checks firestore.rules in the official emulator. Run with: npm run test:accounts */
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { Bytes, collection, deleteDoc, doc, getDoc, getDocs, setDoc, setLogLevel } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;
const meta = { version: 'v1', parts: 1, updatedAt: 1 };
const part = { data: Bytes.fromUint8Array(new Uint8Array(10)) };

beforeAll(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({
    projectId: 'demo-invitecraft',
    firestore: { host: '127.0.0.1', port: 8080, rules: readFileSync('firestore.rules', 'utf8') },
  });
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

const ana = () => env.authenticatedContext('ana').firestore();
const ben = () => env.authenticatedContext('ben').firestore();
const nobody = () => env.unauthenticatedContext().firestore();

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
