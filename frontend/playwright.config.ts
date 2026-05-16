
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: '../backend/.env' });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is required for Playwright E2E tests. Add it to backend/.env or export it.'
  );
}

const reuseExistingServer = !process.env.CI;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.GITHUB_ACTIONS
    ? [['list'], ['html', { open: 'never' }]]
    : 'list',
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: [
    {
      command: 'npm run dev',
      cwd: '../backend',
      url: 'http://localhost:3010',
      reuseExistingServer,
      timeout: 120_000,
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
      },
    },
    {
      command: 'BROWSER=none npm start',
      url: 'http://localhost:3000',
      reuseExistingServer,
      timeout: 120_000,
    },
  ],
});
