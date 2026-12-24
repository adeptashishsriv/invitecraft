/* Keeps a Fabric canvas and the editor store in step. The store owns the
   document; Fabric only draws it and reports what the person did to it. */
import { ActiveSelection, Canvas, Point, util, type FabricObject, type TPointerEvent } from 'fabric';
import type { CardDocument, DesignElement } from '@/types';
import { clamp } from '@/utils';
import { useEditorStore } from '@/store/editorStore';
import { loadDocumentAssets } from './assets';
import { ArtObject, BackgroundObject, createObject, isCardObject, TextObject, type CardObject } from './fabricObjects';

/** Room around the card, so that handles beyond its edge stay reachable. */
export const CANVAS_PADDING = typeof window !== 'undefined' && window.innerWidth < 640 ? 24 : 48;
const MAX_CANVAS_SIDE = 4200;
const ACCENT = '#BE185D';

class CardCanvas extends Canvas {
  cardWidth = 1;
  cardHeight = 1;
  override _renderObjects(ctx: CanvasRenderingContext2D, objects: FabricObject[]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.cardWidth, this.cardHeight);
    ctx.clip();
    super._renderObjects(ctx, objects);
    ctx.restore();
  }
}

export interface ControllerCallbacks {
  /** A picture was double-clicked. */
  onOpenImage(id: string): void;
  onError(message: string): void;
  onZoom(zoom: number): void;
}

export class CanvasController {
  private canvas: CardCanvas;
  private objects = new Map<string, CardObject>();
  private background: BackgroundObject;
  private shown: CardDocument | null = null;
  private shownSelection: string[] = [];
  private busy = false;
  private sequence = 0;
  private guides: { x: number[]; y: number[] } = { x: [], y: [] };
  private unsubscribe: () => void;
  private disposed = false;
  zoom = 0.3;

  constructor(element: HTMLCanvasElement, private callbacks: ControllerCallbacks) {
    this.canvas = new CardCanvas(element, {
      preserveObjectStacking: true,
      renderOnAddRemove: false,
      selectionColor: 'rgba(190, 24, 93, 0.08)',
      selectionBorderColor: ACCENT,
      stopContextMenu: false,
      targetFindTolerance: 6,
    });
    const doc = useEditorStore.getState().document;
    this.background = new BackgroundObject(doc.background, doc.width, doc.height);
    this.canvas.add(this.background);
    this.listen();
    this.unsubscribe = useEditorStore.subscribe(() => void this.sync());
    void this.sync();
  }

  dispose() {
    this.disposed = true;
    this.unsubscribe();
    void this.canvas.dispose();
  }

  /* Store -> canvas ------------------------------------------------------- */

  async sync() {
    const turn = ++this.sequence;
    const { document: doc } = useEditorStore.getState();
    if (doc !== this.shown) {
      try {
        await loadDocumentAssets(doc);
      } catch (error) {
        this.callbacks.onError(error instanceof Error ? error.message : 'Something could not be loaded.');
      }
      if (this.disposed || turn !== this.sequence) return;
      this.draw(doc);
    }
    this.syncSelection();
    this.canvas.requestRenderAll();
  }

  private draw(doc: CardDocument) {
    const sized = !this.shown || this.shown.width !== doc.width || this.shown.height !== doc.height;
    const fieldsChanged = this.shown?.fields !== doc.fields;
    this.busy = true;
    // Objects inside a multi-selection use relative coordinates; release them.
    if (this.canvas.getActiveObject() instanceof ActiveSelection) {
      this.canvas.discardActiveObject();
      this.shownSelection = [];
    }
    if (sized || this.shown?.background !== doc.background) {
      this.background.background = doc.background;
      this.background.set({ width: doc.width, height: doc.height });
      this.background.setCoords();
    }
    const alive = new Set(doc.elements.map((e) => e.id));
    for (const [id, object] of this.objects) {
      if (!alive.has(id)) {
        this.canvas.remove(object);
        this.objects.delete(id);
      }
    }
    doc.elements.forEach((el, i) => {
      let object = this.objects.get(el.id);
      if (!object) {
        object = createObject(el, doc.fields);
        this.objects.set(el.id, object);
        this.canvas.add(object);
      } else if (object instanceof TextObject && el.type === 'text') {
        if (!object.isEditing && (object.element !== el || fieldsChanged)) object.apply(el, doc.fields);
      } else if (object instanceof ArtObject && object.element !== el) {
        object.apply(el);
      }
      this.applyInteraction(object, el);
      if (this.canvas.getObjects().indexOf(object) !== i + 1) this.canvas.moveObjectTo(object, i + 1);
    });
    this.shown = doc;
    this.busy = false;
    if (sized) this.setZoom(this.zoom);
  }

  private applyInteraction(object: CardObject, el: DesignElement) {
    const free = !el.locked;
    object.set({
      hasControls: free,
      lockMovementX: !free,
      lockMovementY: !free,
      hoverCursor: free ? 'move' : 'default',
      borderColor: ACCENT,
      borderScaleFactor: 1.6,
      cornerColor: '#FFFFFF',
      cornerStrokeColor: ACCENT,
      cornerStyle: 'circle',
      cornerSize: 13,
      touchCornerSize: 34,
      transparentCorners: false,
      padding: 4,
      snapAngle: 15,
      snapThreshold: 4,
      lockScalingFlip: true,
    });
    if (object instanceof TextObject) object.editable = free;
    const sides = el.type !== 'decoration' && el.type !== 'text';
    object.setControlsVisibility({ mt: sides, mb: sides, ml: el.type !== 'decoration', mr: el.type !== 'decoration' });
  }

  private syncSelection() {
    const { selection } = useEditorStore.getState();
    const same = selection.length === this.shownSelection.length && selection.every((id, i) => id === this.shownSelection[i]);
    if (same) return;
    this.busy = true;
    const objects = selection.map((id) => this.objects.get(id)).filter((o): o is CardObject => o !== undefined);
    if (objects.length === 0) this.canvas.discardActiveObject();
    else if (objects.length === 1) this.canvas.setActiveObject(objects[0]);
    else this.canvas.setActiveObject(this.group(objects));
    this.shownSelection = selection;
    this.busy = false;
  }

  private group(objects: CardObject[]) {
    this.canvas.discardActiveObject();
    const selection = new ActiveSelection(objects, { canvas: this.canvas, lockScalingFlip: true });
    selection.set({
      borderColor: ACCENT, cornerColor: '#FFFFFF', cornerStrokeColor: ACCENT, cornerStyle: 'circle', cornerSize: 13,
      touchCornerSize: 34, transparentCorners: false, hasControls: objects.every((o) => !o.element.locked),
      lockMovementX: objects.some((o) => o.element.locked), lockMovementY: objects.some((o) => o.element.locked),
    });
    selection.setControlsVisibility({ mt: false, mb: false, ml: false, mr: false });
    return selection;
  }

  /* Canvas -> store --------------------------------------------------------- */

  private listen() {
    const { canvas } = this;
    const onSelect = () => {
      if (this.busy) return;
      const active = canvas.getActiveObjects().filter(isCardObject);
      const ids = active.map((o) => o.element.id);
      if (active.length > 1 && canvas.getActiveObject() instanceof ActiveSelection) {
        this.busy = true;
        canvas.setActiveObject(this.group(active));
        this.busy = false;
      }
      this.shownSelection = ids;
      useEditorStore.getState().select(ids);
    };
    canvas.on('selection:created', onSelect);
    canvas.on('selection:updated', onSelect);
    canvas.on('selection:cleared', onSelect);

    canvas.on('object:modified', ({ target }) => {
      this.guides = { x: [], y: [] };
      const objects = target instanceof ActiveSelection ? target.getObjects() : [target];
      const next = new Map<string, DesignElement>();
      for (const o of objects) if (isCardObject(o)) next.set(o.element.id, readBack(o));
      if (next.size) useEditorStore.getState().update([...next.keys()], (el) => next.get(el.id) ?? el);
    });
    canvas.on('object:moving', ({ target }) => this.snap(target));
    canvas.on('object:resizing', () => { this.guides = { x: [], y: [] }; });
    canvas.on('mouse:up', () => {
      if (this.guides.x.length || this.guides.y.length) {
        this.guides = { x: [], y: [] };
        canvas.requestRenderAll();
      }
    });
    canvas.on('mouse:dblclick', ({ target }) => {
      if (target instanceof ArtObject && target.element.type === 'image' && !target.element.locked) {
        this.callbacks.onOpenImage(target.element.id);
      }
    });
    canvas.on('text:editing:exited', ({ target }) => {
      if (!(target instanceof TextObject)) return;
      const { document: doc, editText } = useEditorStore.getState();
      const typed = target.text;
      const before = target.element;
      editText(before.id, typed);
      // Unchanged text still needs its fitted size back.
      if (useEditorStore.getState().document === doc) {
        target.apply(before, doc.fields);
        canvas.requestRenderAll();
      }
    });
    canvas.on('after:render', ({ ctx }) => this.drawGuides(ctx));
  }

  /** Line up with the card and with other elements while dragging. */
  private snap(target: FabricObject) {
    const doc = this.shown;
    if (!doc) return;
    const reach = 7 / this.zoom;
    const box = target.getBoundingRect();
    const moving = new Set<FabricObject>(target instanceof ActiveSelection ? target.getObjects() : [target]);
    const xs = [doc.width / 2];
    const ys = [doc.height / 2];
    for (const o of this.objects.values()) {
      if (moving.has(o) || o.element.type === 'border') continue;
      const b = o.getBoundingRect();
      if (b.width > doc.width * 0.95) continue;
      xs.push(b.left, b.left + b.width / 2, b.left + b.width);
      ys.push(b.top, b.top + b.height / 2, b.top + b.height);
    }
    const nearest = (lines: number[], start: number, size: number) => {
      let best: { shift: number; line: number } | null = null;
      for (const line of lines) {
        for (const edge of [start + size / 2, start, start + size]) {
          const shift = line - edge;
          if (Math.abs(shift) < reach && (!best || Math.abs(shift) < Math.abs(best.shift))) best = { shift, line };
        }
      }
      return best;
    };
    const bx = nearest(xs, box.left, box.width);
    const by = nearest(ys, box.top, box.height);
    if (bx) target.left += bx.shift;
    if (by) target.top += by.shift;
    target.setCoords();
    this.guides = { x: bx ? [bx.line] : [], y: by ? [by.line] : [] };
  }

  private drawGuides(ctx: CanvasRenderingContext2D) {
    const doc = this.shown;
    if (!doc || (!this.guides.x.length && !this.guides.y.length)) return;
    const [k, , , , ox, oy] = this.canvas.viewportTransform;
    const r = this.canvas.getRetinaScaling();
    ctx.save();
    ctx.setTransform(r, 0, 0, r, 0, 0);
    ctx.strokeStyle = '#0E7C86';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (const x of this.guides.x) { ctx.moveTo(x * k + ox, oy); ctx.lineTo(x * k + ox, doc.height * k + oy); }
    for (const y of this.guides.y) { ctx.moveTo(ox, y * k + oy); ctx.lineTo(doc.width * k + ox, y * k + oy); }
    ctx.stroke();
    ctx.restore();
  }

  /* View ---------------------------------------------------------------------- */

  setZoom(zoom: number) {
    const { width, height } = useEditorStore.getState().document;
    const max = Math.min(2, MAX_CANVAS_SIDE / Math.max(width, height));
    this.zoom = clamp(zoom, 0.08, max);
    this.canvas.cardWidth = width;
    this.canvas.cardHeight = height;
    this.canvas.setDimensions({
      width: Math.round(width * this.zoom) + 2 * CANVAS_PADDING,
      height: Math.round(height * this.zoom) + 2 * CANVAS_PADDING,
    });
    this.canvas.setViewportTransform([this.zoom, 0, 0, this.zoom, CANVAS_PADDING, CANVAS_PADDING]);
    this.canvas.calcOffset();
    this.canvas.requestRenderAll();
    this.callbacks.onZoom(this.zoom);
  }

  /** Card coordinates of a pointer or drop event. */
  toCard(event: TPointerEvent): Point {
    this.canvas.calcOffset();
    return this.canvas.getScenePoint(event);
  }

  get isEditingText() {
    const active = this.canvas.getActiveObject();
    return active instanceof TextObject && active.isEditing;
  }

  startTextEditing(id: string) {
    const object = this.objects.get(id);
    if (object instanceof TextObject && !object.element.locked) {
      this.canvas.setActiveObject(object);
      object.enterEditing();
      object.selectAll();
    }
  }
}

/** Read an object's position and size back into its element. */
function readBack(object: CardObject): DesignElement {
  const m = util.qrDecompose(object.calcTransformMatrix());
  const angle = Math.round((((m.angle % 360) + 360) % 360) * 10) / 10;
  if (object instanceof TextObject) {
    const el = object.element;
    const scale = Math.abs(m.scaleX);
    const width = object.width * scale;
    const height = object.height * scale;
    const resized = Math.abs(scale - 1) > 0.001 || Math.abs(width - el.width) > 0.5;
    const next = { ...el, x: m.translateX - width / 2, y: m.translateY - height / 2, width, height, angle };
    if (resized) {
      next.fontSize = Math.round(object.fontSize * scale * 10) / 10;
      delete next.maxLines;
    }
    return next;
  }
  const el = object.element;
  const width = Math.max(4, el.width * Math.abs(m.scaleX));
  const height = Math.max(4, el.height * Math.abs(m.scaleY));
  return { ...el, x: m.translateX - width / 2, y: m.translateY - height / 2, width, height, angle };
}
