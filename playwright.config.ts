import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * End-to-end tests run against the production build. Map tiles are blocked in
 * every test (see e2e/fixtures.ts), so the maps use the built-in fallback and
 * tests never depend on USGS or OpenTopoMap being reachable.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [["list"], ["github"], ["html", { open: "never" }]]
    : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // Lets a machine with a preinstalled Chromium use it instead of downloading one.
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH }
      : undefined,
  },
  projects: [
    // The browser engines on school machines: Chromebooks and Windows (Chromium),
    // iPads and Macs (WebKit), plus Firefox.
    ...(["Desktop Chrome", "Desktop Firefox", "Desktop Safari"] as const).map(
      (device) => ({
        name: devices[device].defaultBrowserType,
        use: { ...devices[device] },
        testIgnore: /low-end\.spec\.ts/,
      }),
    ),
    // A slow school Chromebook: the most common Chromebook screen size, with the
    // CPU and network throttled inside the test (Chromium only, through CDP).
    {
      name: "low-end-chromebook",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1366, height: 768 },
      },
      testMatch: /low-end\.spec\.ts/,
    },
  ],
  webServer: {
    // CI builds in an earlier step; locally, build first so tests see current code.
    command: process.env.CI
      ? `npm run start -- -p ${PORT}`
      : `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
