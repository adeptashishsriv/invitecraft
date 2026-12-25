/* Runs after `vite build`. Writes one real HTML file per public address, so that
   GitHub Pages answers every link and refresh with a 200 and search engines read
   full content without running JavaScript. Also writes 404.html, sitemap.xml and
   robots.txt.

   VITE_BASE      "/repository" on a project site (set by the deploy workflow)
   VITE_SITE_URL  "https://user.github.io/repository", for canonical links */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { allPaths, getSeo, render, robots, site, structuredData } = await import(pathToFileURL(join(process.cwd(), '.ssr/entry-server.js')).href);
const shell = readFileSync('dist/index.html', 'utf8');
const base = `/${(process.env.VITE_BASE ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const canonical = (path) => `${site.url}${path === '/' ? '/' : `${path}/`}`;

const asset = (path) => `${site.url || base.replace(/\/$/, '')}/${path}`;

/* GitHub Pages redirects /folder to /folder/. Linking to the final address spares
   visitors and crawlers that extra step. */
const directLinks = (html) => html.replace(/(<a\b[^>]*?\shref=")(\/[^"?#]*)(?=["?#])/g, (_, start, path) => `${start}${path.endsWith('/') || /\.\w+$/.test(path) ? path : `${path}/`}`);

const head = (path, seo) => {
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${robots(seo)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${site.name}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    '<meta property="og:locale" content="en_US" />',
    `<meta property="og:image" content="${asset(seo.image.path)}" />`,
    `<meta property="og:image:width" content="${seo.image.width}" />`,
    `<meta property="og:image:height" content="${seo.image.height}" />`,
    `<meta property="og:image:alt" content="${esc(seo.image.alt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
  ];
  if (site.url && seo.index) {
    tags.push(`<link rel="canonical" href="${canonical(path)}" />`, `<meta property="og:url" content="${canonical(path)}" />`);
  }
  const data = structuredData(path);
  if (data) tags.push(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`);
  return tags.join('\n    ');
};

const write = (file, path, seo, marker = '') => {
  const html = shell
    .replace(/<!--seo-->.*<!--\/seo-->/s, () => head(path, seo))
    .replace('<div id="root"><!--app--></div>', () => `<div id="root"${marker}>${directLinks(render(path))}</div>`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
};

for (const path of allPaths) write(join('dist', path, 'index.html'), path, getSeo(path), path === '/editor' ? ' data-placeholder' : '');
write('dist/404.html', '/404', getSeo('/404'), ' data-placeholder');
writeFileSync('dist/.nojekyll', '');

const indexed = allPaths.filter((p) => getSeo(p).index);
if (site.url) {
  const urls = indexed.map((p) => `  <url><loc>${esc(canonical(p))}</loc>${getSeo(p).image.path.startsWith('templates/') ? `<image:image><image:loc>${esc(asset(getSeo(p).image.path))}</image:loc></image:image>` : ''}</url>`).join('\n');
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`);
} else {
  console.warn('VITE_SITE_URL is not set: skipped sitemap.xml and canonical links.');
}
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n${site.url ? `\nSitemap: ${site.url}/sitemap.xml\n` : ''}`);
rmSync('.ssr', { recursive: true, force: true });
console.log(`Prerendered ${allPaths.length} pages, ${indexed.length} of them indexable.`);
