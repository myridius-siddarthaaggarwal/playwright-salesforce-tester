import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './generated-tests',
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never', outputFolder: './playwright-report' }]],
  use: {
    headless: process.env.SF_HEADLESS !== 'false',
  },
});
