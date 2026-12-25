import type { CardDocument } from '@/types';
import { DPI, orientationOf } from '@/features/editor/document';
import { round } from '@/utils';

export interface CardSize {
  id: string;
  name: string;
  detail: string;
  /** Portrait dimensions in pixels at 300 DPI. */
  width: number;
  height: number;
}

export const CARD_SIZES: CardSize[] = [
  { id: '5x7', name: '5 × 7 in', detail: 'Classic invitation', width: 1500, height: 2100 },
  { id: '4x6', name: '4 × 6 in', detail: 'Postcard', width: 1200, height: 1800 },
  { id: 'a5', name: 'A5', detail: '148 × 210 mm', width: 1748, height: 2480 },
  { id: 'a4', name: 'A4', detail: '210 × 297 mm', width: 2480, height: 3508 },
  { id: 'square', name: 'Square', detail: '5 × 5 in', width: 1500, height: 1500 },
];

export const MM_PER_INCH = 25.4;
export const toPixels = (value: number, unit: 'in' | 'mm') => Math.round((unit === 'mm' ? value / MM_PER_INCH : value) * DPI);
export const fromPixels = (px: number, unit: 'in' | 'mm') => round((px / DPI) * (unit === 'mm' ? MM_PER_INCH : 1), unit === 'mm' ? 1 : 2);

export function matchSize(doc: Pick<CardDocument, 'width' | 'height'>): string {
  const short = Math.min(doc.width, doc.height);
  const long = Math.max(doc.width, doc.height);
  return CARD_SIZES.find((s) => s.width === short && s.height === long)?.id ?? 'custom';
}

export function sizeFor(id: string, orientation: 'portrait' | 'landscape') {
  const size = CARD_SIZES.find((s) => s.id === id) ?? CARD_SIZES[0];
  return orientation === 'landscape'
    ? { width: size.height, height: size.width }
    : { width: size.width, height: size.height };
}

export const describeSize = (doc: Pick<CardDocument, 'width' | 'height'>) =>
  `${fromPixels(doc.width, 'in')} × ${fromPixels(doc.height, 'in')} in, ${orientationOf(doc)}`;
