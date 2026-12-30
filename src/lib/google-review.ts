/**
 * Google review listing link helpers (shared client / server / route handler).
 *
 * No Google API or key is used: the merchant simply pastes the public URL of
 * their Google listing, and clients are sent there in a new tab.
 */

export const GOOGLE_REVIEW_URL_MAX = 500;

// google.com, google.fr, google.co.ma, google.com.br… with optional www/maps/search.
const GOOGLE_HOST_RE = /^(?:(?:www|maps|search)\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?$/;
const GOOGLE_SHORT_HOSTS = new Set(["g.page", "maps.app.goo.gl"]);

/**
 * Returns a safe, normalized https URL for a Google listing, or null when the
 * input is empty, too long, not https, or not hosted by Google.
 */
export function normalizeGoogleReviewUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > GOOGLE_REVIEW_URL_MAX) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.username || url.password) return null;

  const host = url.hostname.toLowerCase();
  const allowed =
    GOOGLE_HOST_RE.test(host) ||
    GOOGLE_SHORT_HOSTS.has(host) ||
    (host === "goo.gl" && url.pathname.startsWith("/maps"));
  if (!allowed) return null;

  return url.toString();
}
