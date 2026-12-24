/* Turns text into vector outlines with HarfBuzz, the shaping engine browsers
   use. Outlines keep every font exact in print, Devanagari conjuncts included,
   and need no font on the recipient's computer. */
import type * as HarfBuzz from 'harfbuzzjs';
import { faceKey, fontFileUrl, getFont } from '@/features/editor/assets';
import { round } from '@/utils';

type Hb = typeof HarfBuzz;
interface Face { font: HarfBuzz.Font; upem: number }

let hbModule: Promise<Hb> | undefined;
const faces = new Map<string, Promise<Face>>();

const loadHarfBuzz = () => (hbModule ??= import('harfbuzzjs'));

export async function loadOutlineFace(family: string, bold: boolean, italic: boolean): Promise<Face | null> {
  if (!getFont(family)) return null;
  const url = fontFileUrl(family, faceKey(family, bold, italic), 'ttf');
  let face = faces.get(url);
  if (!face) {
    face = (async () => {
      const [hb, response] = await Promise.all([loadHarfBuzz(), fetch(url)]);
      if (!response.ok) throw new Error(`The font "${family}" could not be loaded for export.`);
      const hbFace = new hb.Face(new hb.Blob(await response.arrayBuffer()));
      return { font: new hb.Font(hbFace), upem: hbFace.upem };
    })();
    face.catch(() => faces.delete(url));
    faces.set(url, face);
  }
  return face;
}

export interface OutlineOptions {
  text: string;
  x: number;
  baseline: number;
  fontSize: number;
  /** Extra space after each character, in the same unit as fontSize. */
  spacing: number;
}

/** Path data for one line of text, or null if the font lacks a character. */
export async function outlineText(face: Face, o: OutlineOptions): Promise<string | null> {
  const hb = await loadHarfBuzz();
  const buffer = new hb.Buffer();
  buffer.addText(o.text);
  buffer.guessSegmentProperties();
  // Browsers switch ligatures off when letters are spaced out; so do we.
  hb.shape(face.font, buffer, o.spacing ? [new hb.Feature('liga', 0), new hb.Feature('clig', 0)] : []);
  const infos = buffer.getGlyphInfos();
  const positions = buffer.getGlyphPositions();
  const k = o.fontSize / face.upem;
  let pen = o.x;
  let d = '';
  for (let i = 0; i < infos.length; i++) {
    if (infos[i].codepoint === 0) return null;
    const p = positions[i];
    const ox = pen + p.xOffset * k;
    const oy = o.baseline - p.yOffset * k;
    for (const { type, values } of face.font.glyphToJson(infos[i].codepoint)) {
      d += type;
      d += values.map((v, j) => round(j % 2 ? oy - v * k : ox + v * k, 2)).join(' ');
    }
    pen += p.xAdvance * k;
    if (infos[i + 1]?.cluster !== infos[i].cluster) pen += o.spacing;
  }
  return d;
}
