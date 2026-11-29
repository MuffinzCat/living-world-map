import { defineConfig, devices } from "@playwright/test";

const windowsChromium = process.platform === "win32"
  ? { channel: "msedge" }
  : {};

export default defineConfig({
  testDir: "./tests/playwright",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 2,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  outputDir: process.env.PLAYWRIGHT_TEST_OUTPUT ?? "test-results",
  reporter: [["html", { open: "never", outputFolder: process.env.PLAYWRIGHT_REPORT_FOLDER ?? "playwright-report" }], ["list"]],
  use: {
    baseURL: "http://127.0.0.1:8000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  webServer: {
    command: `"${process.execPath}" scripts/serve.mjs`,
    url: "http://127.0.0.1:8000",
    reuseExistingServer: true,
    timeout: 30_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], ...windowsChromium } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
