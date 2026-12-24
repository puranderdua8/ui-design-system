import { existsSync, readdirSync, readFileSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Every folder with a consumer.json is an app under test.
type Consumer = { url: string; devUrl?: string; ssr?: boolean };

const apps = readdirSync(import.meta.dirname, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => ({ name: d.name, dir: `${import.meta.dirname}/${d.name}` }))
  .filter(({ dir }) => existsSync(`${dir}/consumer.json`))
  .map((app) => ({
    ...app,
    ...(JSON.parse(
      readFileSync(`${app.dir}/consumer.json`, "utf8"),
    ) as Consumer),
  }));

const browsers = [
  ["chromium", devices["Desktop Chrome"]],
  ["firefox", devices["Desktop Firefox"]],
  ["webkit", devices["Desktop Safari"]],
] as const;

const server = (cwd: string, script: string, url: string) => ({
  command: `npm run ${script}`,
  cwd,
  url,
  env: { PORT: new URL(url).port },
  reuseExistingServer: false,
  timeout: 120_000,
});

export default defineConfig({
  testDir: ".",
  forbidOnly: !!process.env.CI,
  failOnFlakyTests: !!process.env.CI,
  retries: 0,
  projects: apps.flatMap((app) =>
    browsers.flatMap(([browser, device]) => {
      const project = (name: string, baseURL: string, testMatch: string[]) => ({
        name,
        testMatch,
        metadata: { app: app.name },
        use: { ...device, baseURL },
      });
      return [
        // Only Chromium's autofill can be driven from a test.
        ...(browser === "chromium"
          ? [project(`${app.name}-autofill`, app.url, ["autofill.spec.ts"])]
          : []),
        project(
          `${app.name}-${browser}`,
          app.url,
          // Parity needs the React components, which the SSR app has.
          app.ssr
            ? [
                "rig.spec.ts",
                "nojs.spec.ts",
                "field.spec.ts",
                "ssr.spec.ts",
                "parity.spec.ts",
              ]
            : ["rig.spec.ts", "nojs.spec.ts", "field.spec.ts"],
        ),
        // Attribute mismatches on hydration are only reported in dev.
        ...(app.devUrl
          ? [project(`${app.name}-dev-${browser}`, app.devUrl, ["dev.spec.ts"])]
          : []),
      ];
    }),
  ),
  webServer: apps.flatMap((app) => [
    server(app.dir, "start", app.url),
    ...(app.devUrl ? [server(app.dir, "dev", app.devUrl)] : []),
  ]),
});
