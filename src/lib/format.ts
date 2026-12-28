import { DEFAULT_TIMEZONE } from "./constants";
import type { Locale } from "./i18n/config";

export type ProgramMode = "stamps" | "points";

const INTL_LOCALE: Record<Locale, string> = {
  fr: "fr-FR",
  ar: "ar-MA",
  en: "en-GB",
};

/** BCP-47 locale tag for Intl formatters. */
export function intlLocale(locale: Locale = "fr"): string {
  return INTL_LOCALE[locale];
}

/** Singular/plural unit for the current program and language ("tampon(s)", "point(s)"…). */
export function unitLabel(mode: ProgramMode | string, count?: number, locale: Locale = "fr"): string {
  if (locale === "en") {
    const singular = mode === "points" ? "point" : "stamp";
    if (count === undefined) return mode === "points" ? "points" : "stamps";
    return count > 1 ? `${singular}s` : singular;
  }
  if (locale === "ar") {
    if (mode === "points") {
      if (count === undefined) return "نقاط";
      if (count === 1) return "نقطة";
      if (count === 2) return "نقطتان";
      if (count >= 3 && count <= 10) return "نقاط";
      return "نقطة";
    }
    if (count === undefined) return "طوابع";
    if (count === 1) return "طابع";
    if (count === 2) return "طابعان";
    if (count >= 3 && count <= 10) return "طوابع";
    return "طابعاً";
  }
  const singular = mode === "points" ? "point" : "tampon";
  if (count === undefined) return mode === "points" ? "points" : "tampons";
  return count > 1 ? `${singular}s` : singular;
}

export function formatNumber(value: number, locale: Locale = "fr"): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value);
}

/** Short weekday name for an ISO weekday (1 = Monday … 7 = Sunday). */
export function weekdayShort(isoDay: number, locale: Locale = "fr"): string {
  // 2024-01-01 was a Monday.
  const date = new Date(Date.UTC(2024, 0, isoDay));
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: "short",
    timeZone: "UTC",
  })
    .format(date)
    .replace(".", "");
}

/** "lun, mar, mer" / "Mon, Tue, Wed" for a list of ISO weekdays. */
export function formatWeekdays(days: number[], locale: Locale = "fr"): string {
  const separator = locale === "ar" ? "، " : ", ";
  return days.map((day) => weekdayShort(day, locale)).join(separator);
}

/** Full month name for a month number (1 = January). */
export function monthName(month: number, locale: Locale = "fr"): string {
  const date = new Date(Date.UTC(2000, month - 1, 1));
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: "long",
    timeZone: "UTC",
  }).format(date);
}

/** Centimes -> "249 MAD" or "12,50 MAD". */
export function formatMAD(cents: number, locale: Locale = "fr"): string {
  const amount = cents / 100;
  const hasFraction = Math.round(amount * 100) % 100 !== 0;
  return `${new Intl.NumberFormat(INTL_LOCALE[locale], {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount)} MAD`;
}

export function formatDateShort(ts: number, timeZone = DEFAULT_TIMEZONE, locale: Locale = "fr"): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(new Date(ts));
}

export function formatDateLong(ts: number, timeZone = DEFAULT_TIMEZONE, locale: Locale = "fr"): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(new Date(ts));
}

export function formatDateTime(ts: number, timeZone = DEFAULT_TIMEZONE, locale: Locale = "fr"): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(ts));
}

export function formatTime(ts: number, timeZone = DEFAULT_TIMEZONE, locale: Locale = "fr"): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(ts));
}

export function formatRelative(
  ts: number,
  now: number = Date.now(),
  timeZone = DEFAULT_TIMEZONE,
  locale: Locale = "fr",
): string {
  const diff = now - ts;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (locale === "en") {
    if (diff < minute) return "just now";
    if (diff < hour) return `${Math.floor(diff / minute)} min ago`;
    if (diff < day) return `${Math.floor(diff / hour)} h ago`;
    if (diff < 2 * day) return "yesterday";
    if (diff < 7 * day) return `${Math.floor(diff / day)} d ago`;
    return formatDateShort(ts, timeZone, locale);
  }
  if (locale === "ar") {
    if (diff < minute) return "الآن";
    if (diff < hour) {
      const m = Math.floor(diff / minute);
      return m === 1 ? "قبل دقيقة" : m === 2 ? "قبل دقيقتين" : `قبل ${m} دقائق`;
    }
    if (diff < day) {
      const h = Math.floor(diff / hour);
      return h === 1 ? "قبل ساعة" : h === 2 ? "قبل ساعتين" : `قبل ${h} ساعات`;
    }
    if (diff < 2 * day) return "أمس";
    if (diff < 7 * day) {
      const d = Math.floor(diff / day);
      return d === 1 ? "قبل يوم" : d === 2 ? "قبل يومين" : `قبل ${d} أيام`;
    }
    return formatDateShort(ts, timeZone, locale);
  }
  if (diff < minute) return "à l'instant";
  if (diff < hour) return `il y a ${Math.floor(diff / minute)} min`;
  if (diff < day) return `il y a ${Math.floor(diff / hour)} h`;
  if (diff < 2 * day) return "hier";
  if (diff < 7 * day) return `il y a ${Math.floor(diff / day)} j`;
  return formatDateShort(ts, timeZone, locale);
}

/** Calendar day in a given IANA timezone, as YYYY-MM-DD. */
export function dayKey(ts: number, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).format(new Date(ts));
}

/** Short weekday + day label for charts: "lun. 15". */
export function dayLabel(ts: number, timeZone = DEFAULT_TIMEZONE, locale: Locale = "fr"): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: "short",
    day: "numeric",
    timeZone,
  })
    .format(new Date(ts))
    .replace(".", "");
}

/** Calendar month in a given IANA timezone, as YYYY-MM. */
export function monthKey(ts: number, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone,
  })
    .format(new Date(ts))
    .slice(0, 7);
}

/** "déc. 2026" / "Dec 2026" from a YYYY-MM key. */
export function monthKeyLabel(key: string, locale: Locale = "fr"): string {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(year, month - 1, 1)))
    .replace(".", "");
}

/** "décembre 2026" / "December 2026" from a YYYY-MM key. */
export function monthLongLabel(key: string, locale: Locale = "fr"): string {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

/** Greeting that fits the hour in the location timezone. */
export function greeting(timeZone = DEFAULT_TIMEZONE, now: number = Date.now(), locale: Locale = "fr"): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone }).format(new Date(now)),
  );
  if (locale === "en") {
    if (hour < 6) return "Good night";
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }
  if (locale === "ar") {
    if (hour < 6) return "طابت ليلتك";
    if (hour < 12) return "صباح الخير";
    if (hour < 18) return "نهارك سعيد";
    return "مساء الخير";
  }
  if (hour < 6) return "Bonne nuit";
  if (hour < 12) return "Bonjour";
  if (hour < 18) return "Bon après-midi";
  return "Bonsoir";
}

export function initials(name: string): string {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "J";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function progressPercent(balance: number, target: number): number {
  if (target <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((balance / target) * 100)));
}
