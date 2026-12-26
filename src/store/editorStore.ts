/* Editor state. The document is immutable: every change makes a new one, which
   is what gives us undo, redo and cheap change detection on the canvas. */
import { create } from 'zustand';
import { createBlankDocument, turnPage } from '@/features/editor/document';
import { resolveText, solePlaceholder } from '@/features/templates/placeholders';
import type { Background, CardDocument, DesignElement } from '@/types';
import { createId } from '@/utils';

const HISTORY_LIMIT = 100;
const MERGE_WINDOW = 900;

export type SaveState = 'clean' | 'dirty' | 'saving' | 'saved' | 'error';

export interface DesignMeta {
  designId: string;
  name: string;
  templateId: string | null;
}

type Patch = Partial<Omit<DesignElement, 'type' | 'id'>> & Record<string, unknown>;

export interface EditorState extends DesignMeta {
  document: CardDocument;
  /** What Reset returns to. */
  original: CardDocument;
  selection: string[];
  past: CardDocument[];
  future: CardDocument[];
  saveState: SaveState;
  /** Bumped on every change, so that a save knows whether it is still current. */
  revision: number;

  load(document: CardDocument, meta: DesignMeta, saved?: boolean): void;
  /** Changes that share a mergeKey in quick succession become one undo step. */
  commit(change: (doc: CardDocument) => CardDocument, mergeKey?: string): void;
  undo(): void;
  redo(): void;
  reset(): void;
  /** Show page 1 or 2 of a two-page card. Not a change, so there is nothing to undo or save. */
  showPage(page: 1 | 2): void;
  select(ids: string[]): void;
  rename(name: string): void;
  setSaveState(state: SaveState): void;

  add(element: DesignElement): void;
  update(ids: string[], patch: Patch | ((el: DesignElement) => DesignElement), mergeKey?: string): void;
  editText(id: string, text: string, mergeKey?: string): void;
  setField(key: string, value: string): void;
  setBackground(patch: Partial<Background>, mergeKey?: string): void;
  removeSelected(): void;
  duplicateSelected(): void;
  paste(elements: DesignElement[]): void;
  moveSelected(dx: number, dy: number): void;
  arrange(direction: 'forward' | 'backward' | 'front' | 'back'): void;
  setLocked(locked: boolean): void;
}

let lastKey: string | undefined;
let lastTime = 0;

const blank = createBlankDocument();

export const useEditorStore = create<EditorState>()((set, get) => ({
  document: blank,
  original: blank,
  designId: '',
  name: 'Untitled invitation',
  templateId: null,
  selection: [],
  past: [],
  future: [],
  saveState: 'clean',
  revision: 0,

  load(document, meta, saved = false) {
    lastKey = undefined;
    set({
      ...meta, document, original: document, selection: [], past: [], future: [],
      saveState: saved ? 'saved' : 'clean', revision: get().revision + 1,
    });
  },

  commit(change, mergeKey) {
    const { document, past, selection, revision } = get();
    const next = change(document);
    if (next === document) return;
    const now = Date.now();
    const merge = mergeKey !== undefined && mergeKey === lastKey && now - lastTime < MERGE_WINDOW && past.length > 0;
    lastKey = mergeKey;
    lastTime = now;
    const ids = new Set(next.elements.map((e) => e.id));
    set({
      document: next,
      past: merge ? past : [...past.slice(-HISTORY_LIMIT + 1), document],
      future: [],
      selection: selection.filter((id) => ids.has(id)),
      saveState: 'dirty',
      revision: revision + 1,
    });
  },

  undo() {
    const { past, future, document, revision, selection } = get();
    const previous = past.at(-1);
    if (!previous) return;
    lastKey = undefined;
    const ids = new Set(previous.elements.map((e) => e.id));
    set({
      document: previous, past: past.slice(0, -1), future: [document, ...future],
      selection: selection.filter((id) => ids.has(id)), saveState: 'dirty', revision: revision + 1,
    });
  },

  redo() {
    const { past, future, document, revision, selection } = get();
    const [next, ...rest] = future;
    if (!next) return;
    lastKey = undefined;
    const ids = new Set(next.elements.map((e) => e.id));
    set({
      document: next, past: [...past, document], future: rest,
      selection: selection.filter((id) => ids.has(id)), saveState: 'dirty', revision: revision + 1,
    });
  },

  reset() {
    get().commit(() => get().original);
    set({ selection: [] });
  },

  showPage(page) {
    const { document } = get();
    if (!document.otherPage || page === (document.shown ?? 1)) return;
    lastKey = undefined;
    set({ document: turnPage(document), selection: [] });
  },

  select(ids) {
    const current = get().selection;
    if (ids.length === current.length && ids.every((id, i) => id === current[i])) return;
    set({ selection: ids });
  },

  rename(name) {
    if (name !== get().name) set({ name, saveState: 'dirty', revision: get().revision + 1 });
  },
  setSaveState: (saveState) => set({ saveState }),

  add(element) {
    get().commit((doc) => ({ ...doc, elements: [...doc.elements, element] }));
    set({ selection: [element.id] });
  },

  update(ids, patch, mergeKey) {
    const chosen = new Set(ids);
    get().commit(
      (doc) => ({
        ...doc,
        elements: doc.elements.map((el) =>
          chosen.has(el.id) ? (typeof patch === 'function' ? patch(el) : ({ ...el, ...patch } as DesignElement)) : el,
        ),
      }),
      mergeKey,
    );
  },

  editText(id, text, mergeKey) {
    get().commit((doc) => {
      const el = doc.elements.find((e) => e.id === id);
      if (el?.type !== 'text') return doc;
      const shown = resolveText(el.text, doc.fields);
      if (text === shown || (el.uppercase && text === shown.toLocaleUpperCase())) return doc;
      // Text that is just one field stays linked: typing here updates the form.
      const key = solePlaceholder(el.text);
      const field = key ? doc.fields.find((f) => f.key === key) : undefined;
      if (field && (field.type === 'text' || field.type === 'textarea') && text.trim()) {
        return { ...doc, fields: doc.fields.map((f) => (f.key === key ? { ...f, value: text } : f)) };
      }
      return { ...doc, elements: doc.elements.map((e) => (e.id === id ? { ...el, text } : e)) };
    }, mergeKey);
  },

  setField(key, value) {
    get().commit(
      (doc) => ({ ...doc, fields: doc.fields.map((f) => (f.key === key ? { ...f, value } : f)) }),
      `field:${key}`,
    );
  },

  setBackground(patch, mergeKey) {
    get().commit((doc) => ({ ...doc, background: { ...doc.background, ...patch } }), mergeKey);
  },

  removeSelected() {
    const chosen = new Set(get().selection);
    get().commit((doc) => {
      const elements = doc.elements.filter((el) => !chosen.has(el.id) || el.locked);
      return elements.length === doc.elements.length ? doc : { ...doc, elements };
    });
  },

  duplicateSelected() {
    const { document, selection } = get();
    get().paste(document.elements.filter((el) => selection.includes(el.id)));
  },

  paste(elements) {
    if (!elements.length) return;
    const copies = elements.map((el) => ({ ...el, id: createId(), x: el.x + 45, y: el.y + 45, locked: false }));
    get().commit((doc) => ({ ...doc, elements: [...doc.elements, ...copies] }));
    set({ selection: copies.map((c) => c.id) });
  },

  moveSelected(dx, dy) {
    get().update(get().selection, (el) => (el.locked ? el : { ...el, x: el.x + dx, y: el.y + dy }), 'nudge');
  },

  arrange(direction) {
    const chosen = new Set(get().selection);
    get().commit((doc) => {
      const list = [...doc.elements];
      if (direction === 'front' || direction === 'back') {
        const picked = list.filter((e) => chosen.has(e.id));
        const rest = list.filter((e) => !chosen.has(e.id));
        return { ...doc, elements: direction === 'front' ? [...rest, ...picked] : [...picked, ...rest] };
      }
      const step = direction === 'forward' ? 1 : -1;
      const order = direction === 'forward' ? [...list.keys()].reverse() : [...list.keys()];
      for (const i of order) {
        const j = i + step;
        if (chosen.has(list[i].id) && list[j] && !chosen.has(list[j].id)) [list[i], list[j]] = [list[j], list[i]];
      }
      return { ...doc, elements: list };
    });
  },

  setLocked(locked) {
    get().update(get().selection, { locked });
  },
}));
