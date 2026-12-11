import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const WEB_URL = 'https://www.saucedemo.com';         // public demo shop built for test practice
const API_URL = 'https://jsonplaceholder.typicode.com'; // public fake REST API

// Turns the Gherkin .feature files into Playwright tests (run `npx bddgen` first)
const bddTestDir = defineBddConfig({
  features: 'features/*.feature',
  steps: 'features/steps/*.ts',
});

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,       // fail CI if a test.only was left in by mistake
  retries: process.env.CI ? 2 : 0,    // retry flaky tests in CI only
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    testIdAttribute: 'data-test',     // Sauce Demo marks elements with data-test="..."
    trace: 'on-first-retry',          // full trace (DOM, network, console) when a test is retried
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // ---- Cross-browser E2E ----
    { name: 'chromium', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'], baseURL: WEB_URL } },
    { name: 'firefox',  testDir: './tests/e2e', use: { ...devices['Desktop Firefox'], baseURL: WEB_URL } },
    { name: 'webkit',   testDir: './tests/e2e', use: { ...devices['Desktop Safari'], baseURL: WEB_URL } },

    // ---- Mobile (device emulation: viewport, touch, user agent) ----
    { name: 'mobile-chrome', testDir: './tests/e2e', use: { ...devices['Pixel 7'], baseURL: WEB_URL } },
    { name: 'mobile-safari', testDir: './tests/e2e', use: { ...devices['iPhone 14'], baseURL: WEB_URL } },

    // ---- BDD scenarios written in Gherkin ----
    { name: 'bdd', testDir: bddTestDir, use: { ...devices['Desktop Chrome'], baseURL: WEB_URL } },

    // ---- Accessibility: WCAG 2.1 AA scans with axe-core (one browser is enough) ----
    { name: 'accessibility', testDir: './tests/a11y', use: { ...devices['Desktop Chrome'], baseURL: WEB_URL } },

    // ---- REST API tests (no browser) ----
    { name: 'api', testDir: './tests/api', use: { baseURL: API_URL } },
  ],
});
