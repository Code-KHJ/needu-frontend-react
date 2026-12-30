import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
async function login(
  page: import("@playwright/test").Page,
  email = "member@example.invalid",
) {
  await page.goto("/login");
  await page.getByLabel("이메일", { exact: true }).fill(email);
  await page
    .getByLabel("비밀번호", { exact: true })
    .fill("synthetic-password-123");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "테스트 회원님의 공간" }),
  ).toBeVisible();
}
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return ["127.0.0.1", "localhost"].includes(url.hostname)
      ? route.continue()
      : route.abort();
  });
});
test("home, no chat entry, responsive navigation and screenshots", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "동료의 경험",
  );
  expect(
    await page
      .getByRole("navigation")
      .getByText("니쥬챗", { exact: true })
      .count(),
  ).toBe(0);
  await expect(
    page
      .locator(".institution-card")
      .getByText("합성 푸른마을종합사회복지관", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await mkdir("test-results/screenshots", { recursive: true });
  await page.screenshot({
    path: `test-results/screenshots/home-${info.project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
  await page.goto("/chat");
  await expect(
    page.getByRole("heading", { name: "니쥬챗 운영 안내" }),
  ).toBeVisible();
});
test("search, empty results, reset and detail tabs", async ({ page }) => {
  await page.goto("/institutions");
  await page.getByLabel("기관명", { exact: true }).fill("없는합성기관");
  await page.getByRole("button", { name: "검색", exact: true }).click();
  await expect(page.getByText("아직 등록된 내용이 없어요.")).toBeVisible();
  await page.getByRole("button", { name: "초기화" }).click();
  await page.getByRole("link", { name: /합성 푸른마을/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "푸른마을",
  );
  await expect(page.getByText("직접 경험을 나누면")).toBeVisible();
  await page.getByRole("button", { name: "실습 리뷰", exact: true }).click();
  await expect(page.getByText("아직 등록된 내용이 없어요.")).toBeVisible();
});
test("login and create review, then discussion and comment", async ({
  page,
}) => {
  await login(page);
  await page.goto("/reviews/new?institution=1");
  await page.getByLabel("근무 시작일", { exact: true }).fill("2024-01-01");
  await page.getByLabel("직종", { exact: true }).fill("사회복지사");
  await page.getByLabel("한 줄 요약").fill("함께 배우는 합성 기관의 경험");
  await page
    .getByLabel("좋았던 점 (30~1,000자)", { exact: true })
    .fill(
      "동료와 함께 사례를 논의하면서 실무를 배울 기회가 충분했고 서로 존중하는 분위기였습니다.",
    );
  await page
    .getByLabel("개선되면 좋을 점 (30~1,000자)", { exact: true })
    .fill(
      "업무가 겹치는 시기에 일정과 역할을 좀 더 일찍 공유하면 더욱 안정적으로 일할 수 있겠습니다.",
    );
  await page.getByRole("button", { name: "리뷰 등록", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "함께 배우는 합성 기관의 경험" }),
  ).toBeVisible();
  await page.goto("/write");
  await page
    .getByLabel("제목", { exact: true })
    .fill("합성 테스트에서 나누는 이야기");
  await page
    .getByLabel("이야기", { exact: true })
    .fill(
      "동료와 함께 배우는 과정에 대해 이야기하고 싶습니다. 이것은 실제 회원 자료가 아닌 합성 내용입니다.",
    );
  await page.getByRole("button", { name: "미리보기", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "이야기 미리보기" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "이야기 등록", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "합성 테스트에서 나누는 이야기",
  );
  await page
    .getByLabel("경험과 답변 나누기")
    .fill("동료의 경험을 존중하며 나누면 좋겠습니다.");
  await page.getByRole("button", { name: "댓글 등록", exact: true }).click();
  await expect(
    page.getByText("동료의 경험을 존중하며 나누면 좋겠습니다.", {
      exact: true,
    }),
  ).toBeVisible();
});
test("privacy-containing post stays pending with clear feedback", async ({
  page,
}) => {
  await login(page);
  await page.goto("/write");
  await page.getByLabel("제목", { exact: true }).fill("확인 대기 합성 이야기");
  await page
    .getByLabel("이야기", { exact: true })
    .fill(
      "개인정보 예시 010-1234-5678는 합성 정보이며 실제로 연락하지 않습니다.",
    );
  await page.getByRole("button", { name: "이야기 등록", exact: true }).click();
  await expect(page.getByText("검수 대기", { exact: true })).toBeVisible();
  await expect(page.getByText(/본인과 운영자에게만 보입니다/)).toBeVisible();
});
test("admin access is role-dependent", async ({ page }) => {
  await login(page);
  await page.goto("/admin");
  await expect(page.getByText("관리자만 볼 수 있는 화면입니다.")).toBeVisible();
  await page.goto("/login");
  await page
    .getByLabel("이메일", { exact: true })
    .fill("admin@example.invalid");
  await page
    .getByLabel("비밀번호", { exact: true })
    .fill("synthetic-password-123");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "운영 관리", exact: true }),
  ).toBeVisible();
});
