import { expect, test } from '@playwright/test';

/* A deployment replaces the code files, so a page that was already open asks for
   files that no longer exist. */
const EDITOR = /\/assets\/EditorPage-.*\.js/;

test('opening the editor after a new version was published reloads the page by itself', async ({ page }) => {
  await page.goto('');
  let misses = 0;
  await page.route(EDITOR, (route) => (misses++ ? route.continue() : route.fulfill({ status: 404, body: '' })));
  await page.getByRole('link', { name: 'Create Invitation', exact: true }).click();
  await expect(page.getByTestId('stage').locator('canvas').first()).toBeVisible();
  await expect(page).toHaveURL(/\/torancards\/editor\/?$/);
  expect(misses).toBeGreaterThan(1);
});

test('a file that stays missing gives a message, not a blank page or a loop', async ({ page }) => {
  let misses = 0;
  await page.goto('');
  await page.route(EDITOR, (route) => { misses++; return route.fulfill({ status: 404, body: '' }); });
  await page.getByRole('link', { name: 'Create Invitation', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'This page could not be loaded' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload the page' })).toBeVisible();
  const settled = misses;
  await page.waitForTimeout(1500);
  expect(misses).toBe(settled);
});

test('the home page stays whole when its live preview cannot be loaded', async ({ page }) => {
  await page.route(/\/assets\/CardPreview-.*\.js/, (route) => route.fulfill({ status: 404, body: '' }));
  const missed = page.waitForResponse(/\/assets\/CardPreview-/);
  await page.goto('');
  await page.getByLabel('First name').scrollIntoViewIfNeeded();
  await missed;
  await expect(page.getByRole('img', { name: 'Elegant Floral Wedding invitation' }).last()).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
});
