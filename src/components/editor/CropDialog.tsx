import { useRef, useState, type PointerEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { getImage } from '@/features/editor/assets';
import { useEditorStore } from '@/store/editorStore';
import type { CropRect, ImageElement } from '@/types';
import { clamp } from '@/utils';

type Handle = 'move' | 'nw' | 'ne' | 'sw' | 'se';
const MIN = 0.05;

/** Opens for the picture with this id; closed when there is none. */
export function CropDialog({ id, onClose }: { id: string | null; onClose(): void }) {
  const el = useEditorStore((s) => s.document.elements.find((e) => e.id === id));
  return (
    <Dialog open={el?.type === 'image' && el.src !== ''} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-2xl">{el?.type === 'image' && <Cropper key={el.id} el={el} onClose={onClose} />}</DialogContent>
    </Dialog>
  );
}

function Cropper({ el, onClose }: { el: ImageElement; onClose(): void }) {
  const update = useEditorStore((s) => s.update);
  const img = getImage(el.src);
  const W = img?.naturalWidth ?? 1;
  const H = img?.naturalHeight ?? 1;
  /** Shaped frames keep their shape; a plain picture may take any proportions. */
  const fixed = el.mask !== 'none';
  const ratio = el.width / el.height / (W / H); // in fractions of the picture

  const fit = (r: CropRect): CropRect => {
    if (!fixed) return r;
    const width = Math.min(r.width, r.height * ratio);
    const height = width / ratio;
    return { x: r.x + (r.width - width) / 2, y: r.y + (r.height - height) / 2, width, height };
  };
  const [crop, setCrop] = useState<CropRect>(() => fit(el.crop));
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: Handle; x: number; y: number; start: CropRect } | null>(null);

  const begin = (handle: Handle) => (e: PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    area.current?.setPointerCapture(e.pointerId);
    drag.current = { handle, x: e.clientX, y: e.clientY, start: crop };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    const box = area.current?.getBoundingClientRect();
    if (!d || !box) return;
    const dx = (e.clientX - d.x) / box.width;
    const dy = (e.clientY - d.y) / box.height;
    const s = d.start;
    if (d.handle === 'move') {
      setCrop({ ...s, x: clamp(s.x + dx, 0, 1 - s.width), y: clamp(s.y + dy, 0, 1 - s.height) });
      return;
    }
    // The corner opposite the handle stays where it is.
    const west = d.handle.endsWith('w');
    const north = d.handle.startsWith('n');
    const ax = west ? s.x + s.width : s.x;
    const ay = north ? s.y + s.height : s.y;
    const roomX = west ? ax : 1 - ax;
    const roomY = north ? ay : 1 - ay;
    let width = clamp(s.width + (west ? -dx : dx), MIN, roomX);
    let height = clamp(s.height + (north ? -dy : dy), MIN, roomY);
    if (fixed) {
      width = Math.min(Math.max(width, height * ratio), roomX, roomY * ratio);
      height = width / ratio;
    }
    setCrop({ x: west ? ax - width : ax, y: north ? ay - height : ay, width, height });
  };

  const apply = () => {
    const height = fixed ? el.height : el.width * ((crop.height * H) / (crop.width * W));
    update([el.id], { crop, height, y: el.y + (el.height - height) / 2 });
    onClose();
  };
  const pct = (v: number) => `${v * 100}%`;
  return (
    <>
      <DialogTitle>Crop photo</DialogTitle>
      <DialogDescription className="mt-1">Drag the corners, or drag inside the box to move it.</DialogDescription>
      <div className="mt-5 grid place-items-center rounded-2xl bg-ink p-4">
        <div ref={area} className="relative touch-none overflow-hidden select-none" onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
          <img src={el.src} alt="" draggable={false} className="block max-h-[52dvh] max-w-full" />
          <div data-testid="crop-box" onPointerDown={begin('move')} className="absolute cursor-move outline-2 outline-white" style={{ left: pct(crop.x), top: pct(crop.y), width: pct(crop.width), height: pct(crop.height), boxShadow: '0 0 0 9999px rgb(18 52 59 / 0.62)' }}>
            {(['nw', 'ne', 'sw', 'se'] as const).map((h) => (
              <span key={h} data-handle={h} onPointerDown={begin(h)} className="absolute grid size-11 place-items-center" style={{ [h.startsWith('n') ? 'top' : 'bottom']: 0, [h.endsWith('w') ? 'left' : 'right']: 0, cursor: h === 'nw' || h === 'se' ? 'nwse-resize' : 'nesw-resize' }}>
                <span className="size-5 rounded-full border-2 border-rani bg-white" />
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={() => setCrop(fit({ x: 0, y: 0, width: 1, height: 1 }))}>Show whole photo</Button>
        <Button onClick={apply}>Apply crop</Button>
      </div>
    </>
  );
}
