import { chromium, devices } from "@playwright/test";
import { spawn } from "node:child_process";
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4174",
    "--strictPort",
  ],
  { stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw Error("PREVIEW_START_FAILED");
    try {
      await fetch("http://127.0.0.1:4174");
      break;
    } catch {
      if (i === 49) throw Error("PREVIEW_TIMEOUT");
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  browser = await chromium.launch();
  for (const [name, device] of [
    ["desktop", { viewport: { width: 1280, height: 900 } }],
    ["mobile", devices["iPhone 13"]],
  ]) {
    const context = await browser.newContext(device);
    const page = await context.newPage();
    const virtualPages = process.env.NEEDU_PAGES_CLOSED_TEST === "true";
    const origin = virtualPages
      ? "https://needu-staging.pages.dev"
      : "http://127.0.0.1:4174";
    const errors = [];
    const external = [];
    const mutations = [];
    page.on("request", (request) => {
      if (!["GET", "HEAD"].includes(request.method()))
        mutations.push(request.method());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (virtualPages && url.hostname === "needu-staging.pages.dev") {
        return route.fulfill({
          response: await route.fetch({
            url: "http://127.0.0.1:4174" + url.pathname + url.search,
          }),
        });
      }
      if (url.hostname !== "127.0.0.1") {
        external.push(url.origin);
        return route.abort();
      }
      return route.continue();
    });
    await page.goto(origin + "/");
    const closed =
      process.env.NEEDU_STAGING_CLOSED_TEST === "true" || virtualPages;
    await page
      .getByText(
        closed
          ? /NEEDU 테스트 환경 준비 중/
          : /서비스 연결 설정을 준비 중입니다/,
      )
      .first()
      .waitFor();
    if (closed && (await page.locator("input,form").count()))
      throw Error("STAGING_INPUT_EXPOSED");
    if (closed)
      for (const path of ["/signup", "/find/pw", "/subscribe"]) {
        await page.goto(origin + path);
        await page
          .getByRole("heading", { name: "NEEDU 테스트 환경 준비 중" })
          .waitFor();
        if (await page.locator("input,form").count())
          throw Error("STAGING_INPUT_EXPOSED");
      }
    if (await page.getByText(/로컬 합성 데이터 화면/).count())
      throw Error("DEMO_IN_PRODUCTION");
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    )
      throw Error("OVERFLOW");
    await page.goto(origin + "/chat");
    await page
      .getByRole("heading", {
        name: closed ? "NEEDU 테스트 환경 준비 중" : "니쥬챗 운영 안내",
      })
      .waitFor();
    if (closed) {
      await page.goto(origin + "/");
      await page
        .getByRole("link", { name: "합성 자료로 화면 미리보기" })
        .click();
      await page
        .getByRole("heading", { name: /다음 선택에 도움이 되는/ })
        .waitFor();
      await page
        .getByRole("button", { name: "리뷰 예시 보기" })
        .first()
        .click();
      await page.getByRole("region", { name: "합성 리뷰 예시" }).waitFor();
      for (const section of ["공모 정보", "커뮤니티", "기관·리뷰"]) {
        await page.getByRole("button", { name: section, exact: true }).click();
        await page
          .getByRole("heading", { name: section, exact: true })
          .waitFor();
      }
      if (await page.locator("input,form,textarea").count())
        throw Error("PREVIEW_INPUT_EXPOSED");
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("PREVIEW_OVERFLOW");
      await page.screenshot({
        path: `test-results/preview-${name}.png`,
        fullPage: true,
      });
    }
    if (errors.length || external.length || mutations.length)
      throw Error("UNEXPECTED_BROWSER_ERROR_OR_NETWORK");
    console.log(
      JSON.stringify({
        name,
        productionSmoke: true,
        stagingClosed: closed,
        localVirtualPagesOrigin: virtualPages,
        demo: false,
        externalRequests: external.length,
        mutations: mutations.length,
        readOnlyPreview: closed,
        pageErrors: errors.length,
      }),
    );
    await context.close();
  }
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
