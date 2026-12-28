import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

test('home page leads to a template and into the editor', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Create Beautiful Invitations for Every Occasion');
  await page.getByRole('link', { name: 'Explore Templates' }).click();
  await expect(page).toHaveURL(/\/torancards\/templates$/);
  await page.getByRole('searchbox', { name: 'Search templates' }).fill('dinosaur');
  await page.getByRole('link', { name: 'Preview Dino Roar' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dino Roar');
  await page.getByRole('link', { name: 'Customize this design' }).click();
  await expect(page.getByLabel('Design name')).toHaveValue('Dino Roar');
  expect(errors).toEqual([]);
});

test('category browsing with filters', async ({ page }) => {
  await page.goto('categories/');
  await page.getByRole('link', { name: /^Wedding \d+ designs/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wedding invitations');
  const before = await page.getByRole('article').count();
  await page.getByRole('button', { name: 'Premium', exact: true }).click();
  await expect(page).toHaveURL(/type=premium/);
  await expect.poll(() => page.getByRole('article').count()).toBeLessThan(before);
  expect(await page.getByRole('article').count()).toBeGreaterThan(0);
});

test('typing a name on the home page changes the live card', async ({ page }) => {
  await page.goto('');
  await page.getByLabel('First name').scrollIntoViewIfNeeded();
  const card = page.getByRole('img', { name: 'Live preview of your invitation' });
  await expect(card).toBeVisible();
  await page.waitForTimeout(800);
  const before = await card.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.getByLabel('First name').fill('Wilhelmina');
  await expect.poll(() => card.evaluate((c: HTMLCanvasElement) => c.toDataURL())).not.toBe(before);
});

test.describe('GitHub Pages hosting', () => {
  for (const path of ['', 'templates', 'categories/haldi', 'templates/wedding-001', 'editor', 'my-designs', 'pricing', 'about', 'contact', 'faq', 'privacy', 'terms']) {
    test(`/${path} answers 200 on a direct visit and on refresh, without errors`, async ({ page }) => {
      const errors = watchErrors(page);
      const missing: string[] = [];
      page.on('response', (r) => { if (r.status() >= 400) missing.push(r.url()); });
      const first = await page.goto(path);
      expect(first?.status()).toBe(200);
      const again = await page.reload({ waitUntil: 'networkidle' });
      expect(again?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      expect(missing).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('unknown addresses show a helpful 404', async ({ page }) => {
    const response = await page.goto('no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This invitation got lost in the post');
  });

  test('a link to filtered designs opens without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('categories/new-year/?age=kids&greeting=1');
    await expect(page.getByRole('status').first()).toHaveText('2 designs');
    await expect(page.getByRole('button', { name: 'Greeting cards', exact: true })).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });

  test('pages carry their own content and metadata without JavaScript', async ({ request }) => {
    const html = await (await request.get('templates/haldi-001/')).text();
    expect(html).toContain('<title>Marigold Morning: Haldi invitation template | Toran Cards</title>');
    expect(html).toContain('rel="canonical" href="https://example.github.io/torancards/templates/haldi-001/"');
    expect(html).toMatch(/<h1[^>]*>Marigold Morning<\/h1>/);
    // Links go straight to the final address, and structured data is valid JSON.
    expect(html).toContain('href="/torancards/categories/haldi/"');
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1]);
    expect(data['@graph'].map((x: { '@type': string }) => x['@type'])).toEqual(['BreadcrumbList', 'CreativeWork']);
    for (const icon of ['favicon.ico', 'apple-touch-icon.png', 'site.webmanifest', 'icon-512.png']) expect((await request.get(icon)).status(), icon).toBe(200);
    expect(await (await request.get('sitemap.xml')).text()).toContain('/categories/sangeet/</loc>');
    expect(await (await request.get('robots.txt')).text()).toContain('Sitemap: https://example.github.io/torancards/sitemap.xml');
  });
});
