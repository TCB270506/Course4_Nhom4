import { defineConfig, devices } from "@playwright/test";

// E2E tests in /e2e. Playwright starts the whole app itself (client 5173 + API 3000)
// on a separate database (server/prisma/e2e.db), reset before each run.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:5173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run db:reset:test -w server && npm run dev",
    url: "http://localhost:5173",
    env: { DATABASE_URL: "file:./e2e.db" },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
