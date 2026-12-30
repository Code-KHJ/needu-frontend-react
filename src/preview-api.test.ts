import { test, expect, vi } from "vitest";
vi.hoisted(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://bohcetkttusskhbtcbuy.supabase.co");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-synthetic-not-a-key");
});
vi.mock("./staging", () => ({
  staging: true,
  stagingClosed: true,
  previewEnabled: true,
  assertPreviewReadOnly: () => {
    throw Error("읽기 전용 미리보기");
  },
}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => {
    throw Error("SDK_MUST_NOT_START");
  }),
}));
import { api, client, configured } from "./api";
import { createClient } from "@supabase/supabase-js";
import { readPreview } from "./preview-data";
import { previewRouteAllowed } from "./PreviewBoundary";
test("public preview never constructs Auth/Storage SDK and returns detached synthetic data", async () => {
  expect(client).toBeNull();
  expect(configured).toBe(false);
  const first = await api.read<{ items: { name: string }[] }>("institutions");
  first.items[0].name = "changed";
  expect((await api.read<typeof first>("institutions")).items[0].name).not.toBe(
    "changed",
  );
  expect(await api.read("me")).toBeNull();
  expect(createClient).not.toHaveBeenCalled();
});
test("every write, Auth, provider, upload, signed asset and subscription entry fails without transport", async () => {
  const transport = vi.spyOn(globalThis, "fetch");
  const attempts = [
    () => api.command("save_post", {}),
    () => api.login("never@example.invalid", "unused"),
    () => api.logout(),
    () => api.signup("never@example.invalid", "unused"),
    () => api.oauth("google"),
    () => api.reset("never@example.invalid"),
    () => api.password("unused"),
    () => api.phone("synthetic"),
    () => api.verifyPhone("synthetic", "unused"),
    () => api.upload(new File(["synthetic"], "safe.txt"), "community"),
    () => api.asset("synthetic", "community"),
    () => api.subscription({ email: "never@example.invalid" }),
  ];
  for (const attempt of attempts) await expect(attempt()).rejects.toThrow();
  expect(transport).not.toHaveBeenCalled();
  expect(createClient).not.toHaveBeenCalled();
  transport.mockRestore();
});
test("fixture reads cover real filters, working/training tabs, empty and unavailable private resources", () => {
  expect(
    (readPreview("institutions", { q: "없는기관" }) as { items: unknown[] })
      .items,
  ).toHaveLength(0);
  expect(
    (readPreview("institutions", { city: "서울" }) as { items: unknown[] })
      .items,
  ).toHaveLength(2);
  expect(
    readPreview("reviews", {
      institution_id: 101,
      kind: "training",
    }) as unknown[],
  ).toHaveLength(1);
  expect(
    readPreview("posts", {
      category: "question",
      unanswered: true,
    }) as unknown[],
  ).toHaveLength(1);
  expect(readPreview("post", { id: "missing" })).toBeNull();
  expect(() => readPreview("admin")).toThrow();
});
test.each([
  "/login",
  "/signup",
  "/write",
  "/reviews/new",
  "/mypage",
  "/admin",
  "/subscribe",
  "/auth/callback",
  "/reset/password/anything",
  "/community/preview-post-1/edit",
])("sensitive route never mounts a form: %s", (path) =>
  expect(previewRouteAllowed(path)).toBe(false),
);

test("home working/training controls use separate synthetic aggregates without mutating base fixtures", () => {
  const working = readPreview("institutions", {
    kind: "working",
    order: "reviews",
  }) as { items: { score: number; review_count: number }[] };
  const training = readPreview("institutions", {
    kind: "training",
    order: "reviews",
  }) as typeof working;
  expect(working.items[0]).toMatchObject({ score: 4.2, review_count: 8 });
  expect(training.items[0]).toMatchObject({ score: 4.5, review_count: 4 });
  expect(
    (readPreview("institutions", { order: "reviews" }) as typeof working)
      .items[0],
  ).toMatchObject({ score: 4.3, review_count: 12 });
});
