/* Renders template and decoration previews to WebP with the app's own engine.
   Usage: npm run previews [-- wedding-001 party-002]
   Set CHROMIUM_PATH to use a browser that Playwright did not install. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const only = process.argv.slice(2);
const server = await createServer({ server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e));
await page.goto('http://localhost:5199/tools/previews/index.html');
await page.waitForFunction('window.ready === true', null, { timeout: 60_000 });

const save = (path, dataUrl) => writeFileSync(path, Buffer.from(dataUrl.split(',')[1], 'base64'));
mkdirSync('public/templates', { recursive: true });
mkdirSync('public/images/decorations', { recursive: true });
mkdirSync('public/images/chat', { recursive: true });

const twoPage = new Set(await page.evaluate('window.twoPageIds'));
const ids = await page.evaluate('window.templateIds');
for (const id of ids.filter((i) => !only.length || only.includes(i))) {
  save(`public/templates/${id}.webp`, await page.evaluate(([i]) => window.renderTemplate(i, 1050), [id]));
  save(`public/templates/${id}-small.webp`, await page.evaluate(([i]) => window.renderTemplate(i, 560), [id]));
  // Shown by chat apps with a link to a card made from this template.
  save(`public/images/chat/${id}.jpg`, await page.evaluate(([i]) => window.renderChat(i), [id]));
  if (twoPage.has(id)) save(`public/templates/${id}-2.webp`, await page.evaluate(([i]) => window.renderTemplate(i, 1050, 2), [id]));
}
if (!only.length) {
  for (const id of await page.evaluate('window.decorationIds')) {
    save(`public/images/decorations/${id}.webp`, await page.evaluate(([i]) => window.renderDecoration(i, 160), [id]));
  }
  // Shown by chat apps with a link to a card that was not made from a template.
  for (const id of await page.evaluate('window.envelopeIds')) save(`public/images/envelope-${id}.jpg`, await page.evaluate(([i]) => window.renderEnvelope(i), [id]));
  // The picture that chat apps show next to a link to the site.
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(`<style>@font-face{font-family:R;src:url(http://localhost:5199/fonts/rozha-one-400.woff2)}
    body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:linear-gradient(120deg,#FDEEF4,#F2F7F6)}
    h1{font:400 76px/1.05 R;color:#12343B;position:absolute;left:70px;top:150px;width:560px;margin:0}
    p{font:400 34px/1.3 R;color:#BE185D;position:absolute;left:72px;top:430px;margin:0}
    img{position:absolute;width:290px;border-radius:10px;box-shadow:0 24px 50px -18px #12343b88}</style>
    <h1>Invitations for every occasion</h1><p>Toran Cards</p>
    <img src="http://localhost:5199/templates/wedding-005.webp" style="left:850px;top:60px;transform:rotate(7deg)">
    <img src="http://localhost:5199/templates/haldi-001.webp" style="left:690px;top:170px;transform:rotate(-5deg)">`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'public/images/og-cover.jpg', type: 'jpeg', quality: 86 });
}
await browser.close();
await server.close();
console.log('Previews written to public/');
