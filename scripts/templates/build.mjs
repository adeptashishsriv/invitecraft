/* Writes the template, decoration and pattern JSON used by the app.
   Usage: npm run templates (then npm run previews to refresh the pictures). */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { decorations, patterns } from './art.mjs';
import { templates } from './designs.mjs';

const data = new URL('../../src/data/', import.meta.url);
const write = (path, value, pretty = false) =>
  writeFileSync(new URL(path, data), `${JSON.stringify(value, null, pretty ? 2 : 0)}\n`);
const clear = (dir) => {
  mkdirSync(new URL(dir, data), { recursive: true });
  for (const f of readdirSync(new URL(dir, data))) rmSync(new URL(dir + f, data));
};

clear('decorations/');
for (const d of decorations) write(`decorations/${d.id}.json`, d);
write('decorations/index.json', decorations.map(({ layers: _layers, ...rest }) => rest), true);
write('patterns.json', patterns);

clear('templates/');
const ids = new Set();
for (const t of templates) {
  if (ids.has(t.id)) throw new Error(`Duplicate template id ${t.id}`);
  ids.add(t.id);
  write(`templates/${t.id}.json`, t, true);
}

const colorsOf = (value, out = []) => {
  if (typeof value === 'string') { if (/^#[0-9A-F]{6}$/i.test(value)) out.push(value.toUpperCase()); }
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => colorsOf(v, out));
  return out;
};
write('template-index.json', templates.map((t) => {
  const { elements, background, otherPage, fields: _, ...rest } = t;
  const palette = [...new Set([...colorsOf(background), ...colorsOf(elements)])].slice(0, 5);
  return { ...rest, palette, hasPhoto: !t.tags.includes('qr code') && [...elements, ...(otherPage?.elements ?? [])].some((e) => e.type === 'image'), ...(otherPage ? { pages: 2 } : {}) };
}), true);
console.log(`${templates.length} templates, ${decorations.length} decorations, ${patterns.length} patterns`);
