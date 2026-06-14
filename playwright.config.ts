import { defineConfig, devices } from "@playwright/test";

const localBrowser = process.env.PLAYWRIGHT_BUNDLED === "1" ? {} : { channel: "chrome" as const };

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  fullyParallel: false,
  workers: 2,
  use: {
    baseURL: "http://127.0.0.1:3000",
    ...localBrowser,
    trace: "on-first-retry",
  },
  webServer: {
    command: "pnpm build && pnpm start",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
