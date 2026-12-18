import { defineConfig, devices } from "@playwright/test";

// The specs run against the production build, on a port of their own so a dev server on 3000
// is never tested by mistake.
const PORT = process.env.E2E_PORT ?? "3100";
if (!/^[1-9][0-9]{3,4}$/.test(PORT) || Number(PORT) > 65535) throw new Error("Invalid E2E_PORT");
const CHROME_PATH = process.env.CHROME_PATH;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // A focused test (`.only`) fails the run when CI is set (docs/testing.md).
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // A preinstalled Chrome when CHROME_PATH is set; otherwise Playwright's own Chromium, from
        // `npx playwright install chromium`.
        launchOptions: CHROME_PATH ? { executablePath: CHROME_PATH } : {},
      },
    },
  ],
  webServer: {
    // Builds first, so a run never tests stale code.
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
