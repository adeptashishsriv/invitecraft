import { createBlankDocument, createShape, createText } from '@/features/editor/document';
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
