/* Serves dist the way GitHub Pages does: under the base path, with a redirect
   from /folder to /folder/ and 404.html (status 404) for anything unknown.
   Usage: npm run preview  (PORT and VITE_BASE are optional) */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const base = `/${(process.env.VITE_BASE ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');
const port = Number(process.env.PORT ?? 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json',
};
createServer((req, res) => {
  const { pathname, search } = new URL(req.url, 'http://localhost');
  const send = (file, status = 200) => {
    res.writeHead(status, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  };
  if (!pathname.startsWith(base)) return send('dist/404.html', 404);
  const file = join('dist', normalize(decodeURIComponent(pathname.slice(base.length))));
  if (!file.startsWith('dist')) return send('dist/404.html', 404);
  if (existsSync(file) && statSync(file).isFile()) return send(file);
  if (existsSync(join(file, 'index.html'))) {
    if (pathname.endsWith('/')) return send(join(file, 'index.html'));
    res.writeHead(301, { Location: `${pathname}/${search}` });
    return res.end();
  }
  return send('dist/404.html', 404);
}).listen(port, () => console.log(`Toran Cards is running at http://localhost:${port}${base}`));
