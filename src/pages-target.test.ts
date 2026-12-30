import { test, expect } from "vitest";
import { spawnSync } from "node:child_process";
const branch = "refactor/cloudflare-supabase";
const run = (env: Record<string, string>) =>
  spawnSync(process.execPath, ["scripts/check-pages-target.mjs"], {
    env,
    encoding: "utf8",
  });
test("local and GitHub checks remain offline and build independently of Pages", () => {
  expect(run({}).status).toBe(0);
});
test.each([
  "https://needu-staging.pages.dev",
  "https://a123.needu-staging.pages.dev",
])(
  "allows only designated Pages origin and exact staging branch: %s",
  (url) => {
    expect(
      run({ CF_PAGES: "1", CF_PAGES_BRANCH: branch, CF_PAGES_URL: url }).status,
    ).toBe(0);
  },
);
test.each([
  { CF_PAGES_URL: "https://hash.needu-frontend-react.pages.dev" },
  { CF_PAGES_URL: "https://needu-staging.pages.dev.evil.invalid" },
  { CF_PAGES_URL: "https://evil-needu-staging.pages.dev" },
  { CF_PAGES_URL: "https://needu-staging.pages.dev/path" },
  { CF_PAGES_URL: "http://needu-staging.pages.dev" },
  { CF_PAGES_BRANCH: "main" },
  { CF_PAGES_URL: "" },
  { CF_PAGES: "" },
])(
  "rejects different or unknown deployment targets without an artifact",
  (override) => {
    const result = run({
      CF_PAGES: "1",
      CF_PAGES_BRANCH: branch,
      CF_PAGES_URL: "https://a123.needu-staging.pages.dev",
      ...override,
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("PAGES_TARGET_BLOCKED");
  },
);
