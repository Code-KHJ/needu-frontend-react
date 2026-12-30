import { test, expect } from "vitest";
import { legacyDestination } from "./legacy-links";
test("preserves legacy search/name/region/count order/page and exposes unsupported filter remapping", () => {
  const next = new URL(
    legacyDestination(
      "/review/search/training",
      "?corp_name=가온&region=서울&order=cnt&page=2&cost=50000&score=3,4&hashtags=17",
    )!,
    "https://synthetic.invalid",
  );
  expect(next.pathname).toBe("/institutions");
  expect(Object.fromEntries(next.searchParams)).toMatchObject({
    q: "가온",
    city: "서울",
    kind: "training",
    order: "reviews",
    page: "2",
    cost_max: "50000",
    legacy_filter_notice: "1",
  });
});
test.each([
  ["/review/working/write", "/reviews/new?kind=working"],
  ["/review/training/write", "/reviews/new?kind=training"],
  ["/community/question/write", "/write?category=question"],
  ["/notice/list", "/notice"],
  ["/mypage/training", "/mypage?tab=reviews"],
  ["/review/working/edit", "/mypage?tab=reviews"],
])("old journey %s reaches its actual new entry", (path, to) =>
  expect(legacyDestination(path, "")).toBe(to),
);
test("keeps category query search and does not interfere with UUID detail routes", () => {
  expect(legacyDestination("/community/free", "?search=실습&page=3")).toBe(
    "/community?category=free&q=%EC%8B%A4%EC%8A%B5&page=3",
  );
  expect(legacyDestination("/community/preview-post-1", "")).toBeNull();
});
