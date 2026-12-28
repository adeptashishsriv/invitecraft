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

test('a card is shared with a link, updated, and withdrawn', async ({ browser }) => {
  const host = await device(browser);
  await host.goto('editor/?template=birthday-001');
  await host.getByRole('button', { name: 'Share link' }).click();
  const share = host.getByRole('dialog');
  await expect(share.getByText('Anyone with the link can see everything on it')).toBeVisible();
  await share.getByRole('button', { name: 'Sign in to create a link' }).click();
  const go = host.getByRole('button', { name: 'Continue with Google' });
  await expect(go).toBeEnabled({ timeout: 15_000 });
  await google(host, person(), () => go.click());
  // Opening a template saves nothing yet, so there is nothing to claim.
  await share.getByRole('button', { name: 'Create link' }).click();
  await expect(share.getByText('Your card has a link')).toBeVisible({ timeout: 20_000 });
  const address = await share.getByLabel('Link').inputValue();
  expect(address).toMatch(/^http:\/\/localhost:4185\/[0-9a-f]{32}-confetti$/);

  const guest = await device(browser);
  const asked: string[] = [];
  guest.on('request', (r) => asked.push(r.url()));
  await guest.goto(address);
  const card = guest.getByRole('img', { name: 'Your card' });
  const envelope = guest.getByRole('button', { name: 'Open your card' });
  await expect(envelope).toBeVisible();
  await expect(card).toBeHidden();
  await envelope.click();
  await expect(card).toBeVisible();
  await expect(guest.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  expect(await card.evaluate((i: HTMLImageElement) => i.decode().then(() => Math.max(i.naturalWidth, i.naturalHeight)))).toBe(1500);
  expect(asked.filter((u) => u.includes('firebase-') || u.includes('identitytoolkit'))).toEqual([]);
  const first = await card.getAttribute('src');

  await share.getByRole('button', { name: 'Close' }).click();
  await host.getByLabel("Person's name").fill('Zubin');
  await inAccount(host);
  await guest.reload();
  await envelope.click();
  await expect(card).toHaveAttribute('src', first!);
  await host.getByRole('button', { name: 'Share link' }).click();
  await share.getByRole('button', { name: 'Update link' }).click();
  await expect(host.getByText('The link now shows your latest card')).toBeVisible({ timeout: 20_000 });
  await expect(share.getByLabel('Link')).toHaveValue(address);
  await expect(share.getByRole('button', { name: 'Update link' })).toBeHidden();
  await guest.reload();
  await envelope.click();
  await expect(card).toBeVisible();
  expect(await card.getAttribute('src')).not.toBe(first);

  // Another opening is another ending of the same link, and is remembered.
  await share.getByText('None', { exact: true }).click();
  await expect(share.getByLabel('Link')).toHaveValue(address.replace('-confetti', ''));
  await share.getByRole('button', { name: 'Close' }).click();
  await host.getByRole('button', { name: 'Share link' }).click();
  await expect(share.getByRole('radio', { name: 'None' })).toBeChecked();
  await guest.goto(address.replace('-confetti', ''));
  await expect(card).toBeVisible();
  await expect(envelope).toBeHidden();

  await share.getByRole('button', { name: 'Stop sharing' }).click();
  await share.getByRole('button', { name: 'Stop sharing' }).click();
  await expect(share.getByRole('button', { name: 'Create link' })).toBeEnabled();
  await guest.reload();
  await expect(guest.getByRole('heading', { name: 'This card is no longer shared' })).toBeVisible();
});

test('the opening can be tried without an account, and stays still for people who ask for that', async ({ browser }) => {
  const host = await device(browser);
  const errors: string[] = [];
  host.on('pageerror', (e) => errors.push(e.message));
  await host.goto('editor/?template=new-year-001');
  await host.getByRole('button', { name: 'Share link' }).click();
  await expect(host.getByRole('radio', { name: 'Fireworks' })).toBeChecked();
  const preview = host.getByRole('dialog', { name: 'What your guests see' });
  for (const effect of ['Petals', 'Confetti', 'Snow', 'Fireworks']) {
    await host.getByRole('dialog').getByText(effect, { exact: true }).click();
    await host.getByRole('button', { name: 'Try it' }).click();
    await preview.getByRole('button', { name: 'Open your card' }).click();
    await expect(preview.getByRole('img', { name: 'Your card' })).toBeVisible();
    await preview.getByRole('button', { name: 'Play again' }).click();
    await expect(preview.getByRole('button', { name: 'Open your card' })).toBeVisible();
    await host.keyboard.press('Escape');
    await expect(preview).toBeHidden();
    await expect(host.getByRole('heading', { name: 'Share your card with a link' })).toBeVisible();
  }
  await host.emulateMedia({ reducedMotion: 'reduce' });
  await host.getByRole('button', { name: 'Try it' }).click();
  await expect(preview.getByRole('img', { name: 'Your card' })).toBeVisible();
  await expect(preview.getByRole('button', { name: 'Open your card' })).toBeHidden();
  expect(errors).toEqual([]);
});

test('one link shows the card in a chat and opens it for a guest', async ({ browser, request }) => {
  const host = await device(browser);
  await host.addInitScript(() => {
    const sent: unknown[] = [];
    Object.assign(window, { sent });
    Object.assign(Navigator.prototype, { share: async (data: ShareData) => { sent.push(data.text); } });
  });
  await host.goto('editor/?template=birthday-001');
  await signIn(host, person());
  await host.getByRole('button', { name: 'Share link' }).click();
  const share = host.getByRole('dialog');
  await share.getByRole('button', { name: 'Create link' }).click();
  const box = share.getByLabel('Link', { exact: true });
  await expect(box).toHaveValue(/^http:\/\/localhost:4185\/[0-9a-f]{32}-confetti$/, { timeout: 20_000 });
  const address = await box.inputValue();
  await share.getByRole('button', { name: 'Send link' }).click();
  await expect.poll(() => host.evaluate(() => (window as unknown as { sent: string[] }).sent)).toEqual([`You have a card. Tap to open it:\n${address}`]);

  /** What WhatsApp does: read the page, then fetch the picture it names. */
  const preview = async (url: string) => {
    const html = await (await request.get(url, { headers: { 'User-Agent': 'WhatsApp/2.23.20.0' } })).text();
    expect(html).toContain('<meta property="og:title" content="You have a card">');
    const response = await request.get(html.match(/property="og:image" content="([^"]+)"/)![1]!, { maxRedirects: 0 });
    return { status: response.status(), type: response.headers()['content-type'], body: await response.body() };
  };
  const size = (jpeg: Buffer) => host.evaluate(async (data) => {
    const i = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${data}`)).blob());
    return [i.width, i.height];
  }, jpeg.toString('base64'));
  const card = await preview(address);
  expect(card).toMatchObject({ status: 200, type: 'image/jpeg' });
  expect(card.body.length).toBeLessThanOrEqual(200_000);
  expect(await size(card.body)).toEqual([1200, 630]);

  await share.getByText('Sealed envelope').click();
  await expect(box).toHaveValue(`${address}-sealed`);
  const envelope = await preview(`${address}-sealed`);
  expect(envelope).toMatchObject({ status: 200, type: 'image/jpeg' });
  expect(await size(envelope.body)).toEqual([1200, 630]);
  expect(envelope.body.equals(card.body)).toBe(false);

  const guest = await device(browser);
  for (const url of [address, `${address}-sealed`]) {
    await guest.goto(url);
    await expect(guest).toHaveURL(new RegExp(`/torancards/card/#${address.split('/').pop()}$`));
    await expect(guest.getByRole('button', { name: /open/i }).first()).toBeVisible();
  }

  const saving = host.waitForEvent('download');
  await share.getByRole('button', { name: 'Save picture' }).click();
  expect((await saving).suggestedFilename()).toBe('a-card-for-you.jpg');
  // Without an envelope there is only the card to show.
  await share.getByText('None', { exact: true }).click();
  await expect(share.getByText('Sealed envelope')).toBeHidden();
  await expect(box).toHaveValue(address.replace('-confetti', ''));

  // Once sharing stops, the picture is gone too.
  await share.getByRole('button', { name: 'Stop sharing' }).click();
  await share.getByRole('button', { name: 'Stop sharing' }).click();
  await expect(host.getByText('Sharing stopped. The link no longer works')).toBeVisible();
  expect((await preview(address)).status).toBe(302);
});

test('My Designs shows what is shared, on every device', async ({ browser }) => {
  const email = person();
  const host = await device(browser);
  await host.goto('editor/?template=birthday-001');
  await signIn(host, email);
  await host.getByLabel("Person's name").fill('Zubin');
  await inAccount(host);
  await host.goto('editor/?template=haldi-001');
  await host.getByRole('button', { name: 'Save', exact: true }).click();
  await inAccount(host);

  await host.goto('my-designs/');
  const cards = (page: Page) => page.getByRole('link', { name: /^Edit / });
  await expect(cards(host)).toHaveCount(2);
  await expect(host.getByText('Shared', { exact: true })).toBeHidden();
  await host.getByRole('button', { name: 'Actions for Confetti Cake' }).click();
  await host.getByRole('menuitem', { name: 'Share link' }).click();
  const share = host.getByRole('dialog');
  await share.getByRole('button', { name: 'Create link' }).click();
  await expect(share.getByLabel('Link', { exact: true })).toHaveValue(/-confetti$/, { timeout: 20_000 });
  await share.getByRole('button', { name: 'Close' }).click();
  await expect(host.getByText('Shared', { exact: true })).toHaveCount(1);
  await host.getByRole('button', { name: 'Shared (1)' }).click();
  await expect(cards(host)).toHaveCount(1);

  // A new name does not show on the card. A change to the card does.
  const outdated = host.getByRole('button', { name: 'Earlier version online. Update' });
  await host.getByRole('button', { name: 'Actions for Confetti Cake' }).click();
  await host.getByRole('menuitem', { name: 'Rename' }).click();
  await host.getByLabel('Name', { exact: true }).fill('Party');
  await host.getByRole('button', { name: 'Rename' }).click();
  await expect(host.getByText('Design renamed')).toBeVisible();
  await expect(host.getByRole('link', { name: 'Edit Party' })).toBeVisible();
  await expect(outdated).toBeHidden();
  await host.getByRole('link', { name: 'Edit Party' }).click();
  await host.getByLabel("Person's name").fill('Farah');
  await inAccount(host);

  const phone = await device(browser);
  await phone.goto('my-designs/');
  await signIn(phone, email);
  await expect(phone.getByText('Shared', { exact: true })).toHaveCount(1);
  await phone.getByRole('button', { name: 'Earlier version online. Update' }).click();
  const there = phone.getByRole('dialog');
  await there.getByRole('button', { name: 'Update link' }).click();
  await expect(phone.getByText('The link now shows your latest card')).toBeVisible({ timeout: 20_000 });
  await there.getByRole('button', { name: 'Close' }).click();
  await expect(phone.getByRole('button', { name: 'Earlier version online. Update' })).toBeHidden();
  await phone.getByRole('button', { name: 'Actions for Party' }).click();
  await phone.getByRole('menuitem', { name: 'Share link' }).click();
  await there.getByRole('button', { name: 'Stop sharing' }).click();
  await there.getByRole('button', { name: 'Stop sharing' }).click();
  await there.getByRole('button', { name: 'Close' }).click();
  await expect(phone.getByText('Shared', { exact: true })).toBeHidden();
  await expect(cards(phone)).toHaveCount(2);

  await host.goto('my-designs/');
  await expect(cards(host)).toHaveCount(2);
  await expect(host.getByText('Shared', { exact: true })).toBeHidden();
});

test('both pages are shared, and deleting the design or the account ends the links', async ({ browser }) => {
  const email = person();
  const host = await device(browser);
  const guest = await device(browser);
  await host.goto('editor/?template=wedding-007');
  await signIn(host, email);
  const share = async () => {
    await host.getByRole('button', { name: 'Share link' }).click();
    await host.getByRole('button', { name: 'Create link' }).click();
    const address = await host.getByLabel('Link', { exact: true }).inputValue({ timeout: 20_000 });
    await host.getByRole('button', { name: 'Close' }).click();
    return address;
  };
  const gone = async (address: string) => {
    await guest.goto(address);
    await guest.reload();
    await expect(guest.getByRole('heading', { name: 'This card is no longer shared' })).toBeVisible();
  };
  const one = await share();
  await guest.goto(one);
  await guest.getByRole('button', { name: 'Open your card' }).click();
  await expect(guest.getByRole('img', { name: /Your card, page/ })).toHaveCount(2);

  await inAccount(host);
  await host.goto('my-designs/');
  await host.getByRole('button', { name: /^Actions for/ }).click();
  await host.getByRole('menuitem', { name: 'Delete' }).click();
  await host.getByRole('button', { name: 'Delete design' }).click();
  await expect(host.getByText('Everything is saved to your account')).toBeVisible();
  await expect(async () => gone(one)).toPass({ timeout: 20_000 });

  await host.goto('editor/?template=haldi-001');
  const two = await share();
  await inAccount(host);
  await host.getByRole('button', { name: 'Account: Test Guest' }).click();
  await host.getByRole('button', { name: 'Delete account' }).click();
  await google(host, email, () => host.getByRole('button', { name: 'Delete account' }).click());
  await expect(host.getByText('Your account has been deleted')).toBeVisible({ timeout: 15_000 });
  await gone(two);
});
