/* The Toran Cards document model. Plain JSON: no Fabric types leak in here. */

export interface GradientStop {
  offset: number;
  color: string;
}

export interface Gradient {
  type: 'linear' | 'radial';
  /** Degrees, clockwise, 0 = left to right. Ignored for radial gradients. */
  angle: number;
  stops: GradientStop[];
}

export type Fill = string | Gradient;

export interface PatternFill {
  id: string;
  color: string;
  /** 1 = the pattern's natural tile size. */
  scale: number;
  opacity: number;
}

export interface Background {
  fill: Fill;
  pattern?: PatternFill;
  /** Image URL or data URL, drawn to cover the whole card. */
  image?: string;
  imageOpacity?: number;
}

interface ElementBase {
  id: string;
  /** Top-left corner of the unrotated box, in card pixels (300 per inch). */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Degrees, clockwise, around the centre of the box. */
  angle: number;
  opacity: number;
  locked: boolean;
}

export interface TextElement extends ElementBase {
  type: 'text';
  /** May contain placeholders such as {{personName}} or {{eventDate:short}}. */
  text: string;
  fontFamily: string;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  uppercase: boolean;
  align: 'left' | 'center' | 'right';
  fill: Fill;
  lineHeight: number;
  /** Thousandths of an em. */
  letterSpacing: number;
  /** When set, the text shrinks so that it never needs more lines than this. */
  maxLines?: number;
}

export type PhotoMask = 'none' | 'rounded' | 'circle' | 'arch' | 'heart';

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageElement extends ElementBase {
  type: 'image';
  /** Empty string = an empty photo frame waiting for a picture. */
  src: string;
  mask: PhotoMask;
  /** Visible part of the source picture, as fractions from 0 to 1. */
  crop: CropRect;
  borderColor: string;
  borderWidth: number;
}

export interface ShapeElement extends ElementBase {
  type: 'shape';
  shape: string;
  fill: Fill;
  stroke: string;
  strokeWidth: number;
  radius: number;
}

export interface DecorationElement extends ElementBase {
  type: 'decoration';
  asset: string;
  /** Overrides for the colour slots that the artwork defines. */
  colors: Record<string, Fill>;
  flipX: boolean;
  flipY: boolean;
}

export interface BorderElement extends ElementBase {
  type: 'border';
  style: string;
  color: Fill;
  thickness: number;
}

export type DesignElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | DecorationElement
  | BorderElement;

export type ElementType = DesignElement['type'];

export type FieldType = 'text' | 'textarea' | 'date' | 'time';

export interface FieldDefinition {
  key: string;
  label: string;
  type: FieldType;
  value: string;
  hint?: string;
}

/** An editable card. Both templates and user designs carry one. */
export interface CardDocument {
  width: number;
  height: number;
  background: Background;
  elements: DesignElement[];
  fields: FieldDefinition[];
}

export type Orientation = 'portrait' | 'landscape' | 'square';
export type Tier = 'free' | 'premium';

export interface TemplateSummary {
  id: string;
  name: string;
  /** Main category id. */
  category: string;
  /** Other categories in which the template is also listed. */
  alsoIn: string[];
  subcategory: string;
  type: Tier;
  width: number;
  height: number;
  orientation: Orientation;
  description: string;
  tags: string[];
  palette: string[];
  featured: boolean;
  /** Higher = listed earlier under "Recommended". */
  rank: number;
  /** ISO date. */
  added: string;
  hasPhoto: boolean;
}

export interface Template
  extends Omit<TemplateSummary, 'palette' | 'hasPhoto'>,
    Omit<CardDocument, 'background'> {
  background: Background | string;
}

export interface Category {
  id: string;
  name: string;
  group: 'celebrations' | 'indian' | 'occasions';
  description: string;
  icon: string;
  color: string;
  /** Shown as filters on the category page. A template joins one through its `subcategory`. */
  subcategories?: { id: string; name: string }[];
}

export interface SavedDesign {
  id: string;
  name: string;
  templateId: string | null;
  createdAt: number;
  updatedAt: number;
  thumbnail: string;
  document: CardDocument;
  /** The account it belongs to. Null: it lives in this browser only. */
  ownerId?: string | null;
  /** The copy in the account that this one was last equal to. */
  sync?: { version: string; updatedAt: number };
}

/** A deletion that the account has not heard about yet. */
export interface PendingDeletion {
  id: string;
  ownerId: string;
  version: string | null;
}

export interface UploadedImage {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  createdAt: number;
}

/* Vector artwork ------------------------------------------------------- */

/** One painted path. `fill` and `stroke` hold a colour slot name or a colour. */
export interface ArtLayer {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

export interface Decoration {
  id: string;
  name: string;
  group: string;
  tier: Tier;
  width: number;
  height: number;
  /** Default colour of each slot. */
  colors: Record<string, string>;
  layers: ArtLayer[];
}

export interface PatternDefinition {
  id: string;
  name: string;
  width: number;
  height: number;
  layers: ArtLayer[];
}

/** A layer with its colours resolved, ready to paint. */
export interface PaintLayer {
  d: string;
  fill?: Fill;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

export interface FontDefinition {
  family: string;
  slug: string;
  category: string;
  devanagari: boolean;
  faces: string[];
}
