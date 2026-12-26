import { createBlankDocument, createShape, createText, fromPageOne, pagesOf, resizeDocument } from '@/features/editor/document';
import { useEditorStore } from '@/store/editorStore';

const store = () => useEditorStore.getState();
const text = (id: string) => store().document.elements.find((e) => e.id === id);

beforeEach(() => {
  const doc = createBlankDocument();
  doc.elements = [createText({ id: 'name', text: '{{personName}}' }), createShape({ id: 'box' }), createText({ id: 'free', text: 'Hello' })];
  store().load(doc, { designId: 'd', name: 'Test', templateId: null });
});

describe('editor store', () => {
  it('undoes and redoes', () => {
    store().update(['box'], { x: 50 });
    store().update(['box'], { x: 90 });
    store().undo();
    expect(text('box')?.x).toBe(50);
    store().redo();
    expect(text('box')?.x).toBe(90);
    store().undo(); store().undo(); store().undo();
    expect(text('box')?.x).toBe(0);
    expect(store().past).toHaveLength(0);
  });
  it('folds a slider drag into one undo step', () => {
    for (const x of [1, 2, 3, 4]) store().update(['box'], { x }, 'drag');
    expect(store().past).toHaveLength(1);
  });
  it('writes edits of linked text back to the form', () => {
    store().editText('name', 'Asha');
    expect(store().document.fields.find((f) => f.key === 'personName')?.value).toBe('Asha');
    expect(text('name')).toMatchObject({ text: '{{personName}}' });
    store().editText('free', 'Bye');
    expect(text('free')).toMatchObject({ text: 'Bye' });
  });
  it('duplicates, removes and protects locked elements', () => {
    store().select(['box']);
    store().duplicateSelected();
    expect(store().document.elements).toHaveLength(4);
    store().removeSelected();
    expect(store().document.elements).toHaveLength(3);
    store().select(['box']);
    store().setLocked(true);
    store().removeSelected();
    store().moveSelected(10, 10);
    expect(text('box')).toMatchObject({ x: 0, locked: true });
  });
  it('changes stacking order', () => {
    const order = () => store().document.elements.map((e) => e.id).join();
    store().select(['name']);
    store().arrange('forward');
    expect(order()).toBe('box,name,free');
    store().arrange('front');
    expect(order()).toBe('box,free,name');
    store().arrange('backward');
    expect(order()).toBe('box,name,free');
    store().arrange('back');
    expect(order()).toBe('name,box,free');
  });
  it('resets to the original, and can undo that', () => {
    store().update(['box'], { x: 500 });
    store().reset();
    expect(text('box')?.x).toBe(0);
    store().undo();
    expect(text('box')?.x).toBe(500);
  });
});

describe('two-page cards', () => {
  const ids = () => store().document.elements.map((e) => e.id).join();
  beforeEach(() => {
    const doc = createBlankDocument();
    doc.elements = [createText({ id: 'front', text: '{{personName}}' })];
    doc.otherPage = { background: { fill: '#FF0000' }, elements: [createText({ id: 'inside', text: 'Welcome' })] };
    store().load(doc, { designId: 'd', name: 'Test', templateId: null });
  });
  it('turns the page without marking the design as changed', () => {
    store().select(['front']);
    store().showPage(2);
    expect(ids()).toBe('inside');
    expect(store().document.background.fill).toBe('#FF0000');
    expect(store()).toMatchObject({ selection: [], saveState: 'clean', past: [] });
    store().showPage(2);
    expect(ids()).toBe('inside');
    store().showPage(1);
    expect(ids()).toBe('front');
    expect(store().document.shown).toBeUndefined();
  });
  it('edits one page at a time, shares the details, and undoes on the right page', () => {
    store().showPage(2);
    store().update(['inside'], { x: 77 });
    store().setField('personName', 'Asha');
    store().showPage(1);
    expect(store().document.fields.find((f) => f.key === 'personName')?.value).toBe('Asha');
    store().undo(); store().undo();
    expect(ids()).toBe('inside');
    expect(store().document.elements[0].x).toBe(0);
  });
  it('lists pages in order whichever one is open, and resizes both', () => {
    store().showPage(2);
    const [one, two] = pagesOf(store().document);
    expect([one.elements[0].id, two.elements[0].id]).toEqual(['front', 'inside']);
    expect(one.otherPage ?? two.otherPage ?? two.shown).toBeUndefined();
    expect(fromPageOne(store().document).elements[0].id).toBe('front');
    const small = resizeDocument(store().document, 750, 1050);
    expect(pagesOf(small).map((p) => p.elements[0].width)).toEqual([150, 150]);
  });
  it('ignores page changes on a one-page card', () => {
    const doc = createBlankDocument();
    store().load(doc, { designId: 'd', name: 'Test', templateId: null });
    store().showPage(2);
    expect(store().document).toBe(doc);
  });
});
