export const THEME_STORAGE_KEY = "jaiza-theme";
export const THEME_EVENT = "jaiza-themechange";

export const THEME_MODES = ["light", "dark", "system"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const THEME_COLORS = {
  light: "#fbf7f0",
  dark: "#12110e",
} as const;

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * Inline, render-blocking script injected in <head>. It applies the stored
 * preference before the first paint so a dark-mode visitor never sees a light
 * flash, and creates/updates the browser UI colour meta (theme-color).
 * The meta is created at runtime so React hydration has no metadata to reconcile.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var s=localStorage.getItem(k);var m=s==="light"||s==="dark"||s==="system"?s:"system";var q=window.matchMedia("(prefers-color-scheme: dark)");function a(){var d=m==="dark"||(m==="system"&&q.matches);var r=document.documentElement;r.classList.toggle("dark",d);r.dataset.themeMode=m;r.style.colorScheme=d?"dark":"light";var h=document.head||r;var t=h.querySelector('meta[name="theme-color"]');if(!t){t=document.createElement("meta");t.setAttribute("name","theme-color");h.appendChild(t);}t.setAttribute("content",d?"${THEME_COLORS.dark}":"${THEME_COLORS.light}");}a();}catch(e){}})();`;
