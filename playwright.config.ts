import { defineConfig } from '@playwright/test';

/** Browser tests of one built lesson: `npm run e2e -- heart 5231`. */
const lesson = process.env.LESSON ?? 'leaf';
const port = Number(process.env.PORT ?? 5205);

export default defineConfig({
  testDir: '.',
  testMatch: ['tests/e2e/common.spec.ts', `lessons/${lesson}/*.spec.ts`],
  outputDir: `test-results/${lesson}`,
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  reporter: 'line',
  use: {
    baseURL: `http://localhost:${port}`,
    channel: 'chrome',
    launchOptions: { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] },
    screenshot: 'only-on-failure',
  },
  webServer: { command: 'npx vite preview', url: `http://localhost:${port}`, reuseExistingServer: false, timeout: 180_000 },
});
