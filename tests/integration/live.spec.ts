import { test, expect, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
const fixture = JSON.parse(
  readFileSync(
    process.env.NEEDU_BROWSER_FIXTURE ??
      join(homedir(), ".local/share/needu-integration/browser-fixture.json"),
    "utf8",
  ),
);
async function login(page: Page, email = fixture.member.email) {
  await page.goto("/login");
  await page.getByLabel("이메일", { exact: true }).fill(email);
  await page
    .getByLabel("비밀번호", { exact: true })
    .fill(fixture.member.password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "님의 공간",
  );
}
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) =>
    ["127.0.0.1", "localhost"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test("real catalog, authenticated review, attachment, discussion and ownership", async ({
  page,
}, info) => {
  await page.goto("/institutions?q=" + fixture.tag);
  await expect(
    page.getByRole("link", { name: new RegExp("통합 합성 기관") }),
  ).toBeVisible();
  await login(page);
  await page.goto("/reviews/new?institution=" + fixture.institutionId);
  await page.getByLabel("근무 시작일", { exact: true }).fill("2024-01-01");
  await page.getByLabel("직종", { exact: true }).fill("사회복지사");
  await page
    .getByLabel("한 줄 요약")
    .fill("실제 스택 " + info.project.name + " 리뷰");
  await page
    .getByLabel("좋았던 점 (30~1,000자)", { exact: true })
    .fill(
      "동료와 함께 실무를 배우고 서로의 경험을 나누는 시간이 충분한 합성 기관입니다.",
    );
  await page
    .getByLabel("개선되면 좋을 점 (30~1,000자)", { exact: true })
    .fill(
      "업무가 겹치는 시기에 일정을 좀 더 일찍 공유한다면 더욱 안정적으로 일할 수 있겠습니다.",
    );
  await page.getByRole("button", { name: "리뷰 등록", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "통합 합성 기관 " + fixture.tag,
  );
  await page.goto("/write");
  await page
    .getByRole("combobox", { name: "게시판", exact: true })
    .selectOption("question");
  await page
    .getByLabel("제목", { exact: true })
    .fill("실제 스택 " + info.project.name + " 이야기");
  await page
    .getByLabel("이야기", { exact: true })
    .fill(
      "**함께 배우는 경험**을 합성 자료로 나눕니다. 실제 사용자 데이터는 사용하지 않습니다.",
    );
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j4a8AAAAASUVORK5CYII=",
    "base64",
  );
  await page.locator("input[type=file]").setInputFiles({
    name: "synthetic.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(page.getByText("파일을 첨부했습니다.")).toBeVisible();
  await page.getByRole("button", { name: "미리보기", exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "이야기 미리보기" })
      .getByText("함께 배우는 경험", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "이야기 등록", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "실제 스택 " + info.project.name + " 이야기",
  );
  const path = new URL(page.url()).pathname;
  await expect(
    page.getByRole("link", { name: "첨부파일 열기 ↗" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "로그아웃", exact: true }).click();
  await login(page, `integration-${fixture.tag}-1@example.invalid`);
  await page.goto(path + "/edit");
  await expect(
    page.getByText("본인이 작성한 이야기만 수정할 수 있습니다."),
  ).toBeVisible();
  await page.goto(path);
  await page
    .getByLabel("경험과 답변 나누기")
    .fill("서로의 경험을 존중하는 합성 답변을 남깁니다.");
  await page.getByRole("button", { name: "댓글 등록", exact: true }).click();
  await expect(
    page.getByText("서로의 경험을 존중하는 합성 답변을 남깁니다.", {
      exact: true,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  mkdirSync("test-results/screenshots", { recursive: true });
  await page.screenshot({
    path: `test-results/screenshots/live-discussion-${info.project.name}.png`,
    fullPage: true,
  });
});
test("real member/admin access and ended chat", async ({ page }) => {
  await login(page);
  await page.goto("/admin");
  await expect(page.getByText("관리자만 볼 수 있는 화면입니다.")).toBeVisible();
  await login(page, fixture.admin.email);
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "운영 관리", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /검수 대기·보류/ }),
  ).toBeVisible();
  await page
    .getByLabel("회원 검색", { exact: true })
    .fill(fixture.member.email);
  await page.getByRole("button", { name: "회원 찾기", exact: true }).click();
  await expect(
    page.getByText("통합" + fixture.tag + "0", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("수정할 기관 검색", { exact: true }).fill(fixture.tag);
  await page
    .getByRole("button", {
      name: "통합 합성 기관 " + fixture.tag + " 수정",
      exact: true,
    })
    .click();
  await page.getByLabel("시·군·구", { exact: true }).fill("종로구");
  await page
    .getByRole("button", { name: "기관 정보 저장", exact: true })
    .click();
  await expect(
    page.getByText("기관 정보를 저장했습니다.", { exact: true }),
  ).toBeVisible();
  await page.goto("/chat");
  await expect(
    page.getByRole("heading", { name: "니쥬챗 운영 안내" }),
  ).toBeVisible();
});
async function mailLink(email: string, previous?: string) {
  let found: any;
  await expect
    .poll(
      async () => {
        const list = await (
          await fetch(fixture.mailpit + "/api/v1/messages")
        ).json();
        found = list.messages?.find(
          (m: any) =>
            m.ID !== previous && m.To?.some((t: any) => t.Address === email),
        );
        return Boolean(found);
      },
      { timeout: 15000 },
    )
    .toBe(true);
  const detail = await (
    await fetch(fixture.mailpit + "/api/v1/message/" + found.ID)
  ).json();
  const link = String(detail.Text ?? detail.HTML)
    .replace(/&amp;/g, "&")
    .match(/https?:\/\/[^\s"<>]+/g)
    ?.find((x) => x.includes("/auth/v1/verify"));
  if (!link || !["127.0.0.1", "localhost"].includes(new URL(link).hostname))
    throw Error("LOCAL_MAIL_LINK");
  return { id: found.ID, url: link };
}
test("real signup, SMTP confirmation, PKCE callback, phone gate/OTP and password recovery", async ({
  page,
}, info) => {
  const tag = Date.now().toString(36) + info.project.name;
  const email = "browser-" + tag + "@example.invalid";
  const password = "Synthetic-browser-password-123!";
  await page.goto("/signup");
  await page.getByLabel("이메일", { exact: true }).fill(email);
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByLabel("비밀번호 확인", { exact: true }).fill(password);
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "확인 메일 받기", exact: true })
    .click();
  await expect(page.getByText(/확인 메일을 보냈습니다/)).toBeVisible();
  const signup = await mailLink(email);
  await page.goto(signup.url);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "님의 공간",
  );
  await page
    .getByLabel("닉네임", { exact: true })
    .fill("합성" + tag.slice(-16));
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "설정 저장", exact: true }).click();
  await expect(
    page.getByText("설정을 저장했습니다.", { exact: true }),
  ).toBeVisible();
  await page.goto("/write");
  await expect(
    page.getByRole("heading", {
      name: "전화번호 인증을 완료해 주세요.",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "전화번호 인증하기", exact: true })
    .click();
  const phone = "+1555" + String(1000000 + Math.floor(Math.random() * 8999999));
  await page.getByLabel("전화번호", { exact: true }).fill(phone);
  await page
    .getByRole("button", { name: "인증번호 요청", exact: true })
    .click();
  await expect(
    page.getByText("인증번호를 보냈습니다.", { exact: true }),
  ).toBeVisible();
  const events = await (await fetch("http://127.0.0.1:4199/events")).json();
  const sms = events
    .filter(
      (x: any) =>
        x.host === "api.tason.com" && x.body?.data?.[0]?.user_email === phone,
    )
    .at(-1);
  const otp = sms?.body.data[0].map_content.match(/[0-9]{6}/)?.[0];
  if (!otp) throw Error("LOCAL_SMS_FIXTURE");
  await page.getByLabel("인증번호", { exact: true }).fill(otp);
  await page.getByRole("button", { name: "인증 확인", exact: true }).click();
  await expect(
    page.getByText("전화번호 인증을 완료했습니다.", { exact: true }),
  ).toBeVisible();
  await page.locator("input[type=file]").setInputFiles({
    name: "synthetic-avatar.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j4a8AAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await expect(
    page.getByText("프로필 이미지를 변경했습니다.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: /님의 프로필 이미지/ }),
  ).toBeVisible();
  await page.goto("/write");
  await expect(
    page.getByRole("heading", { name: "동료에게 이야기 나누기", exact: true }),
  ).toBeVisible();
  await page.goto("/find/pw");
  await page.getByLabel("이메일", { exact: true }).fill(email);
  await page
    .getByRole("button", { name: "재설정 안내 받기", exact: true })
    .click();
  await expect(page.getByText(/가입된 이메일이라면 재설정 안내/)).toBeVisible();
  const recovery = await mailLink(email, signup.id);
  await page.goto(recovery.url);
  await expect(
    page.getByRole("heading", { name: "새 비밀번호 설정", exact: true }),
  ).toBeVisible();
  const changed = "Synthetic-changed-password-456!";
  await page.getByLabel("비밀번호", { exact: true }).fill(changed);
  await page.getByLabel("비밀번호 확인", { exact: true }).fill(changed);
  await page
    .getByRole("button", { name: "비밀번호 변경", exact: true })
    .click();
  await expect(page.getByText(/비밀번호를 변경했습니다/)).toBeVisible();
  await page.getByRole("button", { name: "로그아웃", exact: true }).click();
  await page.goto("/login");
  await page.getByLabel("이메일", { exact: true }).fill(email);
  await page.getByLabel("비밀번호", { exact: true }).fill(changed);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "님의 공간",
  );
});
