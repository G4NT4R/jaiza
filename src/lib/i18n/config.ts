/** Supported locales. French is the default and the fallback for missing keys. */
export const LOCALES = ["fr", "ar", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";

export const LOCALE_COOKIE = "jaiza-locale";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export type TextDirection = "ltr" | "rtl";

export type LocaleMeta = {
  /** Native name, shown in the language switcher whatever the current locale. */
  label: string;
  /** Two-letter badge for compact contexts. */
  short: string;
  htmlLang: string;
  dir: TextDirection;
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  fr: { label: "Français", short: "FR", htmlLang: "fr", dir: "ltr" },
  ar: { label: "العربية", short: "AR", htmlLang: "ar", dir: "rtl" },
  en: { label: "English", short: "EN", htmlLang: "en", dir: "ltr" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
