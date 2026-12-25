import { demoEntitlements } from '@/features/payments/entitlements';
import { MockPaymentProvider } from '@/features/payments/mockProvider';
import { createBlankDocument, createText } from '@/features/editor/document';
import { deleteDesign, duplicateDesign, getDesign, listDesigns, parseDesignFile, renameDesign, saveDesign, serializeDesign } from '@/services/storageService';

const doc = { ...createBlankDocument(), elements: [createText({ id: 't', text: 'Hello' })] };
const design = (id: string) => ({ id, name: `Design ${id}`, templateId: 'wedding-001', document: doc, thumbnail: '' });

describe('design storage', () => {
  it('saves, loads, renames, duplicates and deletes', async () => {
    await saveDesign(design('a'));
    expect((await getDesign('a'))?.document).toEqual(doc);
    await renameDesign('a', '  Our day  ');
    expect((await getDesign('a'))?.name).toBe('Our day');
    const copy = await duplicateDesign('a');
    expect(copy?.name).toBe('Our day (copy)');
    expect(await listDesigns()).toHaveLength(2);
    await deleteDesign('a');
    expect((await listDesigns()).map((d) => d.id)).toEqual([copy?.id]);
  });
  it('keeps the creation date when a design is saved again', async () => {
    const first = await saveDesign(design('b'));
    const second = await saveDesign({ ...design('b'), name: 'Later' });
    expect(second.createdAt).toBe(first.createdAt);
  });
  it('round-trips a design file', () => {
    const file = parseDesignFile(serializeDesign('My card', 'wedding-001', doc));
    expect(file).toEqual({ name: 'My card', templateId: 'wedding-001', document: doc });
  });
  it('still opens files exported under the old name', () => {
    const old = serializeDesign('My card', null, doc).replace('torancards-design', 'invitecraft-design');
    expect(parseDesignFile(old).name).toBe('My card');
  });
  it('explains files it cannot read', () => {
    expect(() => parseDesignFile('{oops')).toThrow('not valid JSON');
    expect(() => parseDesignFile('{"a":1}')).toThrow('not a Toran Cards design');
    expect(() => parseDesignFile('null')).toThrow('not a Toran Cards design');
  });
});

describe('payments', () => {
  it('never pretends that a purchase succeeded', async () => {
    const provider = new MockPaymentProvider();
    expect(provider.isLive).toBe(false);
    const order = await provider.createOrder({ planId: 'single', templateId: 'wedding-003' });
    expect(order).toMatchObject({ status: 'created', amount: 0 });
    expect(await provider.verifyPayment(order.orderId)).toMatchObject({ verified: false });
    await expect(provider.processWebhook({ rawBody: '', headers: {} })).rejects.toThrow('backend');
  });
  it('marks premium access as a demo, not a purchase', () => {
    expect(demoEntitlements.check('high-resolution', 'premium')).toEqual({ allowed: true, reason: 'demo' });
    expect(demoEntitlements.check('high-resolution', 'free').reason).toBe('free');
  });
});
