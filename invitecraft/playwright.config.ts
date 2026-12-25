import { defineConfig, devices } from '@playwright/test';

/* The tests run against the real production build, served under a repository
   path exactly as GitHub Pages does it. */
const base = '/InviteCraft';
const executablePath = process.env.CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:4183${base}/`, trace: 'retain-on-failure', launchOptions: { executablePath } },
  webServer: {
    command: 'npm run build && npm run preview',
    url: `http://localhost:4183${base}/`,
    env: { VITE_BASE: base, VITE_SITE_URL: `https://example.github.io${base}`, PORT: '4183' },
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }, testIgnore: /mobile/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /mobile/ },
  ],
});
