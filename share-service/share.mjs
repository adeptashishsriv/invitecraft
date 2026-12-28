/* Gives every shared card a link that shows its own picture in WhatsApp and other chat
   apps. Those apps ask a web server for the page and read the picture's address from it.
   The site itself is made of ready files, and the code after the # of a card's address
   never reaches a server, so this small service answers for it.

     /<code>       a page that names the picture, and sends people on to the card
     /<id>.jpg     the picture, read from the shared card

   A code is the card's id, then how it opens, then "sealed" to show an envelope instead of
   the card: 0123…cdef, 0123…cdef-petals, 0123…cdef-petals-sealed.

   It is a plain function from Request to Response, so it runs on any host that has them. */

const CODE = /^\/([0-9a-f]{32})(?:-(petals|confetti|snow|fireworks)(-sealed)?)?\/?$/;
const PICTURE = /^\/([0-9a-f]{32})\.jpg$/;
/** After Stop sharing, the picture disappears from here within this many seconds. */
const KEEP = 300;
const HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' };

const redirect = (to) => new Response(null, { status: 302, headers: { ...HEADERS, Location: to, 'Cache-Control': 'no-store' } });

/** Only fixed words and a checked code go into the page, never anything a visitor wrote. */
const page = (card, picture) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>You have a card</title>
<meta name="robots" content="noindex">
<meta name="description" content="Tap to open it.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Toran Cards">
<meta property="og:title" content="You have a card">
<meta property="og:description" content="Tap to open it.">
<meta property="og:image" content="${picture}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A card made with Toran Cards">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7faf9;color:#12343b;font:18px/1.5 system-ui,sans-serif}a{color:#b81d5c;font-weight:600}</style>
</head>
<body>
<p><a href="${card}">Open your card</a></p>
<script>location.replace(document.querySelector('a').href)</script>
</body>
</html>
`;

/**
 * @param {{ site: string, projectId: string, apiKey: string, firestore?: string }} settings
 *   site: address of the website, without a slash at the end.
 */
export function createShareService({ site, projectId, apiKey, firestore = 'https://firestore.googleapis.com' }) {
  const cover = `${site}/images/og-cover.jpg`;

  async function picture(id) {
    const response = await fetch(`${firestore}/v1/projects/${projectId}/databases/(default)/documents/shared/${id}?key=${apiKey}`);
    if (!response.ok) return null;
    const { fields } = await response.json();
    // Links made before there were wide pictures show the first page.
    const data = fields?.preview?.bytesValue ?? fields?.pages?.arrayValue?.values?.[0]?.bytesValue;
    if (!data) return null;
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    return isJpeg ? bytes : null;
  }

  return async function handle(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { ...HEADERS, Allow: 'GET, HEAD' } });
    const url = new URL(request.url);

    const wanted = PICTURE.exec(url.pathname);
    if (wanted) {
      const bytes = await picture(wanted[1]).catch(() => null);
      // A card that is no longer shared, or a database that does not answer.
      if (!bytes) return redirect(cover);
      return new Response(request.method === 'HEAD' ? null : bytes, { headers: { ...HEADERS, 'Content-Type': 'image/jpeg', 'Content-Length': String(bytes.length), 'Cache-Control': `public, max-age=${KEEP}` } });
    }

    const code = CODE.exec(url.pathname);
    if (code) {
      const [, id, effect, sealed] = code;
      const card = `${site}/card/#${id}${effect ? `-${effect}` : ''}`;
      const image = sealed ? `${site}/images/envelope-${effect}.jpg` : `${url.origin}/${id}.jpg`;
      return new Response(request.method === 'HEAD' ? null : page(card, image), { headers: { ...HEADERS, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': `public, max-age=${KEEP}` } });
    }
    if (url.pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\n', { headers: { ...HEADERS, 'Content-Type': 'text/plain' } });
    // Part of the link is missing. The site explains what to do.
    return redirect(url.pathname === '/' ? `${site}/` : `${site}/card/`);
  };
}
