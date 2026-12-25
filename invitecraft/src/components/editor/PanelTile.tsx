import type { ReactNode } from 'react';
import { addDraggable, DRAG_TYPE, type Draggable } from '@/features/editor/actions';
import { cn } from '@/utils';

/** Click to add, or drag onto the card. */
export const PanelTile = ({ item, label, children, className }: { item: Draggable; label: string; children: ReactNode; className?: string }) => (
  <button
    type="button" aria-label={`Add ${label}`} title={label} draggable
    onClick={() => addDraggable(item)}
    onDragStart={(e) => { e.dataTransfer.setData(DRAG_TYPE, JSON.stringify(item)); e.dataTransfer.effectAllowed = 'copy'; }}
    className={cn('relative grid aspect-square place-items-center rounded-2xl bg-mist p-2.5 ring-ink/15 transition-shadow hover:ring-2', className)}
  >
    {children}
  </button>
);
