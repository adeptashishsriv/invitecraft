import { expect, test } from '@playwright/test';
import { bytesOf, clickCard, exportAs, openEditor, pdfInfo, watchErrors } from './helpers';

test('no page scrolls sideways', async ({ page }) => {
  for (const path of ['', 'templates/', 'categories/', 'templates/wedding-003/', 'pricing/', 'my-designs/', 'contact/', 'editor/?template=wedding-001']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('the menu opens and navigates', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: 'Open menu' }).tap();
  await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Pricing' }).tap();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Free now, fair later');
});

test('edit and download on a phone', async ({ page }) => {
  const errors = watchErrors(page);
  await openEditor(page, 'birthday-001');
  await page.getByRole('button', { name: 'Details', exact: true }).tap();
  await page.getByLabel("Person's name").fill('Ravi');
  await page.getByRole('button', { name: 'Close panel' }).tap();
  await page.waitForTimeout(400);
  await clickCard(page, 0.5, 0.29);
  await page.getByRole('button', { name: 'Edit', exact: true }).tap();
  await expect(page.getByRole('textbox', { name: 'Text', exact: true })).toHaveValue("Ravi's");
  const pdf = await exportAs(page, 'Print-ready PDF');
  expect(pdf.suggestedFilename()).toBe('birthday-invitation-ravi.pdf');
  expect(pdfInfo(await bytesOf(pdf)).widthIn).toBeCloseTo(5, 2);
  expect(errors).toEqual([]);
});
