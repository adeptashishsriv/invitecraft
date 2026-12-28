import { createBlankDocument, createText } from '@/features/editor/document';
import { setBackend } from '@/features/account/backend';
import { packDesign, PART_BYTES, unpackDesign } from '@/features/account/payload';
import { setUser } from '@/features/account/session';
import { countPending, syncDesigns } from '@/features/account/sync';
import { EFFECTS, effectFor, readShareCode } from '@/features/effects/effects';
import { isShareId, newShareId, openShared, shareAddress } from '@/features/account/share';
import { AccountError, type AccountBackend, type SharedLink } from '@/features/account/types';
import { claimDesigns, deleteDesign, DESIGNS_CHANGED, type DesignChange, forgetAccount, getDesign, listDesigns, saveDesign } from '@/services/storageService';
import { useAccountStore } from '@/store/accountStore';
import type { SavedDesign } from '@/types';

const ANA = { id: 'ana', email: 'ana@example.com', name: 'Ana' };
const input = (id: string, name: string) => ({
  id, name, templateId: null, thumbnail: '', document: { ...createBlankDocument(), elements: [createText({ id: 't', text: name })] },
});

/** An account in memory, with the same rules about versions as the real one. */
class FakeAccount implements AccountBackend {
  designs = new Map<string, { version: string; design: SavedDesign }>();
  failure: AccountError | null = null;
  lists = 0;
  private count = 0;
  private check() { if (this.failure) throw this.failure; }
  restore = async () => ANA;
  signIn = async () => ANA;
  signOut = async () => undefined;
  deleteAccount = async () => { this.designs.clear(); };
  list = async () => { this.check(); this.lists++; return [...this.designs].map(([id, d]) => ({ id, version: d.version })); };
  pull = async (id: string) => {
    const found = this.designs.get(id);
    if (!found) throw new AccountError('missing', '');
    return { ...structuredClone(found.design), id, ownerId: 'ana', sync: { version: found.version, updatedAt: found.design.updatedAt } };
  };
  push = async (design: SavedDesign, base: string | undefined) => {
    this.check();
    if (this.designs.get(design.id)?.version !== base) throw new AccountError('conflict', '');
    const version = `v${++this.count}`;
    this.designs.set(design.id, { version, design: structuredClone(design) });
    return version;
  };
  remove = async (id: string, version: string) => {
    this.check();
    const found = this.designs.get(id);
    if (found && found.version !== version) throw new AccountError('conflict', '');
    this.designs.delete(id);
    this.links.delete(id);
  };
  links = new Map<string, SharedLink>();
  listLinks = async () => new Map(this.links);
  confirmLink = async (designId: string, updatedAt: number) => {
    const link = this.links.get(designId);
    if (link) this.links.set(designId, { ...link, updatedAt });
  };
  findLink = async (designId: string) => this.links.get(designId) ?? null;
  putLink = async (designId: string, _pages: Uint8Array[], updatedAt: number) => {
    this.check();
    const link = { id: this.links.get(designId)?.id ?? newShareId(), updatedAt };
    this.links.set(designId, link);
    return link;
  };
  removeLink = async (designId: string) => { this.check(); this.links.delete(designId); };
  /** What another device would do. */
  editElsewhere(id: string, name: string) {
    const version = `v${++this.count}`;
    const now = Date.now() + 5000;
    this.designs.set(id, { version, design: { ...input(id, name), createdAt: now, updatedAt: now, ownerId: 'ana' } });
  }
  names = () => [...this.designs.values()].map((d) => d.design.name).sort();
}

let account: FakeAccount;
const names = async () => (await listDesigns()).map((d) => d.name).sort();

beforeEach(async () => {
  account = new FakeAccount();
  setBackend(account);
  setUser(null);
  for (const d of await listDesigns()) await deleteDesign(d.id);
  await forgetAccount('ana');
  setUser(ANA);
});

describe('design sync', () => {
  it('sends new work and later edits, and nothing when nothing changed', async () => {
    await saveDesign(input('a', 'Draft'));
    await syncDesigns(false);
    await saveDesign(input('a', 'Draft 2'));
    await syncDesigns(false);
    expect(account.names()).toEqual(['Draft 2']);
    const { version } = account.designs.get('a')!;
    await syncDesigns(true);
    expect(account.designs.get('a')!.version).toBe(version);
    expect(await countPending('ana')).toBe(0);
  });

  it('reads the list only for a full sync', async () => {
    await saveDesign(input('a', 'Draft'));
    await syncDesigns(false);
    expect(account.lists).toBe(0);
  });

  it('brings in new designs, edits and deletions from another device', async () => {
    account.editElsewhere('b', 'From my phone');
    await syncDesigns(true);
    expect(await names()).toEqual(['From my phone']);
    account.editElsewhere('b', 'Edited on my phone');
    await syncDesigns(true);
    expect(await names()).toEqual(['Edited on my phone']);
    account.designs.delete('b');
    await syncDesigns(true);
    expect(await names()).toEqual([]);
  });

  it('keeps both versions when a design changed in two places', async () => {
    await saveDesign(input('a', 'Original'));
    await syncDesigns(false);
    account.editElsewhere('a', 'Phone');
    await saveDesign(input('a', 'Laptop'));
    await syncDesigns(false);
    expect((await getDesign('a'))?.name).toBe('Laptop');
    expect(await names()).toEqual(['Laptop', 'Phone (from another device)']);
    expect(account.names()).toEqual(['Laptop', 'Phone (from another device)']);
    expect(await countPending('ana')).toBe(0);
  });

  it('deletes in the account, unless the design was edited elsewhere since', async () => {
    await saveDesign(input('a', 'A'));
    await saveDesign(input('b', 'B'));
    await syncDesigns(false);
    account.editElsewhere('b', 'B, newer');
    await deleteDesign('a');
    await deleteDesign('b');
    await syncDesigns(false);
    expect(account.names()).toEqual(['B, newer']);
    expect(await names()).toEqual(['B, newer']);
  });

  it('keeps an edit when the design was deleted elsewhere', async () => {
    await saveDesign(input('a', 'A'));
    await syncDesigns(false);
    account.designs.delete('a');
    await saveDesign(input('a', 'A, edited'));
    await syncDesigns(false);
    expect(account.names()).toEqual(['A, edited']);
  });

  it('waits while offline and catches up afterwards', async () => {
    account.failure = new AccountError('offline', 'x');
    await saveDesign(input('a', 'Offline work'));
    await expect(syncDesigns(false)).rejects.toThrow();
    expect(await countPending('ana')).toBe(1);
    account.failure = null;
    await syncDesigns(false);
    expect(account.names()).toEqual(['Offline work']);
  });
});

describe('whose design is it', () => {
  it('leaves earlier designs in the browser until they are claimed', async () => {
    setUser(null);
    await saveDesign(input('old', 'Before signing in'));
    setUser(ANA);
    await syncDesigns(true);
    expect(account.names()).toEqual([]);
    await claimDesigns(['old'], 'ana');
    await syncDesigns(false);
    expect(account.names()).toEqual(['Before signing in']);
  });

  it('hides one person’s designs from another, and clears them on sign-out', async () => {
    useAccountStore.setState({ user: ANA, expired: false });
    await saveDesign(input('a', 'Private'));
    setUser({ id: 'ben', email: '', name: 'Ben' });
    expect(await names()).toEqual([]);
    expect(await getDesign('a')).toBeUndefined();
    setUser(ANA);
    expect(await useAccountStore.getState().signOut()).toBe(0);
    expect(account.names()).toEqual(['Private']);
    expect(await names()).toEqual([]);
  });

  it('does not sign out while work is unsaved, unless told to', async () => {
    useAccountStore.setState({ user: ANA, expired: false });
    account.failure = new AccountError('offline', 'x');
    await saveDesign(input('a', 'Unsaved'));
    expect(await useAccountStore.getState().signOut()).toBe(1);
    expect(useAccountStore.getState().user).toEqual(ANA);
    expect(await names()).toEqual(['Unsaved']);
    await useAccountStore.getState().signOut(true);
    expect(useAccountStore.getState().user).toBeNull();
    expect(await names()).toEqual([]);
  });
});

describe('storage format', () => {
  const saved = (name: string): SavedDesign => ({ ...input('a', name), createdAt: 1, updatedAt: 2 });
  it('survives packing and unpacking', async () => {
    const parts = await packDesign(saved('शुभ विवाह 🎉'));
    expect(parts).toHaveLength(1);
    const back = await unpackDesign('a', 'ana', 'v1', parts);
    expect(back).toMatchObject({ name: 'शुभ विवाह 🎉', createdAt: 1, updatedAt: 2, ownerId: 'ana', sync: { version: 'v1', updatedAt: 2 } });
    expect(back.document).toEqual(saved('शुभ विवाह 🎉').document);
  });
  it('splits large designs and refuses enormous ones', async () => {
    const noise = (n: number) => { let s = ''; let x = 7; for (let i = 0; i < n; i++) { x = (x * 48271) % 2147483647; s += String.fromCharCode(33 + (x % 90)); } return s; };
    const big = { ...saved('Big'), thumbnail: `data:image/png;base64,${noise(2_000_000)}` };
    const parts = await packDesign(big);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.every((p) => p.length <= PART_BYTES)).toBe(true);
    expect((await unpackDesign('a', 'ana', 'v', parts)).thumbnail).toBe(big.thumbnail);
    let random = '';
    for (let i = 0; i < 260; i++) random += btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(48_000))));
    await expect(packDesign({ ...big, thumbnail: random })).rejects.toMatchObject({ code: 'refused' });
  }, 20_000); // Compresses more than 10 MB.
});

describe('share links', () => {
  it('are long, random and recognisable', () => {
    const ids = new Set(Array.from({ length: 50 }, newShareId));
    expect(ids.size).toBe(50);
    for (const id of ids) expect(isShareId(id)).toBe(true);
    for (const id of ['', 'abc', '../users/ana', `${newShareId()}/x`]) expect(isShareId(id)).toBe(false);
  });
  it('carry the way the card opens, and links without one still work', () => {
    const id = newShareId();
    for (const { id: effect } of EFFECTS) expect(readShareCode(`${id}-${effect}`)).toEqual({ id, effect });
    expect(readShareCode(id)).toEqual({ id, effect: 'none' });
    expect(shareAddress(id, 'snow')).toBe(`${window.location.origin}/card/snow/#${id}`);
    expect(shareAddress(id)).toBe(`${window.location.origin}/card/#${id}`);
    expect(shareAddress(id, 'snow', 'wedding-001')).toBe(`${window.location.origin}/card/wedding-001/#${id}-snow`);
    expect(shareAddress(id, 'none', 'wedding-001')).toBe(`${window.location.origin}/card/wedding-001/#${id}`);
    // A template that was removed since.
    expect(shareAddress(id, 'snow', 'gone-001')).toBe(`${window.location.origin}/card/snow/#${id}`);
    expect(readShareCode(`${id}-unknown`)).toEqual({ id, effect: 'none' });
    expect(readShareCode('')).toEqual({ id: '', effect: 'none' });
  });
  it('start with the effect that suits the occasion', () => {
    const suits = { 'wedding-007': 'petals', 'haldi-001': 'petals', 'birthday-001': 'confetti', 'christmas-001': 'snow', 'festival-003': 'snow', 'new-year-001': 'fireworks', 'corporate-001': 'none' };
    for (const [template, effect] of Object.entries(suits)) expect(effectFor(template), template).toBe(effect);
    expect(effectFor(null)).toBe('none');
  });
  it('end with a design that is deleted, even one that never reached the account', async () => {
    await saveDesign(input('a', 'Stored'));
    await syncDesigns(false);
    await saveDesign(input('b', 'Too large'));
    for (const id of ['a', 'b']) await account.putLink(id, [], 1);
    const told: DesignChange[] = [];
    const listen = (e: Event) => told.push((e as CustomEvent<DesignChange>).detail);
    window.addEventListener(DESIGNS_CHANGED, listen);
    await deleteDesign('a');
    await deleteDesign('b');
    await syncDesigns(false);
    window.removeEventListener(DESIGNS_CHANGED, listen);
    expect(account.links.size).toBe(0);
    // Otherwise the page would say "Saving to your account" for ever.
    expect(told.filter((c) => c.synced).map((c) => c.id)).toEqual(['a', 'b']);
  });
  it('open nothing, and ask nobody, on a site without accounts', async () => {
    expect(await openShared(newShareId())).toBeNull();
  });
});
