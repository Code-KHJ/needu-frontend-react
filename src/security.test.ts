import { describe, test, expect } from "vitest";
import { safeNext } from "./AuthPages";
import { contentUrl, retiredLink } from "./content";
import RichText from "./Markdown";
import { errorMessage } from "./api";
describe("safe user-facing boundaries", () => {
  test.each([
    "https://evil.invalid",
    "//evil.invalid",
    "/\\evil.invalid",
    null,
  ])("does not redirect outside the app: %s", (value) =>
    expect(safeNext(value)).toBe("/mypage"),
  );
  test("keeps an in-app return path", () =>
    expect(safeNext("/reviews/new?kind=training")).toBe(
      "/reviews/new?kind=training",
    ));
  test("network errors and internal SQL details are actionable without leaking internals", () => {
    expect(errorMessage(new Error("Failed to fetch"))).toContain("다시 시도");
    expect(
      errorMessage({ message: "secret internal relation error" }),
    ).not.toContain("secret");
    expect(errorMessage({ message: "본인 리뷰만 수정할 수 있습니다" })).toBe(
      "본인 리뷰만 수정할 수 있습니다",
    );
  });
});

test("retired chat destinations never become active content links", () => {
  expect(retiredLink("https://needu.oopy.io/page")).toBe(true);
  expect(retiredLink("https://www.bokji.net/")).toBe(false);
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
test("Markdown keeps formatting without HTML execution, unsafe links or remote image requests", () => {
  const html = renderToStaticMarkup(
    createElement(RichText, {
      text: "**굵은 글씨**\n\n<script>alert(1)</script>\n\n[위험](javascript:alert(1)) ![사진](https://tracker.invalid/pixel)\n\n[종료](https://needu.oopy.io)",
    }),
  );
  expect(html).toContain("<strong>굵은 글씨</strong>");
  expect(html).not.toContain("<script");
  expect(html).not.toContain("javascript:");
  expect(html).not.toContain("<img");
  expect(html).not.toContain('href="https://needu.oopy.io');
  expect(contentUrl("//evil.invalid")).toBe("");
  expect(contentUrl("/\\evil.invalid")).toBe("");
  expect(contentUrl("/community")).toBe("/community");
});
