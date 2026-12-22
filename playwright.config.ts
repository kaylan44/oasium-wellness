import { defineConfig, devices } from "@playwright/test";

// Runs against the built app and the hosted demo database, which is reset at the end.
export default defineConfig({
  testDir: "tests/e2e",
  globalTeardown: "./tests/e2e/teardown.ts",
  fullyParallel: true,
  workers: 3,
  timeout: 30_000,
  // The hosted database is a network away.
  expect: { timeout: 10_000 },
  reporter: "line",
  use: { baseURL: "http://localhost:3108", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "mobile", use: devices["Pixel 7"], grep: /@mobile/ },
  ],
  webServer: { command: "pnpm start -p 3108", url: "http://localhost:3108", reuseExistingServer: false },
});
