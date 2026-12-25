import { expect, test, type Page } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

const GOOGLE = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/;

/** Stand in for Google: note each request, and set the cookies that the real script sets. */
async function watchGoogle(page: Page) {
  const requests: string[] = [];
  await page.context().route(GOOGLE, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: 'text/javascript', body: "document.cookie='_ga=GA1.1.1; path=/'; document.cookie='_ga_TEST123=GS2.1.1; path=/';" });
  });
  return requests;
}
const banner = (page: Page) => page.getByRole('region', { name: 'Cookie choices' });
const cookies = async (page: Page) => (await page.context().cookies()).map((c) => c.name).sort();
const pageViews = (page: Page) => page.evaluate(() => {
  const calls = ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map((a) => Array.from(a));
  return calls.flatMap((c, i) => (c[1] === 'page_view' ? [(calls[i - 1][1] as { page_location: string }).page_location] : []));
});

test('nothing reaches Google before a choice, or after Reject', async ({ page }) => {
  const requests = await watchGoogle(page);
  await page.goto('', { waitUntil: 'networkidle' });
  await expect(banner(page)).toBeVisible();
  await page.getByRole('link', { name: 'Explore Templates' }).click();
  await expect(banner(page)).toBeVisible();
  await banner(page).getByRole('button', { name: 'Reject' }).click();
  await expect(banner(page)).toBeHidden();
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(banner(page)).toBeHidden();
  expect(requests).toEqual([]);
  expect(await cookies(page)).toEqual([]);
});

test('Accept starts analytics, and Cookie settings can stop it again', async ({ page }) => {
  const requests = await watchGoogle(page);
  await page.goto('templates/?q=secret&utm_source=whatsapp');
  await banner(page).getByRole('button', { name: 'Accept' }).click();
  await expect.poll(() => cookies(page)).toEqual(['_ga', '_ga_TEST123']);
  expect(requests).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-TEST123']);
  await page.getByRole('contentinfo').getByRole('link', { name: 'Haldi' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Haldi invitations');
  const root = 'http://localhost:4183/torancards';
  expect(await pageViews(page)).toEqual([`${root}/templates?utm_source=whatsapp`, `${root}/categories/haldi`]);

  await page.getByRole('button', { name: 'Cookie settings' }).click();
  await expect(banner(page)).toBeFocused();
  await expect(banner(page)).toContainText('Your current choice: accepted');
  await banner(page).getByRole('button', { name: 'Reject' }).click();
  expect(await cookies(page)).toEqual([]);
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['ga-disable-G-TEST123'])).toBe(true);
  await page.reload({ waitUntil: 'networkidle' });
  expect(requests).toHaveLength(1);
});

test('the banner is not in the published HTML and stays out of the editor', async ({ page, request }) => {
  expect(await (await request.get('')).text()).not.toContain('Cookie choices');
  expect(await (await request.get('privacy/')).text()).toContain('Google Analytics and cookies');
  await watchGoogle(page);
  await page.goto('editor/');
  await expect(page.getByTestId('stage').locator('canvas').first()).toBeVisible();
  await expect(banner(page)).toBeHidden();
});
