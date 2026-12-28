/* Runs the share service on Netlify. Settings: see docs/SHARE_LINKS.md. */
import { createShareService } from '../../share.mjs';

let handle;
export default (request) => {
  handle ??= createShareService({
    site: (process.env.SITE_URL ?? 'https://www.torancards.com').replace(/\/+$/, ''),
    projectId: process.env.FIREBASE_PROJECT_ID,
    apiKey: process.env.FIREBASE_API_KEY,
  });
  return handle(request);
};

export const config = { path: '/*', preferStatic: true };
