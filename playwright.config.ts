import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import { env } from './config/env.config';
import { STORAGE_STATE } from './src/constants/auth';

const isCI = !!process.env.CI;

const reporters: ReporterDescription[] = [
  ['list'],
  ['junit', { outputFile: 'test-results/junit.xml' }],
  // In CI each shard writes a blob; a final job merges them into one HTML report.
  isCI ? ['blob'] : ['html', { open: 'never' }],
];
if (process.env.ALLURE === 'true') reporters.push(['allure-playwright', { resultsDir: 'allure-results' }]);

const uiProject = { testDir: './tests/ui', dependencies: ['setup'] };
const uiUse = { baseURL: env.UI_BASE_URL, storageState: STORAGE_STATE.standardUser };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 4 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: reporters,

  use: {
    testIdAttribute: 'data-test', // Sauce Demo uses data-test instead of data-testid
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  projects: [
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
      use: { baseURL: env.UI_BASE_URL },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: env.API_BASE_URL,
        extraHTTPHeaders: { Accept: 'application/json', 'Content-Type': 'application/json' },
      },
    },
    { name: 'chromium', ...uiProject, use: { ...devices['Desktop Chrome'], ...uiUse } },
    { name: 'firefox', ...uiProject, use: { ...devices['Desktop Firefox'], ...uiUse } },
    { name: 'webkit', ...uiProject, use: { ...devices['Desktop Safari'], ...uiUse } },
  ],
});
