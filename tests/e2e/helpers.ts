import { readFileSync } from 'node:fs';
import { expect, type Download, type Page } from '@playwright/test';

/** Fail a test on any uncaught error in the page. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

export async function openEditor(page: Page, template?: string) {
  await page.goto(template ? `editor/?template=${template}` : 'editor/');
  await expect(page.getByTestId('stage').locator('canvas').first()).toBeVisible();
  await page.waitForTimeout(600);
}

/** Click the card at a position given as fractions of its width and height. */
export async function clickCard(page: Page, x: number, y: number, options: { double?: boolean } = {}) {
  const box = await page.getByTestId('stage').boundingBox();
  if (!box) throw new Error('No stage');
  const pad = page.viewportSize()!.width < 640 ? 24 : 48;
  const at = [box.x + pad + (box.width - 2 * pad) * x, box.y + pad + (box.height - 2 * pad) * y] as const;
  if (options.double) await page.mouse.dblclick(...at);
  else await page.mouse.click(...at);
  return at;
}

/** The design as it was written to IndexedDB. */
export async function savedDesigns(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ id: string; name: string; document: { width: number; height: number; elements: Record<string, unknown>[]; fields: { key: string; value: string }[]; background: Record<string, unknown> } }[]>((resolve, reject) => {
        const open = indexedDB.open('invitecraft');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const get = open.result.transaction('designs').objectStore('designs').getAll();
          get.onsuccess = () => { open.result.close(); resolve(get.result); };
          get.onerror = () => reject(get.error);
        };
      }),
  );
}

export const waitForSave = (page: Page) => expect(page.getByText('Saved on this device', { exact: true })).toBeVisible({ timeout: 15_000 });

export const bytesOf = async (download: Download) => readFileSync(await download.path());
export const pngInfo = (b: Buffer) => {
  const i = b.indexOf('pHYs');
  return { signature: b.toString('latin1', 1, 4), width: b.readUInt32BE(16), height: b.readUInt32BE(20), dpi: i > 0 ? Math.round(b.readUInt32BE(i + 4) * 0.0254) : 0 };
};
export function jpegInfo(b: Buffer) {
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7), dpi: b.readUInt16BE(14) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error('No frame header');
}
export function pdfInfo(b: Buffer) {
  const text = b.toString('latin1');
  const box = /\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/.exec(text);
  return { header: text.slice(0, 5), pages: (text.match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length, widthIn: Number(box?.[1]) / 72, heightIn: Number(box?.[2]) / 72, images: (text.match(/\/Subtype\s*\/Image/g) ?? []).length };
}

export async function exportAs(page: Page, choice: string, options: { type?: string; size?: string } = {}) {
  await page.getByRole('button', { name: 'Download', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('radio', { name: new RegExp(choice) }).click();
  if (options.type) {
    await dialog.getByRole('combobox', { name: 'Picture type' }).click();
    await page.getByRole('option', { name: new RegExp(options.type) }).click();
  }
  if (options.size) {
    await dialog.getByRole('combobox', { name: 'Size' }).click();
    await page.getByRole('option', { name: new RegExp(options.size) }).click();
  }
  const waiting = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download' }).click();
  const download = await waiting;
  await dialog.getByRole('button', { name: 'Close' }).click();
  return download;
}
