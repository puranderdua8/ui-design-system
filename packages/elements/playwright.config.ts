import { defineConfig, devices } from "@playwright/test";

const port = 4318;
// CI is set by the runner; @types/node is not a dependency here.
const ci = !!(globalThis as { process?: { env: Record<string, string> } })
  .process?.env.CI;

export default defineConfig({
  testDir: "./test",
  forbidOnly: ci,
  failOnFlakyTests: ci,
  retries: 0,
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],
  webServer: {
    command: `node test/server.mjs ${port}`,
    url: `http://127.0.0.1:${port}/default.html`,
    reuseExistingServer: false,
  },
});
