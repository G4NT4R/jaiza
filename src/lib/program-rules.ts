import type { Program } from "@/db/schema";

/**
 * Pure loyalty-programme rules: welcome bonus, birthday bonus, happy hour ×2 and
 * Bronze / Silver / Gold tiers. Shared by server mutations, public pages and the
 * cashier terminal (client-side happy-hour preview), so no Node-only imports here.
 */

export type Tier = "bronze" | "silver" | "gold";

export const TIERS: readonly Tier[] = ["bronze", "silver", "gold"];

/** ISO weekdays: 1 = Monday … 7 = Sunday. */
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

export type RuleProgram = Pick<
  Program,
  | "mode"
  | "creditAmount"
  | "welcomeBonus"
  | "birthdayBonus"
  | "happyHourEnabled"
  | "happyHourDays"
  | "happyHourStartMinute"
  | "happyHourEndMinute"
  | "tierSilverAt"
  | "tierGoldAt"
  | "tierSilverBonus"
  | "tierGoldBonus"
>;

export type LocalClock = {
  /** ISO weekday, 1 = Monday … 7 = Sunday. */
  weekday: number;
  /** Minutes since local midnight. */
  minutes: number;
  year: number;
  month: number;
  day: number;
};

const WEEKDAY_INDEX: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
};

/** Weekday, time and calendar date of a timestamp in a given IANA timezone. */
export function localClock(ts: number, timeZone: string): LocalClock {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(ts));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  return {
    weekday: WEEKDAY_INDEX[get("weekday")] ?? 1,
    minutes: hour * 60 + minute,
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
  };
}

/** Parses "1,2,5" into clean, unique, sorted ISO weekday numbers. */
export function parseHappyHourDays(raw: string): number[] {
  const days = new Set<number>();
  for (const token of raw.split(",")) {
    const value = Number(token.trim());
    if (Number.isInteger(value) && value >= 1 && value <= 7) days.add(value);
  }
  return [...days].sort((a, b) => a - b);
}

/** Normalised storage form for happy-hour weekdays. */
export function happyHourDaysValue(days: number[]): string {
  return parseHappyHourDays(days.join(",")).join(",");
}

/** Parses "HH:MM" into minutes since midnight, or null when invalid. */
export function parseTimeToMinutes(raw: string): number | null {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatMinutes(minutes: number): string {
  const safe = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/** Happy-hour check against an already computed local clock. */
export function isHappyHourAt(program: RuleProgram, local: LocalClock): boolean {
  if (!program.happyHourEnabled) return false;
  if (!parseHappyHourDays(program.happyHourDays).includes(local.weekday)) return false;
  const start = program.happyHourStartMinute;
  const end = program.happyHourEndMinute;
  if (start === end) return true;
  if (start < end) return local.minutes >= start && local.minutes < end;
  // Window wraps midnight (e.g. 22:00 → 02:00).
  return local.minutes >= start || local.minutes < end;
}

export function isHappyHourActive(
  program: RuleProgram,
  now: number,
  timeZone: string,
): boolean {
  return isHappyHourAt(program, localClock(now, timeZone));
}

export function tierForVisits(
  program: Pick<RuleProgram, "tierSilverAt" | "tierGoldAt">,
  visitsCount: number,
): Tier {
  if (visitsCount >= program.tierGoldAt) return "gold";
  if (visitsCount >= program.tierSilverAt) return "silver";
  return "bronze";
}

export function tierBonusFor(
  program: Pick<RuleProgram, "tierSilverBonus" | "tierGoldBonus">,
  tier: Tier,
): number {
  if (tier === "gold") return Math.max(0, program.tierGoldBonus);
  if (tier === "silver") return Math.max(0, program.tierSilverBonus);
  return 0;
}

export function tierThreshold(
  program: Pick<RuleProgram, "tierSilverAt" | "tierGoldAt">,
  tier: Tier,
): number {
  if (tier === "gold") return program.tierGoldAt;
  if (tier === "silver") return program.tierSilverAt;
  return 0;
}

/** Next tier to reach and how many visits remain (null once Gold is reached). */
export function nextTierInfo(
  program: Pick<RuleProgram, "tierSilverAt" | "tierGoldAt">,
  visitsCount: number,
): { tier: Exclude<Tier, "bronze">; remaining: number } | null {
  if (visitsCount < program.tierSilverAt) {
    return { tier: "silver", remaining: program.tierSilverAt - visitsCount };
  }
  if (visitsCount < program.tierGoldAt) {
    return { tier: "gold", remaining: program.tierGoldAt - visitsCount };
  }
  return null;
}

export type CreditEvaluation = {
  local: LocalClock;
  happyHour: boolean;
  multiplier: number;
  tier: Tier;
  tierBonus: number;
  baseAmount: number;
  birthdayApplied: boolean;
  birthdayBonus: number;
  total: number;
};

export type CreditRuleInput = {
  program: RuleProgram;
  visitsCount: number;
  birthdayMonth: number | null;
  birthdayDay: number | null;
  birthdayBonusYear: number | null;
  now: number;
  timeZone: string;
};

/**
 * Full evaluation of one credited visit:
 * `total = creditAmount × 2 (happy hour) + tier bonus + birthday bonus`.
 * The birthday bonus is granted at most once per calendar year in the location timezone.
 */
export function evaluateCredit(input: CreditRuleInput): CreditEvaluation {
  const { program } = input;
  const local = localClock(input.now, input.timeZone);
  const happyHour = isHappyHourAt(program, local);
  const tier = tierForVisits(program, input.visitsCount);
  const tierBonus = tierBonusFor(program, tier);
  const baseAmount = program.creditAmount;
  const birthdayApplied =
    program.birthdayBonus > 0 &&
    input.birthdayMonth !== null &&
    input.birthdayDay !== null &&
    input.birthdayMonth === local.month &&
    input.birthdayDay === local.day &&
    input.birthdayBonusYear !== local.year;
  const birthdayBonus = birthdayApplied ? program.birthdayBonus : 0;
  const multiplier = happyHour ? 2 : 1;
  return {
    local,
    happyHour,
    multiplier,
    tier,
    tierBonus,
    baseAmount,
    birthdayApplied,
    birthdayBonus,
    total: baseAmount * multiplier + tierBonus + birthdayBonus,
  };
}

/** Amount the terminal button should preview right now for a client's current tier. */
export function previewVisitAmount(input: {
  program: RuleProgram;
  tier: Tier;
  now: number;
  timeZone: string;
}): number {
  const bonus = tierBonusFor(input.program, input.tier);
  const base = input.program.creditAmount * (isHappyHourActive(input.program, input.now, input.timeZone) ? 2 : 1);
  return base + bonus;
}

function unitWord(mode: Program["mode"], amount: number): string {
  if (mode === "points") return "points";
  return amount > 1 ? "tampons" : "tampon";
}

/** French transaction label kept in the ledger history (base visits stay unchanged). */
export function creditNote(program: RuleProgram, evaluation: CreditEvaluation): string {
  const unit = unitWord(program.mode, evaluation.total);
  const extras: string[] = [];
  if (evaluation.happyHour) extras.push("heure heureuse ×2");
  if (evaluation.tierBonus > 0) {
    extras.push(`palier ${evaluation.tier === "gold" ? "Or" : "Argent"}`);
  }
  if (evaluation.birthdayApplied) extras.push("anniversaire");
  const suffix = extras.length > 0 ? ` (${extras.join(", ")})` : "";
  return `Visite · +${evaluation.total} ${unit}${suffix}`;
}

export function welcomeBonusNote(program: Pick<RuleProgram, "mode">, amount: number): string {
  return `Bonus de bienvenue · +${amount} ${unitWord(program.mode, amount)}`;
}

/** French ledger label for the bonus credited to the referrer. */
export function referralReferrerNote(
  program: Pick<RuleProgram, "mode">,
  amount: number,
  refereeCode: string,
): string {
  return `Parrainage · +${amount} ${unitWord(program.mode, amount)} (filleul ${refereeCode})`;
}

/** French ledger label for the bonus credited to the new filleul. */
export function referralRefereeNote(
  program: Pick<RuleProgram, "mode">,
  amount: number,
  referrerCode: string,
): string {
  return `Parrainage · +${amount} ${unitWord(program.mode, amount)} (parrain ${referrerCode})`;
}

/** Validates a day/month pair, allowing 29 February. */
export function isValidBirthday(month: number, day: number): boolean {
  if (!Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(2000, month - 1, day));
  return probe.getUTCMonth() === month - 1 && probe.getUTCDate() === day;
}
