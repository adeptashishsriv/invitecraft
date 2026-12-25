import { defineConfig, devices } from '@playwright/test';

/* The tests run against the real production build, served under a repository
   path exactly as GitHub Pages does it. */
const base = '/torancards';
const executablePath = process.env.CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    // Analytics starts rejected, which keeps the banner out of the way. consent.spec.ts starts without a choice.
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:4183', localStorage: [{ name: 'invitecraft:analytics-consent', value: JSON.stringify({ choice: 'denied', at: Date.now() }) }] }] },
    baseURL: `http://localhost:4183${base}/`, trace: 'retain-on-failure', launchOptions: { executablePath },
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: `http://localhost:4183${base}/`,
    env: { VITE_BASE: base, VITE_SITE_URL: `https://example.github.io${base}`, PORT: '4183', VITE_GA_MEASUREMENT_ID: 'G-TEST123' },
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /mobile/ },
  ],
});
