import { defineConfig, devices } from "@playwright/test";

// Defaults match `npm run dev` (client 5173, API 3000).
// If those ports are busy locally, run e.g. E2E_CLIENT_PORT=5175 E2E_API_PORT=3200 npm run test:e2e
const clientPort = Number(process.env.E2E_CLIENT_PORT ?? 5173);
const apiPort = Number(process.env.E2E_API_PORT ?? 3000);
const baseURL = `http://localhost:${clientPort}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      PORT: String(apiPort),
      CLIENT_PORT: String(clientPort),
      API_PORT: String(apiPort),
    },
  },
});
