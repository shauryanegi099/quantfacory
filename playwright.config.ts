import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 6,
  reporter: "list",
  timeout: 60_000,
  // The Chrome already on this Mac, with an empty profile of its own. No browser download needed.
  use: { baseURL: "http://localhost:4287", channel: "chrome", actionTimeout: 10_000 },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1360, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "node scripts/serve.mjs", port: 4287, reuseExistingServer: false },
});
