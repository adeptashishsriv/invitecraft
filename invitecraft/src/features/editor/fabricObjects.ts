/* Fabric objects that draw our document elements. Each one keeps a reference
   to its element; the element stays the single source of truth. */
import { cache, FabricObject, Gradient as FabricGradient, StaticCanvas, Textbox } from 'fabric';
import type { Background, CardDocument, DesignElement, FieldDefinition, ImageElement, PaintLayer, TextElement } from '@/types';
import { resolveText } from '@/features/templates/placeholders';
import { decorationLayers, faceKey, flatColor } from './assets';
import { gradientLine, paintBackground, paintLayers, paintPhoto } from './canvasPaint';
import { borderLayers, shapeLayers } from './paths';

const INDIC = /[\u0900-\u097F]/;

export class BackgroundObject extends FabricObject {
  background: Background;
  constructor(background: Background, width: number, height: number) {
    super({ originX: 'left', originY: 'top', left: 0, top: 0, width, height, strokeWidth: 0, selectable: false, evented: false, objectCaching: false });
    this.background = background;
  }
  override _render(ctx: CanvasRenderingContext2D) {
    ctx.translate(-this.width / 2, -this.height / 2);
    paintBackground(ctx, this.background, this.width, this.height);
  }
}

/** Shapes, borders, decorations and photos. */
export class ArtObject extends FabricObject {
  element!: DesignElement;
  showPlaceholder = true;
  private layers: PaintLayer[] = [];
  private artWidth = 1;
  private artHeight = 1;

  constructor(element: DesignElement) {
    super({ originX: 'center', originY: 'center', strokeWidth: 0, objectCaching: false });
    this.apply(element);
  }

  apply(element: DesignElement) {
    this.element = element;
    this.artWidth = element.width;
    this.artHeight = element.height;
    if (element.type === 'decoration') {
      const art = decorationLayers(element);
      this.layers = art.layers;
      this.artWidth = art.width;
      this.artHeight = art.height;
    } else if (element.type === 'shape') this.layers = shapeLayers(element);
    else if (element.type === 'border') this.layers = borderLayers(element);
    this.set({
      left: element.x + element.width / 2,
      top: element.y + element.height / 2,
      width: element.width,
      height: element.height,
      scaleX: 1,
      scaleY: 1,
      angle: element.angle,
      opacity: element.opacity,
    });
    this.setCoords();
  }

  override _render(ctx: CanvasRenderingContext2D) {
    const el = this.element;
    ctx.save();
    if (el.type === 'image') {
      // While a photo is being resized, draw it at its live size, undistorted.
      const live: ImageElement = { ...el, width: el.width * this.scaleX, height: el.height * this.scaleY };
      ctx.scale(1 / this.scaleX, 1 / this.scaleY);
      ctx.translate(-live.width / 2, -live.height / 2);
      paintPhoto(ctx, live, this.showPlaceholder);
    } else {
      if (el.type === 'decoration') ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
      ctx.scale(el.width / this.artWidth, el.height / this.artHeight);
      ctx.translate(-this.artWidth / 2, -this.artHeight / 2);
      paintLayers(ctx, this.layers, this.artWidth, this.artHeight);
    }
    ctx.restore();
  }
}

export class TextObject extends Textbox {
  element!: TextElement;

  constructor(element: TextElement, fields: FieldDefinition[]) {
    super('', {
      originX: 'center', originY: 'center', strokeWidth: 0, objectCaching: false,
      splitByGrapheme: false, lockScalingFlip: true,
    });
    this.cursorWidth = 4;
    this.cursorColor = '#BE185D';
    this.apply(element, fields);
  }

  apply(element: TextElement, fields: FieldDefinition[]) {
    this.element = element;
    let text = resolveText(element.text, fields);
    if (element.uppercase) text = text.toLocaleUpperCase();
    const face = faceKey(element.fontFamily, element.bold, element.italic);
    this.set({
      text,
      width: element.width,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      fontFamily: element.fontFamily,
      fontSize: element.fontSize,
      fontWeight: face.startsWith('7') ? 700 : 400,
      fontStyle: face.endsWith('i') ? 'italic' : 'normal',
      underline: element.underline,
      textAlign: element.align,
      lineHeight: element.lineHeight,
      // Spacing would tear Devanagari conjuncts apart.
      charSpacing: INDIC.test(text) ? 0 : element.letterSpacing,
      opacity: element.opacity,
    });
    this.fitToLines(element);
    // A Textbox widens itself for a very long word; shrink the type instead.
    if (this.width > element.width + 0.5) {
      this.set({ fontSize: this.fontSize * (element.width / this.width) * 0.995, width: element.width });
    }
    this.set({
      left: element.x + element.width / 2,
      top: element.y + this.height / 2,
      angle: element.angle,
      fill: this.toFabricFill(element),
    });
    // Rotated text turns around the centre of its own box.
    this.setCoords();
  }

  private fitToLines(element: TextElement) {
    if (!element.maxLines) return;
    const floor = element.fontSize * 0.35;
    while (
      (this.textLines.length > Math.max(element.maxLines, 1) || this.width > element.width + 0.5) &&
      this.fontSize > floor
    ) {
      this.set({ fontSize: this.fontSize * 0.96, width: element.width });
    }
  }

  private toFabricFill(element: TextElement) {
    if (typeof element.fill === 'string') return element.fill;
    const { width: w, height: h } = this;
    if (element.fill.type === 'radial') return flatColor(element.fill);
    const [x1, y1, x2, y2] = gradientLine(element.fill.angle, w, h);
    return new FabricGradient({
      type: 'linear',
      gradientUnits: 'pixels',
      coords: { x1, y1, x2, y2 },
      colorStops: element.fill.stops,
    });
  }

  /** Each line with its position relative to the box's top-left corner. */
  getLayout() {
    const rows: { text: string; x: number; baseline: number; width: number }[] = [];
    let top = 0;
    for (let i = 0; i < this._textLines.length; i++) {
      const full = this.fontSize * this._fontSizeMult;
      rows.push({
        text: this._textLines[i].join(''),
        x: this._getLineLeftOffset(i),
        baseline: top + full * (1 - this._fontSizeFraction),
        width: this.getLineWidth(i),
      });
      top += this.getHeightOfLine(i);
    }
    return rows;
  }
}

export type CardObject = ArtObject | TextObject;

export const isCardObject = (o: unknown): o is CardObject => o instanceof ArtObject || o instanceof TextObject;

export const createObject = (el: DesignElement, fields: FieldDefinition[]): CardObject =>
  el.type === 'text' ? new TextObject(el, fields) : new ArtObject(el);

/** Forget measured widths; call after new fonts arrive. */
export const clearFontCache = () => cache.clearFontCache();

/** Draw a document off screen at any scale. Assets must be loaded first. */
export function renderToCanvas(doc: CardDocument, scale: number, options: { placeholders?: boolean } = {}): HTMLCanvasElement {
  const target = document.createElement('canvas');
  const canvas = new StaticCanvas(target, {
    width: Math.round(doc.width * scale),
    height: Math.round(doc.height * scale),
    enableRetinaScaling: false,
    renderOnAddRemove: false,
    skipOffscreen: false,
  });
  canvas.setViewportTransform([target.width / doc.width, 0, 0, target.height / doc.height, 0, 0]);
  canvas.add(new BackgroundObject(doc.background, doc.width, doc.height));
  for (const el of doc.elements) {
    const object = createObject(el, doc.fields);
    if (object instanceof ArtObject) object.showPlaceholder = options.placeholders ?? false;
    canvas.add(object);
  }
  canvas.renderAll();
  // Copy the pixels out: disposing a Fabric canvas clears its element.
  const out = document.createElement('canvas');
  out.width = target.width;
  out.height = target.height;
  out.getContext('2d')?.drawImage(target, 0, 0);
  void canvas.dispose();
  return out;
}
