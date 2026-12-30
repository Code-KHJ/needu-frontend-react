import { chromium, devices, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
const live = process.env.NEEDU_PREVIEW_ORIGIN;
if (live && live !== "https://needu-staging.pages.dev")
  throw Error("EXACT_STAGING_ORIGIN_ONLY");
const origin = live || "https://needu-staging.pages.dev";
const server = live
  ? null
  : spawn(
      process.execPath,
      [
        "node_modules/vite/bin/vite.js",
        "preview",
        "--host",
        "127.0.0.1",
        "--port",
        "4175",
        "--strictPort",
      ],
      { stdio: "ignore" },
    );
const output = live
  ? process.env.HOME + "/.local/share/needu-staging/ui-review-after"
  : "test-results/shared-preview";
let browser;
const results = [];
try {
  if (server)
    for (let i = 0; i < 50; i++) {
      if (server.exitCode !== null) throw Error("PREVIEW_START_FAILED");
      try {
        await fetch("http://127.0.0.1:4175");
        break;
      } catch {
        if (i === 49) throw Error("PREVIEW_TIMEOUT");
        await new Promise((r) => setTimeout(r, 100));
      }
    }
  await mkdir(output, { recursive: true });
  browser = await chromium.launch();
  for (const [name, device] of [
    ["desktop", { viewport: { width: 1440, height: 1000 } }],
    ["mobile", devices["iPhone 13"]],
    ["narrow", { viewport: { width: 320, height: 800 } }],
  ]) {
    const context = await browser.newContext(device),
      page = await context.newPage();
    let external = 0,
      mutations = 0;
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.name));
    await page.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (!["GET", "HEAD"].includes(req.method())) {
        mutations++;
        return route.abort();
      }
      if (url.origin !== origin) {
        external++;
        return route.abort();
      }
      if (!live)
        return route.fulfill({
          response: await route.fetch({
            url: "http://127.0.0.1:4175" + url.pathname + url.search,
          }),
        });
      return route.continue();
    });
    const capturedStates = [];
    let firstFoldScreenshots = 0;
    const shot = async (label) => {
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur();
        window.scrollTo(0, 0);
        return new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      });
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      if (audit.violations.length) {
        const findings = audit.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => ({
            target: n.target,
            summary: n.failureSummary,
          })),
        }));
        await writeFile(
          output + "/a11y-" + name + "-" + label + ".json",
          JSON.stringify(findings, null, 2),
        );
        throw Error(
          "ACCESSIBILITY_" +
            label +
            "_" +
            audit.violations.map((v) => v.id).join("_"),
        );
      }
      await expect(
        page.locator(
          'input[type="email"],input[type="password"],input[type="file"],textarea',
        ),
      ).toHaveCount(0);
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("OVERFLOW_" + label);
      if (
        [
          "home",
          "catalog",
          "institution",
          "community-all",
          "grants-all",
          "post",
        ].includes(label)
      ) {
        await page.screenshot({
          path: output + "/" + name + "-" + label + "-viewport.png",
        });
        firstFoldScreenshots++;
      }
      await page.screenshot({
        path: output + "/" + name + "-" + label + ".png",
        fullPage: true,
      });
      capturedStates.push(label);
    };
    await page.goto(origin + "/preview", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "동료의 경험",
    );
    await expect(page.locator(".institution-card")).toHaveCount(3);
    await shot("home");
    const density = await page
      .locator(".institution-card")
      .evaluateAll((items) => ({
        firstInstitutionTop: Math.round(items[0].getBoundingClientRect().top),
        visibleInstitutions: items.filter(
          (item) => item.getBoundingClientRect().bottom <= innerHeight,
        ).length,
        viewportHeight: innerHeight,
        heroDecorations: document.querySelectorAll(
          ".hero,.hero-story,.institution-symbol",
        ).length,
      }));
    const homeKind = page.getByRole("group", { name: "홈 리뷰 종류" });
    await homeKind.getByRole("button", { name: "실습", exact: true }).click();
    await expect(page.locator(".review-teasers > a")).toHaveCount(2);
    await expect(page.locator(".institution-card").first()).toContainText(
      "리뷰 4개",
    );
    await shot("home-training");
    await homeKind.getByRole("button", { name: "전체", exact: true }).click();
    await expect(page.locator(".review-teasers > a")).toHaveCount(4);
    await page.getByLabel("기관명 검색", { exact: true }).fill("가온");
    await page.getByRole("button", { name: "기관 찾기", exact: true }).click();
    await expect(page.locator(".institution-card")).toHaveCount(1);
    await expect(page).toHaveURL(/\/preview\/institutions\?q=/);
    await shot("search");
    await page.getByRole("link", { name: /가온마을종합사회복지관/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "가온마을",
    );
    await expect(
      page.getByRole("heading", {
        name: "함께 고민하는 동료가 있어 든든했어요",
      }),
    ).toBeVisible();
    await shot("institution");
    await page.getByRole("button", { name: "실습 리뷰", exact: true }).click();
    await expect(
      page.getByRole("heading", {
        name: "실무와 이론을 연결해 볼 수 있었던 실습",
      }),
    ).toBeVisible();
    await shot("training");
    await page
      .getByRole("link", { name: "기관 목록으로", exact: false })
      .click();
    await page.getByLabel("기관명", { exact: true }).fill("없는기관");
    await page.getByRole("button", { name: "검색", exact: true }).click();
    await expect(page.getByText("아직 등록된 내용이 없어요.")).toBeVisible();
    await shot("empty");
    await page.getByRole("button", { name: "초기화", exact: true }).click();
    await expect(page.locator(".institution-card")).toHaveCount(6);
    await page.getByLabel("기관 정렬").selectOption("reviews");
    await expect(page.locator(".institution-card").first()).toContainText(
      "가온마을",
    );
    await shot("catalog");
    await page
      .getByLabel("리뷰 종류", { exact: true })
      .selectOption("training");
    await page.getByLabel("실습비 상한 (원)", { exact: true }).fill("50000");
    await page.getByLabel("최소 실습 인원", { exact: true }).fill("5");
    await page.getByLabel("기간 상한 (시간)", { exact: true }).fill("160");
    await page.getByRole("button", { name: "검색", exact: true }).click();
    await expect(page.locator(".institution-card")).toHaveCount(1);
    await shot("training-filter");
    await page.getByRole("button", { name: "초기화", exact: true }).click();
    // Exercise the actual responsive shared navigation, including mobile menu state.
    if (name !== "desktop")
      await page.getByRole("button", { name: "메뉴 열기" }).click();
    await page
      .getByRole("navigation", { name: "주 메뉴", exact: true })
      .getByRole("link", { name: "커뮤니티", exact: true })
      .click();
    await expect(page.locator(".community-feed .post-card")).toHaveCount(4);
    await shot("community-all");
    await page
      .getByRole("button", { name: "질문과 답변", exact: true })
      .click();
    await expect(page.locator(".community-feed .post-card")).toHaveCount(2);
    await page.getByLabel("답변을 기다리는 질문").check();
    await expect(page.locator(".community-feed .post-card")).toHaveCount(1);
    await shot("community");
    await page.getByLabel("답변을 기다리는 질문").uncheck();
    await page.getByRole("link", { name: /처음 맡은 사례회의/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "처음 맡은 사례회의",
    );
    await expect(
      page.getByText("합성 답변입니다.", { exact: false }).first(),
    ).toBeVisible();
    await expect(page.locator(".prose strong").first()).toContainText(
      "사례 개요",
    );
    await shot("post");
    await page.goto(origin + "/preview/grants");
    await expect(page.locator(".grant-card")).toHaveCount(4);
    await shot("grants-all");
    await page.getByLabel("공모 정보 검색", { exact: true }).fill("청년");
    await page.getByRole("button", { name: "검색", exact: true }).click();
    await expect(page.locator(".grant-card")).toHaveCount(1);
    await shot("grants");
    for (const path of [
      "/login",
      "/signup",
      "/write",
      "/reviews/new",
      "/mypage",
      "/admin",
      "/subscribe",
      "/auth/callback?code=synthetic",
      "/community/preview-post-1/edit",
    ]) {
      await page.goto(origin + "/preview" + path);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "둘러보기만",
      );
      await expect(page.locator("input,textarea,form")).toHaveCount(0);
    }
    await page.goto(origin + "/preview/chat");
    await expect(
      page.getByRole("heading", { name: "니쥬챗 운영 안내" }),
    ).toBeVisible();
    await expect(
      page
        .getByRole("navigation")
        .getByRole("link", { name: "니쥬챗", exact: true }),
    ).toHaveCount(0);
    await page.goto(origin + "/preview/about");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "사회복지",
    );
    await shot("about");
    await page.goto(origin + "/preview/notice");
    await expect(page.locator(".post-card")).toHaveCount(1);
    const outbound = await page
      .locator("a")
      .evaluateAll(
        (links) =>
          links.filter((a) => new URL(a.href).origin !== location.origin)
            .length,
      );
    if (outbound) throw Error("EXTERNAL_LINK_EXPOSED");
    const stored = await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    }));
    if (stored.local || stored.session) throw Error("PREVIEW_PERSISTENCE");
    await page.goto(origin + "/");
    await expect(
      page.getByRole("heading", { name: "NEEDU 테스트 환경 준비 중" }),
    ).toBeVisible();
    await expect(page.locator("input,form")).toHaveCount(0);
    if (external || mutations || errors.length)
      throw Error("NETWORK_OR_RENDER_ERROR");
    results.push({
      name,
      sharedServiceJourneys: true,
      externalRequests: external,
      mutatingRequests: mutations,
      pageErrors: errors.length,
      sensitiveForms: 0,
      storageWrites: 0,
      screenStates: capturedStates.length,
      fullPageScreenshots: capturedStates.length,
      firstFoldScreenshots,
      density,
      wcagAxeViolations: 0,
    });
    await context.close();
  }
  await writeFile(
    output + "/results.json",
    JSON.stringify(
      { at: new Date().toISOString(), origin, live: Boolean(live), results },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ live: Boolean(live), results }));
} finally {
  await browser?.close();
  server?.kill("SIGTERM");
}
