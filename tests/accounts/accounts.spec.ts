/* Sign-in and saving, with the real Firebase SDK against the Firebase emulators.
   Run with: npm run test:accounts */
import { expect, test, type Browser, type Page } from '@playwright/test';

const person = () => `guest${Math.random().toString(36).slice(2, 9)}@example.com`;

/** Go through the emulator's stand-in for the Google window. */
async function google(page: Page, email: string, action: () => Promise<void>) {
  const opening = page.waitForEvent('popup');
  await action();
  const popup = await opening;
  await popup.getByText('Add new account').waitFor();
  // The buttons are visible before they work: the script behind them runs last.
  await popup.waitForLoadState('load');
  const known = popup.getByText(email);
  if (await known.count()) await known.first().click();
  else {
    await popup.getByText('Add new account').click();
    await popup.locator('#email-input').fill(email);
    await popup.locator('#display-name-input').fill('Test Guest');
    await popup.locator('#sign-in').click();
  }
}
async function signIn(page: Page, email: string) {
  await page.getByRole('button', { name: 'Sign in', exact: true }).first().click();
  const go = page.getByRole('dialog').getByRole('button', { name: 'Continue with Google' });
  await expect(go).toBeEnabled({ timeout: 15_000 });
  await google(page, email, () => go.click());
  await expect(page.getByText('You are signed in')).toBeVisible();
}
/** A separate browser. The emulator's window takes its styling from outside sites, which can be slow and are not needed. */
const device = async (browser: Browser) => {
  const context = await browser.newContext();
  await context.route(/^https:\/\/(unpkg\.com|fonts\.googleapis\.com)\//, (route) => route.abort());
  return context.newPage();
};
const inAccount = (page: Page) => expect(page.getByText('Saved to your account', { exact: true })).toBeVisible({ timeout: 20_000 });

test('register, save a draft, and carry on with it on another device', async ({ browser }) => {
  const email = person();
  const laptop = await device(browser);
  await laptop.goto('editor/?template=wedding-001');
  await signIn(laptop, email);
  await laptop.getByLabel("Bride's name").fill('Kamala');
  await inAccount(laptop);
  await laptop.reload();
  await expect(laptop.getByRole('button', { name: 'Account: Test Guest' })).toBeVisible();

  const phone = await device(browser);
  await phone.goto('my-designs/');
  await expect(phone.getByText('Nothing saved yet')).toBeVisible();
  await signIn(phone, email);
  await phone.getByRole('link', { name: 'Edit Elegant Floral Wedding' }).click();
  await expect(phone.getByLabel("Bride's name")).toHaveValue('Kamala');
  await phone.getByLabel("Bride's name").fill('Lakshmi');
  await inAccount(phone);

  await laptop.goto('my-designs/');
  await expect(laptop.getByText('In your account', { exact: true })).toBeVisible();
  await laptop.getByRole('link', { name: 'Edit Elegant Floral Wedding' }).click();
  await expect(laptop.getByLabel("Bride's name")).toHaveValue('Lakshmi');
});

test('a card with a large photo is stored and comes back whole', async ({ browser }) => {
  const email = person();
  const first = await device(browser);
  await first.goto('editor/?template=wedding-006');
  await signIn(first, email);
  const url = await first.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1800; c.height = 1200;
    const x = c.getContext('2d')!;
    const d = x.createImageData(1800, 1200);
    for (let i = 0; i < d.data.length; i++) d.data[i] = i % 4 === 3 ? 255 : Math.random() * 255;
    x.putImageData(d, 0, 0);
    return c.toDataURL('image/jpeg', 0.95);
  });
  await first.getByRole('button', { name: 'Images', exact: true }).click();
  await first.getByTestId('image-input').first().setInputFiles({ name: 'noise.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(url.split(',')[1], 'base64') });
  await inAccount(first);
  const second = await device(browser);
  await second.goto('my-designs/');
  await signIn(second, email);
  await expect(second.getByRole('link', { name: 'Edit Arched Portrait' })).toBeVisible();
  const size = (page: Page) => page.evaluate(() => new Promise<number>((resolve) => {
    const open = indexedDB.open('invitecraft');
    open.onsuccess = () => {
      const get = open.result.transaction('designs').objectStore('designs').getAll();
      get.onsuccess = () => { open.result.close(); resolve((get.result[0].document.elements as { src?: string }[]).find((e) => e.src)?.src?.length ?? 0); };
    };
  }));
  expect(await size(second)).toBeGreaterThan(1_300_000);
  expect(await size(second)).toBe(await size(first));
});

test('designs made before signing in move only when asked, and sign-out clears the browser', async ({ browser }) => {
  const email = person();
  const page = await device(browser);
  await page.goto('editor/?template=party-002');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
  await page.goto('my-designs/');
  await signIn(page, email);
  await page.getByRole('button', { name: 'Keep in this browser' }).click();
  await expect(page.getByText('Only in this browser')).toBeVisible();
  await page.getByRole('button', { name: 'Add 1 browser-only design to my account' }).click();
  await expect(page.getByText('In your account', { exact: true })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Account: Test Guest' }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByText('Nothing saved yet')).toBeVisible();
  await signIn(page, email);
  await expect(page.getByRole('link', { name: 'Edit Wildflower Supper' })).toBeVisible();
});

test('two people do not see each other’s designs, and an account can be deleted', async ({ browser }) => {
  const [ana, ben] = [person(), person()];
  const page = await device(browser);
  await page.goto('editor/?template=haldi-001');
  await signIn(page, ana);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await inAccount(page);
  const other = await device(browser);
  await other.goto('my-designs/');
  await signIn(other, ben);
  await expect(other.getByText('Everything is saved to your account')).toBeVisible();
  await expect(other.getByText('Nothing saved yet')).toBeVisible();

  await page.goto('my-designs/');
  await page.getByRole('button', { name: 'Account: Test Guest' }).click();
  await page.getByRole('button', { name: 'Delete account' }).click();
  await google(page, ana, () => page.getByRole('button', { name: 'Delete account' }).click());
  await expect(page.getByText('Your account has been deleted')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Nothing saved yet')).toBeVisible();
  await signIn(page, ana);
  await expect(page.getByText('Everything is saved to your account')).toBeVisible();
  await expect(page.getByText('Nothing saved yet')).toBeVisible();
});

test('work done offline reaches the account later', async ({ browser }) => {
  const page = await device(browser);
  await page.goto('editor/?template=birthday-001');
  await signIn(page, person());
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await inAccount(page);
  await page.context().setOffline(true);
  await page.getByLabel("Person's name").fill('Zubin');
  await expect(page.getByText('Saved here. Will sync when online')).toBeVisible({ timeout: 30_000 });
  await page.context().setOffline(false);
  await inAccount(page);
});

test('the page explains itself when sign-in is cancelled, and works without an account', async ({ browser }) => {
  const page = await device(browser);
  await page.goto('');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  const go = page.getByRole('dialog').getByRole('button', { name: 'Continue with Google' });
  await expect(go).toBeEnabled({ timeout: 15_000 });
  const opening = page.waitForEvent('popup');
  await go.click();
  await (await opening).close();
  await expect(go).toBeEnabled({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Close' }).click();
  await page.goto('editor/?template=wedding-002');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved on this device', { exact: true })).toBeVisible();
});
