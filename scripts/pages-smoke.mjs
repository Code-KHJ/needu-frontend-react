/** Local Cloudflare Pages only. Runs from a source/env-free artifact copy with an isolated CLI config. */
import {
  mkdtemp,
  cp,
  copyFile,
  mkdir,
  open,
  writeFile,
  readFile,
  access,
} from "node:fs/promises";
import { tmpdir, homedir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { chromium, devices } from "@playwright/test";
let legacyConfig = false;
try {
  await access(join(homedir(), ".wrangler"));
  legacyConfig = true;
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (legacyConfig)
  throw Error(
    "EXISTING_LEGACY_CLOUDFLARE_PROFILE: this local test refuses to read it; use a clean development environment.",
  );
const root = await mkdtemp(join(tmpdir(), "needu-pages-"));
await cp("dist", join(root, "dist"), { recursive: true });
await copyFile("wrangler.toml", join(root, "wrangler.toml"));
await mkdir(join(root, "cli-config"), { mode: 0o700 });
const log = await open(join(root, "wrangler.log"), "w", 0o600);
const child = spawn(
  process.execPath,
  [
    resolve("node_modules/wrangler/bin/wrangler.js"),
    "pages",
    "dev",
    "dist",
    "--ip",
    "127.0.0.1",
    "--port",
    "4176",
  ],
  {
    cwd: root,
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      XDG_CONFIG_HOME: join(root, "cli-config"),
      XDG_CACHE_HOME: join(root, "cli-cache"),
      WRANGLER_SEND_METRICS: "false",
      CI: "true",
    },
    stdio: ["ignore", log.fd, log.fd],
  },
);
let browser;
try {
  let ready = false;
  for (let n = 0; n < 120; n++) {
    if (child.exitCode !== null) throw Error("PAGES_START_FAILED");
    try {
      if ((await fetch("http://127.0.0.1:4176/")).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!ready) throw Error("PAGES_START_TIMEOUT");
  const response = await fetch("http://127.0.0.1:4176/");
  const csp = response.headers.get("content-security-policy");
  if (
    !csp?.includes("frame-ancestors 'none'") ||
    response.headers.get("x-content-type-options") !== "nosniff"
  )
    throw Error("PAGES_SECURITY_HEADERS");
  const html = await response.text(),
    asset = html.match(/<script[^>]*src="([^"]+)"/)?.[1];
  if (!asset) throw Error("ENTRY_ASSET");
  const js = await fetch("http://127.0.0.1:4176" + asset);
  if (!js.ok || !js.headers.get("content-type")?.includes("javascript"))
    throw Error("STATIC_ASSET_REWRITTEN");
  const chat = await fetch("http://127.0.0.1:4176/chat", {
    redirect: "manual",
  });
  if (
    chat.status !== 302 ||
    !chat.headers.get("location")?.endsWith("/service-ended")
  )
    throw Error("CHAT_REDIRECT");
  browser = await chromium.launch();
  const results = [];
  for (const [name, device] of [
    ["desktop", { viewport: { width: 1280, height: 900 } }],
    ["mobile", devices["iPhone 13"]],
  ]) {
    const context = await browser.newContext(device),
      page = await context.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (r) =>
      new URL(r.request().url()).hostname === "127.0.0.1"
        ? r.continue()
        : r.abort(),
    );
    await page.goto("http://127.0.0.1:4176/");
    await page
      .getByText(/서비스 연결 설정을 준비 중입니다/)
      .first()
      .waitFor();
    await page.goto("http://127.0.0.1:4176/chat");
    await page.getByRole("heading", { name: "니쥬챗 운영 안내" }).waitFor();
    if (errors.length) throw Error("PAGES_BROWSER_ERROR");
    results.push({ name, passed: true });
    await context.close();
  }
  await mkdir("test-results", { recursive: true });
  const report = {
    localOnly: true,
    headers: true,
    assetRouting: true,
    chatRedirect302: true,
    browsers: results,
  };
  await writeFile(
    "test-results/pages-report.json",
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report));
} catch (e) {
  console.error(
    (await readFile(join(root, "wrangler.log"), "utf8")).slice(-2000),
  );
  throw e;
} finally {
  await browser?.close();
  if (child.exitCode === null) {
    child.kill("SIGTERM");
    await new Promise((resolve) => {
      child.once("exit", resolve);
      setTimeout(resolve, 3000).unref();
    });
  }
  await log.close();
}
