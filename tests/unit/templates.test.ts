import { existsSync } from 'node:fs';
import { decorationList, fonts, patterns } from '@/features/editor/assets';
import { allElements, parseDocument, resizeDocument } from '@/features/editor/document';
import { BORDERS, SHAPES } from '@/features/editor/paths';
import { placeholderKeys } from '@/features/templates/placeholders';
import { categories, loadTemplateDocument, queryTemplates, templates, templatesIn } from '@/services/templateService';

describe('template library', () => {
  it('has the promised number of designs per occasion', () => {
    const own = (id: string) => templates.filter((t) => t.category === id).length;
    expect(templates.length).toBeGreaterThanOrEqual(30);
    expect(own('birthday')).toBeGreaterThanOrEqual(6);
    expect(own('wedding')).toBeGreaterThanOrEqual(6);
    expect(own('engagement')).toBeGreaterThanOrEqual(4);
    for (const id of ['anniversary', 'baby-shower', 'housewarming']) expect(own(id)).toBeGreaterThanOrEqual(3);
    expect(categories.filter((c) => c.group === 'indian').reduce((n, c) => n + own(c.id), 0)).toBeGreaterThanOrEqual(5);
  });

  it('gives every category several designs, free and premium', () => {
    for (const c of categories) {
      const list = templatesIn(c.id);
      expect(list.length, c.id).toBeGreaterThan(1);
      expect(new Set(list.map((t) => t.type)).size, `${c.id} tiers`).toBe(2);
    }
  });

  it.each(templates.map((t) => t.id))('%s is complete and editable', async (id) => {
    const doc = await loadTemplateDocument(id);
    const keys = new Set(doc.fields.map((f) => f.key));
    expect(doc.elements.filter((e) => e.type === 'text').length).toBeGreaterThan(2);
    for (const el of allElements(doc)) {
      if (el.type === 'text') {
        expect(fonts.some((f) => f.family === el.fontFamily), el.fontFamily).toBe(true);
        for (const key of placeholderKeys(el.text)) expect(keys.has(key), key).toBe(true);
        if (el.bold) expect(fonts.find((f) => f.family === el.fontFamily)?.faces).toContain('700');
        if (el.italic) expect(fonts.find((f) => f.family === el.fontFamily)?.faces.some((x) => x.endsWith('i'))).toBe(true);
      }
      if (el.type === 'decoration') expect(decorationList.some((d) => d.id === el.asset), el.asset).toBe(true);
      if (el.type === 'shape') expect(SHAPES.some((s) => s.id === el.shape), el.shape).toBe(true);
      if (el.type === 'border') expect(BORDERS.some((b) => b.id === el.style), el.style).toBe(true);
    }
    if (doc.background.pattern) expect(patterns.some((p) => p.id === doc.background.pattern?.id)).toBe(true);
    for (const size of ['', '-small', ...(doc.otherPage ? ['-2'] : [])]) expect(existsSync(`public/templates/${id}${size}.webp`)).toBe(true);
    // What chat apps show with a link to a card made from it.
    expect(existsSync(`public/images/chat/${id}.jpg`)).toBe(true);
  });

  it('has two-page Indian wedding cards that open with Ganesha and a mantra', async () => {
    const cards = templates.filter((t) => t.pages);
    expect(cards.length).toBeGreaterThan(4);
    for (const t of cards) {
      const doc = await loadTemplateDocument(t.id);
      expect(doc.shown).toBeUndefined();
      expect(doc.elements.some((e) => e.type === 'decoration' && e.asset.startsWith('ganesha')), t.id).toBe(true);
      expect(allElements(doc).some((e) => e.type === 'text' && /गणेशाय|गणपतये|वक्रतुण्ड|मङ्गलं/.test(e.text)), t.id).toBe(true);
    }
  });

  it('ships every font face it lists, for screen and for export', () => {
    for (const f of fonts) for (const face of f.faces) for (const ext of ['ttf', 'woff2']) expect(existsSync(`public/fonts/${f.slug}-${face}.${ext}`)).toBe(true);
  });

  it('never hands out the original definition', async () => {
    const a = await loadTemplateDocument('wedding-001');
    a.elements.length = 0;
    a.fields[0].value = 'changed';
    const b = await loadTemplateDocument('wedding-001');
    expect(b.elements.length).toBeGreaterThan(5);
    expect(b.fields[0].value).not.toBe('changed');
  });
});

describe('turning a card', () => {
  it.each(templates.map((t) => t.id))('%s keeps its size, also when it is saved and reopened in between', async (id) => {
    const doc = await loadTemplateDocument(id);
    const turn = (d: typeof doc) => resizeDocument(d, d.height, d.width);
    let card = doc;
    for (let i = 0; i < 6; i++) card = turn(card);
    expect(card).toEqual(doc);

    const reopen = (d: typeof doc) => parseDocument(JSON.parse(JSON.stringify(d)));
    for (let i = 0; i < 6; i++) card = reopen(turn(card));
    expect(card).toEqual(doc);
  });
});

describe('subcategories', () => {
  it('has designs for every industry, and no corporate design without one', () => {
    const industries = categories.find((c) => c.id === 'corporate')!.subcategories!.map((s) => s.id);
    for (const id of industries) expect(queryTemplates({ category: 'corporate', subcategory: id }).length, id).toBeGreaterThan(1);
    for (const t of templates.filter((x) => x.category === 'corporate')) expect(industries, t.id).toContain(t.subcategory);
  });
});

describe('New Year', () => {
  it('has designs for every age, and none without one', () => {
    const ages = categories.find((c) => c.id === 'new-year')!.subcategories!.map((s) => s.id);
    for (const id of ages) expect(queryTemplates({ category: 'new-year', subcategory: id }).length, id).toBeGreaterThanOrEqual(3);
    const own = templates.filter((t) => t.category === 'new-year');
    expect(own).toHaveLength(38);
    for (const t of own) expect(ages, t.id).toContain(t.subcategory);
  });

  it('has wishing cards and invitations for every age', () => {
    for (const { id } of categories.find((c) => c.id === 'new-year')!.subcategories!) {
      const all = queryTemplates({ category: 'new-year', subcategory: id });
      const wishes = queryTemplates({ category: 'new-year', subcategory: id, greeting: true });
      expect(wishes.length, id).toBeGreaterThanOrEqual(2);
      expect(all.length, id).toBeGreaterThan(wishes.length);
    }
  });
});

describe('queryTemplates', () => {
  it('searches names, tags and categories, requiring every word', () => {
    expect(queryTemplates({ search: 'dinosaur' }).map((t) => t.id)).toEqual(['birthday-003', 'new-year-026']);
    expect(queryTemplates({ search: 'dinosaur birthday' }).map((t) => t.id)).toEqual(['birthday-003']);
    expect(queryTemplates({ search: 'gold art deco' }).every((t) => t.tags.includes('art deco'))).toBe(true);
    expect(queryTemplates({ search: 'zzz' })).toEqual([]);
  });
  it('filters and sorts', () => {
    expect(queryTemplates({ tier: 'premium' }).every((t) => t.type === 'premium')).toBe(true);
    expect(queryTemplates({ orientation: 'landscape' }).every((t) => t.width > t.height)).toBe(true);
    const names = queryTemplates({ sort: 'name' }).map((t) => t.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(queryTemplates({ category: 'haldi' })[0].category).toBe('haldi');
  });
});

describe('parseDocument', () => {
  it('fills in defaults and repairs unsafe input', () => {
    const doc = parseDocument({
      width: 1e9, height: 700, background: 'red" onload="alert(1)',
      elements: [
        { type: 'text', text: 'Hi', fill: '"/><script>', fontFamily: 'Jost"<' },
        { type: 'image', src: 'https://tracker.example/x.png' },
        { type: 'mystery' }, null,
        { type: 'shape', id: 'a' }, { type: 'shape', id: 'a' },
      ],
    });
    expect(doc.width).toBe(4800);
    expect(doc.background.fill).toBe('#FFFFFF');
    expect(doc.elements).toHaveLength(4);
    expect(doc.elements[0]).toMatchObject({ fill: '#1F2937', fontFamily: 'Jost', align: 'center' });
    expect(doc.elements[1]).toMatchObject({ src: '' });
    expect(new Set(doc.elements.map((e) => e.id)).size).toBe(4);
    expect(doc.fields.map((f) => f.key)).toContain('rsvp');
  });
  it('keeps a second page, makes ids unique across both, and opens at page 1', () => {
    const page = (text: string) => ({ background: '#FFFFFF', elements: [{ type: 'text', id: 'same', text }, { type: 'image', src: 'https://tracker.example/x.png' }] });
    const doc = parseDocument({ width: 700, height: 700, ...page('inside'), otherPage: page('front'), shown: 2 });
    expect(doc.shown).toBeUndefined();
    expect(doc.elements[0]).toMatchObject({ text: 'front' });
    expect(doc.otherPage?.elements[0]).toMatchObject({ text: 'inside' });
    expect(doc.otherPage?.elements[1]).toMatchObject({ src: '' });
    expect(new Set(allElements(doc).map((e) => e.id)).size).toBe(4);
    expect(parseDocument({ elements: [], otherPage: 'nonsense' }).otherPage).toBeUndefined();
  });
  it('refuses things that are not designs', () => {
    expect(() => parseDocument({ hello: 1 })).toThrow(/not a Toran Cards design/);
  });
});
