import { createBorder, createDecoration, createShape, createText, createBlankDocument, resizeDocument } from '@/features/editor/document';
import { borderLayers, shapePath, SHAPES } from '@/features/editor/paths';
import { formatDate, formatTime, resolveText, solePlaceholder } from '@/features/templates/placeholders';
import { setJpegDpi, setPngDpi } from '@/features/exports/imageMetadata';
import { matchSize, sizeFor, toPixels } from '@/features/exports/sizes';
import { contrast, findSpot, survey } from '@/features/exports/siteLink';
import { exportFileName } from '@/services/exportService';
import { slugify } from '@/utils';
import type { CardDocument, FieldDefinition } from '@/types';

const field = (key: string, value: string, type: FieldDefinition['type'] = 'text'): FieldDefinition => ({ key, label: key, type, value });

describe('placeholders', () => {
  const fields = [field('personName', 'Mia'), field('eventDate', '2027-02-14', 'date'), field('eventTime', '18:30', 'time'), field('venue', ''), field('address', '')];
  it('fills in values and formats dates and times', () => {
    expect(resolveText('For {{personName}}, {{eventDate}} at {{eventTime}}', fields)).toBe('For Mia, Sunday, 14 February 2027 at 6:30 PM');
    expect(resolveText('{{eventDate:day}}/{{eventDate:month}}/{{eventDate:year}}', fields)).toBe('14/February/2027');
  });
  it('drops lines whose details are all empty', () => {
    expect(resolveText('Join us\n{{venue}}, {{address}}\nRSVP', fields)).toBe('Join us\nRSVP');
  });
  it('leaves unknown placeholders and plain text alone', () => {
    expect(resolveText('{{unknown}} & co', fields)).toBe('{{unknown}} & co');
  });
  it('handles noon, midnight and free text', () => {
    expect(formatTime('00:05')).toBe('12:05 AM');
    expect(formatTime('12:00')).toBe('12:00 PM');
    expect(formatTime('sunset')).toBe('sunset');
    expect(formatDate('soon')).toBe('soon');
  });
  it('recognises text that is only one field', () => {
    expect(solePlaceholder(' {{personName}} ')).toBe('personName');
    expect(solePlaceholder("{{personName}}'s")).toBeNull();
  });
});

describe('resizeDocument', () => {
  const doc: CardDocument = {
    ...createBlankDocument(1500, 2100),
    elements: [
      createText({ id: 't', x: 150, y: 1000, width: 1200, fontSize: 100 }),
      createBorder({ id: 'b', x: 75, y: 75, width: 1350, height: 1950 }),
      createDecoration({ id: 'c', x: 800, y: -50, width: 750, height: 700 }),
      createShape({ id: 'p', x: 0, y: 0, width: 1500, height: 900 }),
    ],
  };
  const pick = (d: CardDocument, id: string) => d.elements.find((e) => e.id === id)!;
  it('scales a same-shape card evenly', () => {
    const out = resizeDocument(doc, 750, 1050);
    expect(pick(out, 't')).toMatchObject({ x: 75, y: 500, width: 600, fontSize: 50 });
  });
  it('centres content, keeps artwork in its corner and stretches borders, never artwork', () => {
    const out = resizeDocument(doc, 2100, 1500);
    const s = 1500 / 2100;
    const text = pick(out, 't');
    expect(text.x + text.width / 2).toBeCloseTo(1050);
    const corner = pick(out, 'c');
    expect(corner.x + corner.width).toBeCloseTo(2100 + 50 * s);
    expect(corner.width / corner.height).toBeCloseTo(750 / 700);
    const border = pick(out, 'b');
    expect(border.x).toBeCloseTo(75 * s);
    expect(border.x + border.width).toBeCloseTo(2100 - 75 * s);
    expect(pick(out, 'p')).toMatchObject({ x: 0, width: 2100 });
  });
  it('comes back exactly the same, however often the card is turned', () => {
    let card = doc;
    for (let i = 0; i < 10; i++) {
      const wide = resizeDocument(card, 2100, 1500);
      expect(pick(wide, 't')).toMatchObject({ fontSize: 71.4 });
      card = resizeDocument(resizeDocument(wide, 1200, 1800), 1500, 2100);
    }
    expect(card).toEqual(doc);
  });
  it('keeps changes made on the turned card, at the right size', () => {
    const wide = resizeDocument(doc, 2100, 1500);
    const edited = { ...wide, elements: wide.elements.map((e) => (e.id === 't' ? { ...e, y: e.y + 71.4286, opacity: 0.5 } : e)) };
    const back = pick(resizeDocument(edited, 1500, 2100), 't');
    expect(back).toMatchObject({ opacity: 0.5, fontSize: 100 });
    expect(back.y).toBeCloseTo(1100, 1);
    expect(back.width).toBeCloseTo(1200);
  });
  it('gives something added to the turned card a sensible place on the other side', () => {
    const wide = resizeDocument(doc, 2100, 1500);
    const back = resizeDocument({ ...wide, elements: [...wide.elements, createText({ id: 'new', x: 850, y: 700, width: 400, fontSize: 50 })] }, 1500, 2100);
    const text = pick(back, 'new');
    expect(text.x + text.width / 2).toBeCloseTo(750);
    expect(text.y).toBeCloseTo(980);
    expect(text).toMatchObject({ fontSize: 70 });
  });
  it('does not touch the original', () => {
    resizeDocument(doc, 2100, 1500);
    expect(doc.width).toBe(1500);
    expect(pick(doc, 't').x).toBe(150);
  });
});

describe('sizes', () => {
  it('knows the paper formats at 300 DPI', () => {
    expect(sizeFor('5x7', 'portrait')).toEqual({ width: 1500, height: 2100 });
    expect(sizeFor('a4', 'landscape')).toEqual({ width: 3508, height: 2480 });
    expect(matchSize({ width: 2100, height: 1500 })).toBe('5x7');
    expect(matchSize({ width: 1111, height: 1500 })).toBe('custom');
    expect(toPixels(148, 'mm')).toBe(1748);
  });
});

describe('file names', () => {
  it('uses the occasion and the names', () => {
    const fields = [field('brideName', 'Priya'), field('groomName', 'Rahul')];
    expect(exportFileName('Wedding', fields, 'x', 'pdf')).toBe('wedding-invitation-rahul-priya.pdf');
  });
  it('falls back to the design name and keeps Devanagari', () => {
    expect(exportFileName(undefined, [], 'Summer Party!', 'png')).toBe('invitation-summer-party.png');
    expect(slugify('शुभ विवाह')).toBe('शुभ-विवाह');
  });
});

describe('print resolution metadata', () => {
  it('writes 300 DPI into PNG', () => {
    const png = new Uint8Array(60);
    const out = setPngDpi(png, 300);
    const view = new DataView(out.buffer);
    expect(String.fromCharCode(...out.slice(37, 41))).toBe('pHYs');
    expect(view.getUint32(41)).toBe(11811);
    expect(out.length).toBe(81);
  });
  it('writes 300 DPI into JFIF JPEG', () => {
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
    expect([...setJpegDpi(jpg, 300).slice(13, 18)]).toEqual([1, 1, 44, 1, 44]);
  });
});

describe('paths', () => {
  it('draws every shape and border without NaN', () => {
    for (const s of SHAPES) expect(shapePath(s.id, 200, 120, 10)).not.toMatch(/NaN|undefined/);
    for (const style of ['line', 'double', 'rounded', 'notched', 'deco', 'scallop', 'beads', 'palace', 'corners', 'dashes']) {
      for (const l of borderLayers(createBorder({ style, width: 900, height: 1300 }))) expect(l.d).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('site link placement', () => {
  const card = { width: 100, height: 140 };
  const size = { width: 40, height: 6 };
  const picture = (paint: (x: number, y: number) => number) => {
    const data: number[] = [];
    for (let y = 0; y < card.height; y++) for (let x = 0; x < card.width; x++) data.push(...Array<number>(3).fill(paint(x, y)), 255);
    return { data, ...card };
  };
  const centre = (b: { x: number; width: number }) => b.x + b.width / 2;

  it('sits centred at the bottom of a plain card', () => {
    const spot = findSpot(picture(() => 255), size, card, [], [])!;
    expect(centre(spot)).toBeCloseTo(50);
    expect(spot.y + spot.height).toBeCloseTo(138);
    expect(spot).toMatchObject({ busy: 0, color: [255, 255, 255] });
  });
  it('never covers wording or a photo while there is room elsewhere', () => {
    const words = { x: 20, y: 128, width: 60, height: 12 };
    const spot = findSpot(picture(() => 255), size, card, [words], [])!;
    expect(spot.y + spot.height).toBeLessThanOrEqual(words.y);
    expect(findSpot(picture(() => 255), size, card, [{ x: 0, y: 90, width: 100, height: 50 }], [])).toBeNull();
    const photo = { x: 0, y: 100, width: 55, height: 40 };
    expect(findSpot(picture(() => 255), size, card, [], [photo])?.x).toBeGreaterThanOrEqual(55);
  });
  it('moves away from busy artwork', () => {
    const busyLeft = picture((x, y) => (x < 56 && (x + y) % 2 ? 0 : 255));
    expect(findSpot(busyLeft, size, card, [], [])?.x).toBeGreaterThanOrEqual(55);
  });
  it('measures how busy a place is and how well two colours stand apart', () => {
    expect(survey(picture((x) => (x < 25 ? 0 : 255)), { x: 0, y: 0, width: 100, height: 10 })).toEqual({ color: [255, 255, 255], busy: 0.25 });
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21);
  });
});
