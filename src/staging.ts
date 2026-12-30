// Public UX flag; server-side staging allowlist and disabled Auth/providers enforce security.
const configuredMode = import.meta.env.VITE_STAGING_MODE as string | undefined;
// A first Pages Git build stays closed even if the Dashboard flag was omitted.
const pagesHost =
  !import.meta.env.DEV &&
  typeof location !== "undefined" &&
  location.hostname.endsWith(".pages.dev");
const mode = configuredMode || (pagesHost ? "closed" : "");
export const staging = Boolean(mode);
export const stagingClosed = Boolean(mode && mode !== "invited");

// The public preview reuses service routes, but never constructs a Supabase client.
export const previewEnabled =
  stagingClosed &&
  typeof location !== "undefined" &&
  /^\/preview(?:\/|$)/.test(location.pathname);
export const previewReadOnlyMessage =
  "화면 미리보기에서는 저장·로그인·발송을 제공하지 않습니다.";
export function assertPreviewReadOnly() {
  if (previewEnabled) throw new Error(previewReadOnlyMessage);
}
