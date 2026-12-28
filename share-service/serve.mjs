/* Runs the share service on this computer, for tests:
   SITE_URL=http://localhost:4184/torancards FIRESTORE_HOST=http://127.0.0.1:8080 node share-service/serve.mjs */
import { createServer } from 'node:http';
import { createShareService } from './share.mjs';

const port = Number(process.env.PORT ?? 4185);
const handle = createShareService({
  site: process.env.SITE_URL ?? 'http://localhost:4184',
  projectId: process.env.FIREBASE_PROJECT_ID ?? 'demo-torancards',
  apiKey: process.env.FIREBASE_API_KEY ?? 'demo-key',
  firestore: process.env.FIRESTORE_HOST,
});
createServer(async (req, res) => {
  const answer = await handle(new Request(`http://${req.headers.host}${req.url}`, { method: req.method }));
  res.writeHead(answer.status, Object.fromEntries(answer.headers));
  res.end(Buffer.from(await answer.arrayBuffer()));
}).listen(port, () => console.log(`Share service on http://localhost:${port}`));
