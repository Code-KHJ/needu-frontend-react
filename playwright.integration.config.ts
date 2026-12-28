import { defineConfig, devices } from "@playwright/test";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
const file =
  process.env.NEEDU_BROWSER_FIXTURE ??
  join(homedir(), ".local/share/needu-integration/browser-fixture.json");
const fixture = JSON.parse(readFileSync(file, "utf8"));
if (!["127.0.0.1", "localhost"].includes(new URL(fixture.url).hostname))
  throw Error("LOCAL_ONLY");
export default defineConfig({
  testDir: "tests/integration",
  testMatch: "**/*.spec.ts",
  workers: 1,
  fullyParallel: false,
  timeout: 60000,
  reporter: [
    ["list"],
    ["json", { outputFile: "test-results/integration-report.json" }],
  ],
  use: { baseURL: "http://127.0.0.1:4175", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: {
    command: "npm run dev -- --port 4175 --strictPort",
    url: "http://127.0.0.1:4175",
    reuseExistingServer: false,
    env: {
      VITE_LOCAL_DEMO: "false",
      VITE_SUPABASE_URL: fixture.url,
      VITE_SUPABASE_ANON_KEY: fixture.key,
    },
  },
});
