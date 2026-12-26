import { Minus, Plus, Scan } from 'lucide-react';
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type DragEvent, type Ref } from 'react';
import { toast } from 'sonner';
import { Tooltip } from '@/components/ui/tooltip';
import { addDraggable, addPhoto, DRAG_TYPE, importImages, type Draggable } from '@/features/editor/actions';
import { CANVAS_PADDING, CanvasController } from '@/features/editor/CanvasController';
import { useEditorStore } from '@/store/editorStore';
import { cn } from '@/utils';

export interface StageHandle { zoomBy(factor: number): void; isEditingText(): boolean }

export function CanvasStage({ ref, onOpenImage }: { ref: Ref<StageHandle>; onOpenImage(id: string): void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<CanvasController | null>(null);
  const fitted = useRef(true);
  const openImage = useRef(onOpenImage);
  openImage.current = onOpenImage;
  const [zoom, setZoom] = useState(0.3);
  const width = useEditorStore((s) => s.document.width);
  const height = useEditorStore((s) => s.document.height);
  const pageShown = useEditorStore((s) => (s.document.otherPage ? (s.document.shown ?? 1) : null));

  const fit = useCallback(() => {
    const box = scroller.current;
    if (!box || !controller.current) return;
    const { document: doc } = useEditorStore.getState();
    const room = 2 * CANVAS_PADDING;
    fitted.current = true;
    controller.current.setZoom(Math.min((box.clientWidth - room) / doc.width, (box.clientHeight - room) / doc.height));
  }, []);
  const zoomBy = useCallback((factor: number) => {
    if (!controller.current) return;
    fitted.current = false;
    controller.current.setZoom(controller.current.zoom * factor);
  }, []);
  const isEditingText = useCallback(() => controller.current?.isEditingText ?? false, []);
  useImperativeHandle(ref, () => ({ zoomBy, isEditingText }), [zoomBy, isEditingText]);

  useEffect(() => {
    // Fabric takes over its canvas element, so give each controller a new one.
    const element = document.createElement('canvas');
    host.current?.replaceChildren(element);
    const instance = new CanvasController(element, {
      onOpenImage: (id) => openImage.current(id),
      onError: (message) => toast.error(message),
      onZoom: setZoom,
    });
    controller.current = instance;
    fit();
    const observer = new ResizeObserver(() => { if (fitted.current) fit(); });
    if (scroller.current) observer.observe(scroller.current);
    return () => {
      observer.disconnect();
      controller.current = null;
      instance.dispose();
    };
  }, [fit]);

  useEffect(() => { if (fitted.current) fit(); }, [width, height, fit]);

  // Pinch to zoom, two fingers to pan, Ctrl or Cmd with the wheel to zoom.
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    let last: { distance: number; x: number; y: number } | null = null;
    const read = (t: TouchList) => ({
      distance: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY),
      x: (t[0].clientX + t[1].clientX) / 2,
      y: (t[0].clientY + t[1].clientY) / 2,
    });
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length !== 2) { last = null; return; }
      e.preventDefault();
      e.stopPropagation();
      const now = read(e.touches);
      if (last) {
        if (Math.abs(now.distance / last.distance - 1) > 0.005) zoomBy(now.distance / last.distance);
        box.scrollLeft -= now.x - last.x;
        box.scrollTop -= now.y - last.y;
      }
      last = now;
    };
    const onEnd = () => { last = null; };
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.004));
    };
    box.addEventListener('touchmove', onTouch, { passive: false, capture: true });
    box.addEventListener('touchend', onEnd);
    box.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      box.removeEventListener('touchmove', onTouch, { capture: true });
      box.removeEventListener('touchend', onEnd);
      box.removeEventListener('wheel', onWheel);
    };
  }, [zoomBy]);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    const at = controller.current?.toCard(e.nativeEvent as unknown as MouseEvent);
    if (!at) return;
    const data = e.dataTransfer.getData(DRAG_TYPE);
    if (data) addDraggable(JSON.parse(data) as Draggable, at);
    else if (e.dataTransfer.files.length) void importImages([...e.dataTransfer.files]).then((images) => images.forEach((i) => addPhoto(i, at)));
  };

  return (
    <div className="relative min-h-0 min-w-0 flex-1 bg-[#e6eeed]">
      <div ref={scroller} className="absolute inset-0 overflow-auto" onDragOver={(e) => e.preventDefault()} onDrop={onDrop} onPointerDown={(e) => { if (e.target === e.currentTarget) useEditorStore.getState().select([]); }}>
        <div className="pointer-events-none grid min-h-full w-max min-w-full place-items-center">
          <div className="pointer-events-auto relative" data-testid="stage">
            <div className="absolute rounded-[2px] bg-white shadow-lift" style={{ inset: CANVAS_PADDING }} aria-hidden />
            <div ref={host} className="relative" role="application" aria-label="Invitation canvas" />
          </div>
        </div>
      </div>
      {pageShown && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 rounded-full bg-white p-1 shadow-soft max-sm:bottom-2 max-sm:left-2 max-sm:translate-x-0" role="group" aria-label="Pages">
          {([1, 2] as const).map((n) => (
            <button key={n} type="button" aria-pressed={pageShown === n} onClick={() => useEditorStore.getState().showPage(n)} className={cn('h-10 rounded-full px-4 text-sm font-semibold', pageShown === n ? 'bg-blush text-rani-dark' : 'text-ink-soft hover:bg-mist')}>Page {n}</button>
          ))}
        </div>
      )}
      <div className="absolute right-4 bottom-4 flex items-center rounded-full max-sm:right-2 max-sm:bottom-2 max-sm:flex-col bg-white p-1 shadow-soft" role="group" aria-label="Zoom">
        <ZoomButton label="Zoom out" onClick={() => zoomBy(1 / 1.2)}><Minus className="size-4.5" /></ZoomButton>
        <output className="w-12 text-center text-sm tabular-nums max-sm:hidden" aria-live="off">{Math.round(zoom * 100)}%</output>
        <ZoomButton label="Zoom in" onClick={() => zoomBy(1.2)}><Plus className="size-4.5" /></ZoomButton>
        <ZoomButton label="Fit to screen" onClick={fit}><Scan className="size-4.5" /></ZoomButton>
      </div>
    </div>
  );
}

const ZoomButton = ({ label, onClick, children }: { label: string; onClick(): void; children: React.ReactNode }) => (
  <Tooltip label={label} side="top"><button type="button" aria-label={label} onClick={onClick} className="grid size-10 place-items-center rounded-full hover:bg-mist">{children}</button></Tooltip>
);
