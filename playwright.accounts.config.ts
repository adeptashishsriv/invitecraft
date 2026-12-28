import { defineConfig, devices } from '@playwright/test';

/* Account tests. They need the Firebase emulators: npm run test:accounts */
const base = '/torancards';
export default defineConfig({
  testDir: 'tests/accounts',
  testMatch: '*.spec.ts',
  timeout: 90_000,
  workers: 2,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, baseURL: `http://localhost:4184${base}/`,
    trace: 'retain-on-failure', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: [{
    command: 'npm run build && npm run preview',
    url: `http://localhost:4184${base}/`,
    env: { VITE_BASE: base, PORT: '4184', VITE_FIREBASE_API_KEY: 'demo-key', VITE_FIREBASE_PROJECT_ID: 'demo-torancards', VITE_FIREBASE_EMULATOR: '1', VITE_SHARE_URL: 'http://localhost:4185' },
    timeout: 180_000,
  }, {
    // Stands in for the share service on Netlify.
    command: 'node share-service/serve.mjs',
    url: 'http://localhost:4185/robots.txt',
    env: { PORT: '4185', SITE_URL: `http://localhost:4184${base}`, FIREBASE_PROJECT_ID: 'demo-torancards', FIREBASE_API_KEY: 'demo-key', FIRESTORE_HOST: 'http://127.0.0.1:8080' },
  }],
});
