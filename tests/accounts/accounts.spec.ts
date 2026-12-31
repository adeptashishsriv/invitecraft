/* Sign-in and saving, with the real Firebase SDK against the Firebase emulators.
   Run with: npm run test:accounts */
import { readFile } from 'node:fs/promises';
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';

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

/** Every way of sharing uses the address that this link opens. */
const linkIn = (share: Locator) => share.getByRole('link', { name: 'See what guests see' });
const addressIn = async (share: Locator) => {
  await expect(linkIn(share)).toBeVisible({ timeout: 20_000 });
  return (await linkIn(share).getAttribute('href'))!;
};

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
  await expect(share.getByText('Anyone with the link can see everything on the card')).toBeVisible();
  await share.getByRole('button', { name: 'Sign in to create a link' }).click();
  const go = host.getByRole('button', { name: 'Continue with Google' });
  await expect(go).toBeEnabled({ timeout: 15_000 });
  await google(host, person(), () => go.click());
  // Opening a template saves nothing yet, so there is nothing to claim.
  await share.getByRole('button', { name: 'Create link' }).click();
  await expect(share.getByRole('heading', { name: 'Your link is ready' })).toBeVisible({ timeout: 20_000 });
  const address = await addressIn(share);
  expect(address).toMatch(/\/torancards\/card\/birthday-001\/#[0-9a-f]{32}-confetti$/);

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
  await expect(linkIn(share)).toHaveAttribute('href', address);
  await expect(share.getByRole('button', { name: 'Update link' })).toBeHidden();
  await guest.reload();
  await envelope.click();
  await expect(card).toBeVisible();
  expect(await card.getAttribute('src')).not.toBe(first);

  // Another opening is another ending of the same link, and is remembered.
  await share.getByRole('button', { name: 'Change how the card opens' }).click();
  await share.getByText('None', { exact: true }).click();
  await expect(linkIn(share)).toHaveAttribute('href', address.replace('-confetti', ''));
  await share.getByRole('button', { name: 'Close' }).click();
  await host.getByRole('button', { name: 'Share link' }).click();
  await expect(share.getByText('Opens straight away')).toBeVisible();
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

test('chats show the design with the link, and the picture is sent on its own', async ({ browser, request }) => {
  const host = await device(browser);
  await host.addInitScript(() => {
    const sent: unknown[] = [];
    Object.assign(window, { sent });
    Object.assign(Navigator.prototype, {
      canShare: () => true,
      share: async (data: ShareData) => { sent.push({ text: data.text ?? data.url ?? '', files: await Promise.all((data.files ?? []).map(async (f) => { const i = await createImageBitmap(f); return [f.type, i.height]; })) }); },
    });
  });
  const sent = () => host.evaluate(() => (window as unknown as { sent: { text: string; files: unknown[] }[] }).sent);
  await host.goto('editor/?template=birthday-001');
  await signIn(host, person());
  await host.getByRole('button', { name: 'Share link' }).click();
  const share = host.getByRole('dialog');
  await share.getByRole('button', { name: 'Create link' }).click();
  const box = linkIn(share);
  await expect(box).toHaveAttribute('href', /\/card\/birthday-001\/#[0-9a-f]{32}-confetti$/, { timeout: 20_000 });
  const address = await addressIn(share);
  await share.getByRole('button', { name: 'Send picture' }).click();
  await share.getByRole('button', { name: 'Other apps' }).click();
  await expect.poll(sent).toEqual([
    // No words with the picture, or WhatsApp may put them on top. The web address is in a strip below the card.
    { text: '', files: [['image/jpeg', 1500 + 70]] },
    // The link alone, or WhatsApp shows no picture.
    { text: address, files: [] },
  ]);
  const whatsapp = new URL((await share.getByRole('link', { name: 'WhatsApp' }).getAttribute('href'))!);
  expect(whatsapp.origin).toBe('https://wa.me');
  expect([...whatsapp.searchParams]).toEqual([['text', address]]);
  await host.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await share.getByRole('button', { name: 'Copy link' }).click();
  await expect(share.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await host.evaluate(() => navigator.clipboard.readText())).toBe(address);
  // Where copying is blocked, the address can be copied by hand.
  await host.evaluate(() => Object.assign(Clipboard.prototype, { writeText: () => Promise.reject(new Error('blocked')) }));
  await share.getByRole('button', { name: /^Cop/ }).click();
  await expect(share.getByRole('textbox', { name: 'Link' })).toHaveValue(address);
  const saving = host.waitForEvent('download');
  await share.getByRole('button', { name: 'Save picture' }).click();
  const saved = await saving;
  expect(saved.suggestedFilename()).toMatch(/\.jpg$/);
  // The saved picture is the card alone.
  const bytes = await readFile(await saved.path(), 'base64');
  expect(await host.evaluate(async (data) => (await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${data}`)).blob())).height, bytes)).toBe(1500);

  // What WhatsApp does: read the page, then fetch the picture it names.
  const id = address.split('#')[1]!.replace('-confetti', '');
  const guest = await device(browser);
  const pages = [
    ['birthday-001', 'images/chat/birthday-001.jpg'], ['petals', 'images/envelope-petals.jpg'], ['confetti', 'images/envelope-confetti.jpg'],
    ['snow', 'images/envelope-snow.jpg'], ['fireworks', 'images/envelope-fireworks.jpg'], ['', 'images/envelope-confetti.jpg'],
  ];
  for (const [page, image] of pages) {
    const html = await (await request.get(`card/${page && `${page}/`}`)).text();
    expect(html).toContain('<meta property="og:title" content="You have a card | Toran Cards" />');
    expect(html).toContain('<meta name="robots" content="noindex" />');
    const picture = html.match(/property="og:image" content="([^"]+)"/)![1]!;
    expect(picture).toContain(image);
    expect((await request.get(picture)).headers()['content-type']).toBe('image/jpeg');
  }
  // The second and third are links from before the designs were shown.
  for (const link of [`card/birthday-001/#${id}-confetti`, `card/petals/#${id}`, `card/#${id}-snow`]) {
    await guest.goto('about:blank');
    await guest.goto(link);
    await expect(guest.getByRole('button', { name: 'Open your card' })).toBeVisible();
  }
  await share.getByRole('button', { name: 'Change how the card opens' }).click();
  await share.getByText('None', { exact: true }).click();
  await expect(box).toHaveAttribute('href', address.replace('-confetti', ''));
});

test('a card with two pages is sent and saved as two pictures', async ({ browser }) => {
  const host = await device(browser);
  await host.addInitScript(() => {
    const sent: string[][] = [];
    Object.assign(window, { sent });
    Object.assign(Navigator.prototype, { canShare: () => true, share: (data: ShareData) => { sent.push((data.files ?? []).map((f) => f.name)); return Promise.resolve(); } });
  });
  await host.goto('editor/?template=wedding-007');
  await signIn(host, person());
  await host.getByRole('button', { name: 'Share link' }).click();
  const share = host.getByRole('dialog');
  await share.getByRole('button', { name: 'Create link' }).click();
  await share.getByRole('button', { name: 'Send pictures' }).click({ timeout: 20_000 });
  const sent = await host.evaluate(() => (window as unknown as { sent: string[][] }).sent);
  expect(sent).toEqual([[expect.stringMatching(/-page-1\.jpg$/), expect.stringMatching(/-page-2\.jpg$/)]]);
  const saved: string[] = [];
  host.on('download', (file) => saved.push(file.suggestedFilename()));
  await share.getByRole('button', { name: 'Save pictures' }).click();
  await expect.poll(() => saved.toSorted()).toEqual(sent[0]);
});

test('chats show an envelope with the link of a card that was started blank', async ({ browser }) => {
  const host = await device(browser);
  await host.goto('editor/');
  await signIn(host, person());
  await host.getByRole('button', { name: 'Share link' }).click();
  const share = host.getByRole('dialog');
  await share.getByRole('button', { name: 'Create link' }).click();
  const box = linkIn(share);
  await expect(box).toHaveAttribute('href', /\/card\/#[0-9a-f]{32}$/, { timeout: 20_000 });
  const envelope = share.getByRole('img', { name: 'A sealed envelope with the words You have a card' });
  await expect(envelope).toHaveAttribute('src', /envelope-confetti\.jpg$/);
  await share.getByRole('button', { name: 'Change how the card opens' }).click();
  await share.getByText('Snow', { exact: true }).click();
  await expect(box).toHaveAttribute('href', /\/card\/snow\/#[0-9a-f]{32}$/);
  await expect(envelope).toHaveAttribute('src', /envelope-snow\.jpg$/);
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
  await expect(linkIn(share)).toHaveAttribute('href', /\/card\/birthday-001\/#[0-9a-f]{32}-confetti$/, { timeout: 20_000 });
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
    const address = await addressIn(host.getByRole('dialog'));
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
