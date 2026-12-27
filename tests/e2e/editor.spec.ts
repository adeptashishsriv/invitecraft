import { expect, test } from '@playwright/test';
import { bytesOf, clickCard, exportAs, jpegInfo, openEditor, pdfInfo, pngInfo, savedDesigns, waitForSave, watchErrors } from './helpers';

/** A 1200 x 800 test picture, made in the browser. */
async function picture(page: import('@playwright/test').Page) {
  const url = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1200; c.height = 800;
    const x = c.getContext('2d')!;
    x.fillStyle = '#2255cc'; x.fillRect(0, 0, 1200, 800);
    x.fillStyle = '#ffcc00'; x.fillRect(0, 0, 600, 400);
    return c.toDataURL('image/jpeg', 0.9);
  });
  return { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(url.split(',')[1], 'base64') };
}

test('event details update the card, save themselves and survive a reload', async ({ page }) => {
  const errors = watchErrors(page);
  await openEditor(page, 'wedding-001');
  await page.getByLabel("Bride's name").fill('Meenakshi');
  await page.getByLabel('Date').fill('2028-02-29');
  await waitForSave(page);
  await expect(page).toHaveURL(/design=/);
  await page.reload();
  await expect(page.getByLabel("Bride's name")).toHaveValue('Meenakshi');
  const [design] = await savedDesigns(page);
  expect(design.document.fields.find((f) => f.key === 'eventDate')?.value).toBe('2028-02-29');
  expect(errors).toEqual([]);
});

test('select, restyle, move, duplicate, lock, delete, undo and redo', async ({ page }) => {
  await openEditor(page, 'wedding-002');
  const at = await clickCard(page, 0.5, 0.43);
  await expect(page.getByRole('textbox', { name: 'Text', exact: true })).toHaveValue('Hannah');
  await page.getByRole('button', { name: 'Italic' }).click();
  await page.getByRole('button', { name: 'Underline' }).click();
  await page.getByRole('button', { name: 'Align text left' }).click();
  await page.getByLabel('Size (pt)').fill('40');
  await page.getByLabel('Size (pt)').press('Enter');
  await page.getByLabel('Text color hex value').fill('#AA0000');
  await page.getByLabel('Text color hex value').press('Enter');
  await page.getByRole('combobox', { name: 'Font' }).click();
  await page.getByRole('option', { name: 'Cinzel' }).click();
  await page.mouse.move(...at);
  await page.mouse.down();
  await page.mouse.move(at[0] + 40, at[1] + 90, { steps: 8 });
  await page.mouse.up();
  await waitForSave(page);
  let el = (await savedDesigns(page))[0].document.elements.find((e) => e.text === '{{brideName}}')!;
  expect(el).toMatchObject({ underline: true, italic: false, align: 'left', fill: '#AA0000', fontFamily: 'Cinzel' });
  expect(el.fontSize).toBeCloseTo((40 * 300) / 72, 1);
  expect(el.y as number).toBeGreaterThan(1000);

  const count = async () => (await savedDesigns(page))[0].document.elements.length;
  const start = await count();
  await page.getByRole('button', { name: 'Duplicate' }).click();
  await expect.poll(count).toBe(start + 1);
  await page.getByRole('button', { name: 'Lock', exact: true }).click();
  await page.locator('body').press('Delete');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect.poll(count).toBe(start);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect.poll(count).toBe(start + 1);
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect.poll(count).toBe(start);
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect.poll(async () => (await savedDesigns(page))[0].document.elements.find((e) => e.text === '{{brideName}}')?.fontFamily).toBe('Cormorant Garamond');
  el = (await savedDesigns(page))[0].document.elements.find((e) => e.text === '{{brideName}}')!;
  expect(el.fill).toBe('#2F4037');
});

test('typing on the card itself updates the linked field', async ({ page }) => {
  await openEditor(page, 'wedding-002');
  await clickCard(page, 0.5, 0.43, { double: true });
  await page.waitForTimeout(200);
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Rosalind');
  await clickCard(page, 0.04, 0.97);
  await expect(page.getByLabel("Bride's name")).toHaveValue('Rosalind');
});

test('resizing with a corner handle changes the type size, rotating changes the angle', async ({ page }) => {
  await openEditor(page);
  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await page.getByRole('button', { name: 'Add a heading' }).click();
  await waitForSave(page);
  const read = async () => (await savedDesigns(page))[0].document.elements[0] as { x: number; y: number; width: number; fontSize: number; angle: number };
  const before = await read();
  const stage = (await page.getByTestId('stage').boundingBox())!;
  const zoom = (stage.width - 96) / 1500;
  const toScreen = (x: number, y: number) => [stage.x + 48 + x * zoom, stage.y + 48 + y * zoom] as const;
  const height = before.fontSize * 1.13;
  const corner = toScreen(before.x + before.width, before.y + height);
  await page.mouse.move(corner[0] + 4, corner[1] + 4);
  await page.mouse.down();
  await page.mouse.move(corner[0] - 60, corner[1] - 10, { steps: 8 });
  await page.mouse.up();
  await expect.poll(async () => (await read()).fontSize).toBeLessThan(before.fontSize * 0.95);
  await page.getByLabel('Rotation').fill('30');
  await page.getByLabel('Rotation').press('Enter');
  await expect.poll(async () => (await read()).angle).toBe(30);
});

test('upload, frame, crop and fade a photo', async ({ page }) => {
  await openEditor(page, 'wedding-006');
  await page.getByRole('button', { name: 'Images', exact: true }).click();
  await page.getByTestId('image-input').first().setInputFiles(await picture(page));
  await waitForSave(page);
  const image = async () => (await savedDesigns(page))[0].document.elements.find((e) => e.type === 'image') as { src: string; mask: string; opacity: number; crop: { x: number; width: number } };
  expect((await image()).src).toMatch(/^data:image\/jpeg/);
  expect((await image()).mask).toBe('arch');
  await page.getByRole('button', { name: 'Crop' }).click();
  const box = (await page.getByTestId('crop-box').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 400, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Apply crop' }).click();
  await expect.poll(async () => (await image()).crop.width).toBeLessThan(0.6);
  expect((await image()).crop.x).toBe(0);
  await page.getByRole('slider', { name: 'Opacity' }).focus();
  await page.keyboard.press('Home');
  await expect.poll(async () => (await image()).opacity).toBe(0);
});

test('shapes, borders, decorations and backgrounds can be added', async ({ page }) => {
  await openEditor(page);
  await page.getByRole('button', { name: 'Shapes', exact: true }).click();
  await page.getByRole('button', { name: 'Add Heart', exact: true }).click();
  await page.getByRole('button', { name: 'Add Art deco' }).click();
  await page.getByRole('button', { name: 'Decorations', exact: true }).click();
  await page.getByRole('searchbox', { name: 'Search decorations' }).fill('lotus');
  await page.getByRole('button', { name: 'Add Lotus' }).click();
  await page.getByRole('button', { name: 'Background', exact: true }).click();
  await page.getByRole('button', { name: 'Gradient 3' }).click();
  await page.getByRole('button', { name: 'Jaali lattice' }).click();
  await waitForSave(page);
  const { document: doc } = (await savedDesigns(page))[0];
  expect(doc.elements.map((e) => e.shape ?? e.style ?? e.asset)).toEqual(['heart', 'deco', 'lotus']);
  expect(doc.background).toMatchObject({ fill: { type: 'linear' }, pattern: { id: 'jaali' } });
});

test('changing the design keeps the details already typed', async ({ page }) => {
  await openEditor(page, 'wedding-001');
  await page.getByLabel('Venue').fill('Our own garden');
  await page.getByRole('button', { name: 'Templates', exact: true }).click();
  await page.getByRole('button', { name: 'Use Emerald Deco' }).click();
  await expect(page.getByText('Your event details came along')).toBeVisible();
  await page.getByRole('button', { name: 'Details', exact: true }).click();
  await expect(page.getByLabel('Venue')).toHaveValue('Our own garden');
});

test('exports have the right format, dimensions, resolution and name', async ({ page }) => {
  await openEditor(page, 'wedding-001');
  const pdf = await exportAs(page, 'Print-ready PDF');
  expect(pdf.suggestedFilename()).toBe('wedding-invitation-rahul-priya.pdf');
  const info = pdfInfo(await bytesOf(pdf));
  expect(info).toMatchObject({ header: '%PDF-', pages: 1, images: 0 });
  expect(info.widthIn).toBeCloseTo(5, 2);
  expect(info.heightIn).toBeCloseTo(7, 2);

  const high = await exportAs(page, 'High resolution');
  expect(high.suggestedFilename()).toBe('wedding-invitation-rahul-priya.png');
  expect(pngInfo(await bytesOf(high))).toEqual({ signature: 'PNG', width: 1500, height: 2100, dpi: 300 });

  const jpg = await exportAs(page, 'Standard download', { type: 'JPG' });
  expect(jpegInfo(await bytesOf(jpg))).toEqual({ width: 750, height: 1050, dpi: 150 });

  const svg = (await bytesOf(await exportAs(page, 'SVG'))).toString();
  expect(svg).toContain('width="5in" height="7in"');
  expect(svg).toContain('aria-label="Priya"');
  expect(svg).not.toContain('<image');
});

test('exports to other paper sizes', async ({ page }) => {
  await openEditor(page, 'birthday-003');
  const a4 = pdfInfo(await bytesOf(await exportAs(page, 'Print-ready PDF', { size: '^A4' })));
  expect(a4.widthIn * 25.4).toBeCloseTo(210, 0);
  expect(a4.heightIn * 25.4).toBeCloseTo(297, 0);
  expect(pngInfo(await bytesOf(await exportAs(page, 'High resolution', { size: '^Square' })))).toMatchObject({ width: 1500, height: 1500 });
});

test('My Designs: rename, duplicate, export, delete and import', async ({ page }) => {
  await openEditor(page, 'party-002');
  await page.getByRole('button', { name: 'Save' }).click();
  await waitForSave(page);
  await page.goto('my-designs/');
  const menu = async (name: string, item: string) => {
    await page.getByRole('button', { name: `Actions for ${name}`, exact: true }).click();
    await page.getByRole('menuitem', { name: item }).click();
  };
  await menu('Wildflower Supper', 'Rename');
  await page.getByLabel('Name', { exact: true }).fill('Sunday supper');
  await page.getByRole('button', { name: 'Rename' }).click();
  await expect(page.getByRole('heading', { name: 'Sunday supper' })).toBeVisible();
  await menu('Sunday supper', 'Duplicate');
  await expect(page.getByRole('heading', { name: 'Sunday supper (copy)' })).toBeVisible();
  const waiting = page.waitForEvent('download');
  await menu('Sunday supper', 'Export design file');
  const file = await waiting;
  expect(file.suggestedFilename()).toBe('sunday-supper.torancards.json');
  for (const name of ['Sunday supper (copy)', 'Sunday supper']) {
    await menu(name, 'Delete');
    await page.getByRole('button', { name: 'Delete design' }).click();
  }
  await expect(page.getByText('Nothing saved yet')).toBeVisible();
  await page.getByTestId('design-input').setInputFiles({ name: 'a.json', mimeType: 'application/json', buffer: await bytesOf(file) });
  await page.getByRole('link', { name: 'Edit Sunday supper' }).click();
  await expect(page.getByLabel('Design name')).toHaveValue('Sunday supper');
});

test('a two-page card is edited page by page and downloads both pages', async ({ page }) => {
  const errors = watchErrors(page);
  await openEditor(page, 'wedding-010');
  await page.getByLabel("Bride's name").fill('Meenakshi');
  await page.getByRole('button', { name: 'Page 2' }).click();
  await expect(page.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-pressed', 'true');
  await clickCard(page, 0.5, 0.215);
  await expect(page.getByRole('textbox', { name: 'Text', exact: true })).toHaveValue(/गणेशाय/);
  await page.getByRole('textbox', { name: 'Text', exact: true }).fill('ॐ');
  await waitForSave(page);
  const [saved] = await savedDesigns(page) as unknown as { document: { shown?: number; elements: { asset?: string }[]; otherPage: { elements: { text?: string }[] } } }[];
  expect(saved.document.shown).toBeUndefined();
  expect(saved.document.elements.some((e) => e.asset === 'ganesha')).toBe(true);
  expect(saved.document.otherPage.elements.some((e) => e.text === 'ॐ')).toBe(true);

  const pdf = pdfInfo(await bytesOf(await exportAs(page, 'Print-ready PDF')));
  expect(pdf).toMatchObject({ pages: 2, widthIn: 5, heightIn: 7 });

  await page.getByRole('button', { name: 'Download', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('radio', { name: /Standard download/ }).click();
  const files: import('@playwright/test').Download[] = [];
  page.on('download', (d) => files.push(d));
  await dialog.getByRole('button', { name: 'Download' }).click();
  await expect.poll(() => files.length, { timeout: 30_000 }).toBe(2);
  expect(files.map((f) => f.suggestedFilename().slice(-10))).toEqual(['page-1.png', 'page-2.png']);
  const [one, two] = await Promise.all(files.map(bytesOf));
  expect(pngInfo(one)).toMatchObject({ width: 750, height: 1050 });
  expect(one.equals(two)).toBe(false);
  expect(errors).toEqual([]);
});

test('downloads carry a site link that can be switched off for good', async ({ page }) => {
  const LINK = 'https://www.torancards.com/';
  const words = 'aria-label="Made with torancards.com"';
  await openEditor(page, 'wedding-001');
  expect((await bytesOf(await exportAs(page, 'Print-ready PDF'))).toString('latin1')).toContain(LINK);
  expect((await bytesOf(await exportAs(page, 'SVG'))).toString()).toContain(words);
  const withLink = await bytesOf(await exportAs(page, 'Standard download'));

  await page.getByRole('button', { name: 'Download', exact: true }).first().click();
  const box = page.getByRole('checkbox', { name: /torancards\.com link/ });
  await expect(box).toBeChecked();
  await box.uncheck();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  expect((await bytesOf(await exportAs(page, 'Print-ready PDF'))).toString('latin1')).not.toContain(LINK);
  expect((await bytesOf(await exportAs(page, 'SVG'))).toString()).not.toContain(words);
  expect((await bytesOf(await exportAs(page, 'Standard download'))).equals(withLink)).toBe(false);

  await openEditor(page, 'wedding-010');
  await page.getByRole('button', { name: 'Download', exact: true }).first().click();
  await expect(box).not.toBeChecked();
  await box.check();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  const twoPages = (await bytesOf(await exportAs(page, 'Print-ready PDF'))).toString('latin1');
  expect(twoPages.split(LINK)).toHaveLength(2);
});

test('turning a card back and forth does not shrink it', async ({ page }) => {
  await openEditor(page, 'birthday-001');
  const turn = async (to: 'Portrait' | 'Landscape') => {
    await page.getByRole('button', { name: to, exact: true }).click();
    await expect(page.getByRole('button', { name: to, exact: true })).toHaveAttribute('aria-pressed', 'true');
  };
  const stored = async () => { await waitForSave(page); return (await savedDesigns(page))[0].document; };
  await page.getByLabel("Person's name").or(page.getByLabel('Name', { exact: true })).first().fill('Gudia');
  const start = await stored();
  for (let i = 0; i < 4; i++) { await turn('Landscape'); await turn('Portrait'); }
  await expect.poll(async () => (await stored()).elements).toEqual(start.elements);
  await turn('Landscape');
  await expect.poll(async () => (await stored()).width).toBe(start.height);
});
