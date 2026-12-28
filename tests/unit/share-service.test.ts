import { afterEach, describe, expect, it, vi } from 'vitest';
import { createShareService } from '../../share-service/share.mjs';

const ID = '0123456789abcdef0123456789abcdef';
const handle = createShareService({ site: 'https://site.test', projectId: 'p', apiKey: 'k' });
const get = (path: string, method = 'GET') => handle(new Request(`https://share.test${path}`, { method }));
const image = (html: string) => html.match(/og:image" content="([^"]+)"/)?.[1];
const jpeg = (extra: string) => btoa(`\xff\xd8\xff${extra}`);
const answer = (fields: object, status = 200) => vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ fields }), { status })));
afterEach(() => vi.unstubAllGlobals());

describe('share service', () => {
  it('names the picture and leads to the card, without asking the database', async () => {
    answer({});
    const html = await (await get(`/${ID}-petals`)).text();
    expect(image(html)).toBe(`https://share.test/${ID}.jpg`);
    expect(html).toContain(`href="https://site.test/card/#${ID}-petals"`);
    expect(image(await (await get(`/${ID}`)).text())).toBe(`https://share.test/${ID}.jpg`);
    const sealed = await (await get(`/${ID}-snow-sealed?fbclid=x`)).text();
    expect(image(sealed)).toBe('https://site.test/images/envelope-snow.jpg');
    expect(sealed).toContain(`href="https://site.test/card/#${ID}-snow"`);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('sends the wide picture, or the first page of an older link', async () => {
    const page = { arrayValue: { values: [{ bytesValue: jpeg('page') }] } };
    answer({ preview: { bytesValue: jpeg('wide') }, pages: page });
    const wide = await get(`/${ID}.jpg`);
    expect(wide.headers.get('content-type')).toBe('image/jpeg');
    expect(await wide.text()).toContain('wide');
    answer({ pages: page });
    expect(await (await get(`/${ID}.jpg`)).text()).toContain('page');
  });
  it('shows the general picture when there is none, and never anything but a JPEG', async () => {
    const cover = async () => { const r = await get(`/${ID}.jpg`); return [r.status, r.headers.get('location'), r.headers.get('cache-control')]; };
    const general = [302, 'https://site.test/images/og-cover.jpg', 'no-store'];
    answer({}, 404);
    expect(await cover()).toEqual(general);
    answer({ preview: { bytesValue: btoa('<script>alert(1)</script>') } });
    expect(await cover()).toEqual(general);
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect(await cover()).toEqual(general);
  });
  it('sends anything else to the site, and never puts it on a page', async () => {
    for (const path of ['/abc', `/${ID}-"><script>`, `/${ID}-sealed`, `/${ID}-rain`]) {
      const r = await get(path);
      expect([r.status, r.headers.get('location')], path).toEqual([302, 'https://site.test/card/']);
    }
    expect((await get('/')).headers.get('location')).toBe('https://site.test/');
    expect((await get(`/${ID}`, 'POST')).status).toBe(405);
    expect(await (await get(`/${ID}`, 'HEAD')).text()).toBe('');
  });
});
