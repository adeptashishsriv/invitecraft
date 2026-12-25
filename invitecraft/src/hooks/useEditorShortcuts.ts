import { useEffect } from 'react';
import { useEditorStore } from '@/store/editorStore';
import type { DesignElement } from '@/types';

export const SHORTCUTS: [string, string][] = [
  ['Ctrl/⌘ Z', 'Undo'], ['Ctrl/⌘ Shift Z', 'Redo'], ['Ctrl/⌘ S', 'Save'], ['Ctrl/⌘ C, V', 'Copy, paste'],
  ['Ctrl/⌘ D', 'Duplicate'], ['Ctrl/⌘ A', 'Select all'], ['Delete', 'Remove'], ['Arrow keys', 'Move (Shift: further)'],
  ['Ctrl/⌘ ] or [', 'Forward or backward'], ['Ctrl/⌘ + or −', 'Zoom'], ['Esc', 'Deselect'],
];

let clipboard: DesignElement[] = [];

export function useEditorShortcuts(o: { save(): void; zoomBy(factor: number): void; isEditingText(): boolean }) {
  const { save, zoomBy, isEditingText } = o;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = isEditingText() || target.matches('input, textarea, select, [contenteditable="true"]');
      const inWidget = target.closest('[role="dialog"], [role="slider"], [role="listbox"], [role="menu"], [role="tablist"]') !== null;
      const s = useEditorStore.getState();
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const run = (action: () => void) => { e.preventDefault(); action(); };

      if (mod && key === 's') return run(save);
      if (typing || inWidget) return;
      if (mod) {
        if (key === 'z') return run(e.shiftKey ? s.redo : s.undo);
        if (key === 'y') return run(s.redo);
        if (key === 'd') return run(s.duplicateSelected);
        if (key === 'a') return run(() => s.select(s.document.elements.filter((el) => !el.locked).map((el) => el.id)));
        if (key === 'c' && s.selection.length) return run(() => { clipboard = s.document.elements.filter((el) => s.selection.includes(el.id)); });
        if (key === 'v' && clipboard.length) return run(() => s.paste(clipboard));
        if (key === ']') return run(() => s.arrange('forward'));
        if (key === '[') return run(() => s.arrange('backward'));
        if (key === '=' || key === '+') return run(() => zoomBy(1.2));
        if (key === '-') return run(() => zoomBy(1 / 1.2));
        return;
      }
      if (!s.selection.length) return;
      const step = e.shiftKey ? 30 : 3;
      switch (e.key) {
        case 'Delete':
        case 'Backspace': return run(s.removeSelected);
        case 'Escape': return run(() => s.select([]));
        case 'ArrowLeft': return run(() => s.moveSelected(-step, 0));
        case 'ArrowRight': return run(() => s.moveSelected(step, 0));
        case 'ArrowUp': return run(() => s.moveSelected(0, -step));
        case 'ArrowDown': return run(() => s.moveSelected(0, step));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save, zoomBy, isEditingText]);
}
