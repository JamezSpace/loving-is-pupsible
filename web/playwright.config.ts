import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  use: {
    actionTimeout: 6000,
    baseURL: 'http://127.0.0.1:4210',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'pnpm start --host 127.0.0.1 --port 4210',
    url: 'http://127.0.0.1:4210',
    timeout: 90000,
  },
});
