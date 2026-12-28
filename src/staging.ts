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
