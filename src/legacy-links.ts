/** Preserve navigable legacy journeys without inventing numeric-ID/tag mappings. */
export function legacyDestination(path: string, search: string): string | null {
  const old = new URLSearchParams(search);
  const review = path.match(/^\/review\/search\/(working|training)\/?$/);
  if (review) {
    const next = new URLSearchParams({
      kind: review[1],
      q: old.get("corp_name") ?? "",
      city: old.get("region") ?? "",
      order: old.get("order") === "cnt" ? "reviews" : "score",
      page: String(Math.max(1, Number(old.get("page")) || 1)),
    });
    const scores = (old.get("score") ?? "").split(",").filter(Boolean);
    if (scores.length || old.get("hashtags"))
      next.set("legacy_filter_notice", "1");
    if (review[1] === "training")
      for (const [from, to] of [
        ["cost", "cost_max"],
        ["duration", "duration_max"],
        ["number_of_participants", "participants_min"],
      ])
        if (old.get(from)) next.set(to, old.get(from)!);
    return "/institutions?" + next;
  }
  const write = path.match(
    /^\/review\/(?:(working|training)\/write|write\/(working|training))\/?$/,
  );
  if (write) return "/reviews/new?kind=" + (write[1] || write[2]);
  if (/^\/review\/(working|training)\/edit/.test(path))
    return "/mypage?tab=reviews";
  const community = path.match(/^\/community\/(free|question)(\/write)?\/?$/);
  if (community) {
    if (community[2]) return "/write?category=" + community[1];
    const next = new URLSearchParams({
      category: community[1],
      q: old.get("search") ?? old.get("q") ?? "",
      page: String(Math.max(1, Number(old.get("page")) || 1)),
    });
    if (
      (old.get("order") && old.get("order") !== "recent") ||
      (old.get("topic") && old.get("topic") !== "0")
    )
      next.set("legacy_filter_notice", "1");
    return "/community?" + next;
  }
  if (path === "/notice/list") return "/notice";
  if (path === "/notice/write") return "/write?category=notice";
  const account: Record<string, string> = {
    "/mypage/info": "profile",
    "/mypage/free": "posts",
    "/mypage/question": "posts",
    "/mypage/working": "reviews",
    "/mypage/training": "reviews",
  };
  if (account[path]) return "/mypage?tab=" + account[path];
  return null;
}
