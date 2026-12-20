import { DEFAULT_TIMEZONE } from "./constants";

export type ProgramMode = "stamps" | "points";

export function unitLabel(mode: ProgramMode | string, count?: number): string {
  const singular = mode === "points" ? "point" : "tampon";
  if (count === undefined) return mode === "points" ? "points" : "tampons";
  return count > 1 ? `${singular}s` : singular;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(value);
}

/** Centimes -> "249 MAD" or "12,50 MAD". */
export function formatMAD(cents: number): string {
  const amount = cents / 100;
  const hasFraction = Math.round(amount * 100) % 100 !== 0;
  return `${new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount)} MAD`;
}

export function formatDateShort(ts: number, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(new Date(ts));
}

export function formatDateLong(ts: number, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(new Date(ts));
}

export function formatDateTime(ts: number, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(ts));
}

export function formatTime(ts: number, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(ts));
}

export function formatRelative(ts: number, now: number = Date.now(), timeZone = DEFAULT_TIMEZONE): string {
  const diff = now - ts;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return "à l'instant";
  if (diff < hour) return `il y a ${Math.floor(diff / minute)} min`;
  if (diff < day) return `il y a ${Math.floor(diff / hour)} h`;
  if (diff < 2 * day) return "hier";
  if (diff < 7 * day) return `il y a ${Math.floor(diff / day)} j`;
  return formatDateShort(ts, timeZone);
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
export function dayLabel(ts: number, timeZone = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    timeZone,
  })
    .format(new Date(ts))
    .replace(".", "");
}

/** Greeting that fits the hour in the location timezone. */
export function greeting(timeZone = DEFAULT_TIMEZONE, now: number = Date.now()): string {
  const hour = Number(
    new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hour12: false, timeZone }).format(new Date(now)),
  );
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
