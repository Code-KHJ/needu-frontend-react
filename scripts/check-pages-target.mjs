/** Git-connected staging build fence. No credentials, API calls or account settings. */
const env = process.env;
const inPages = Boolean(
  env.CF_PAGES || env.CF_PAGES_URL || env.CF_PAGES_BRANCH,
);
if (inPages) {
  let allowed = false;
  try {
    const url = new URL(env.CF_PAGES_URL || "");
    allowed =
      env.CF_PAGES === "1" &&
      env.CF_PAGES_BRANCH === "refactor/cloudflare-supabase" &&
      url.protocol === "https:" &&
      (url.hostname === "needu-staging.pages.dev" ||
        url.hostname.endsWith(".needu-staging.pages.dev")) &&
      url.pathname === "/" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      !url.port;
  } catch {
    /* Unknown target is not a deployment target. */
  }
  if (!allowed) {
    console.error(
      "PAGES_TARGET_BLOCKED: only the designated staging project and branch may build. No artifact generated.",
    );
    process.exit(1);
  }
  console.log(
    "Pages target verified: designated staging project and refactor branch.",
  );
}
