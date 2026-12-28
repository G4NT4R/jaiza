import { localClock } from "./program-rules";

/**
 * Pure automation rules shared by the merchant rule builder (client-side live
 * audience counter), server actions and the card inbox. No Node-only imports.
 */

export type AutomationTrigger =
  | "inactive"
  | "near_reward"
  | "reward_ready"
  | "reward_expiring"
  | "birthday"
  | "top_clients";

export type AutomationChannel = "web" | "email" | "whatsapp";

export const AUTOMATION_TRIGGERS: readonly AutomationTrigger[] = [
  "inactive",
  "near_reward",
  "reward_ready",
  "reward_expiring",
  "birthday",
  "top_clients",
];

export const AUTOMATION_CHANNELS: readonly AutomationChannel[] = ["web", "email", "whatsapp"];

/** Inactivity thresholds offered for the "inactive" trigger. */
export const INACTIVE_DELAY_OPTIONS = [21, 30, 45] as const;
/** Delay choices for triggers that accept a minimum number of days since the last visit. */
export const DELAY_MAX_DAYS = 30;
export const TOP_CLIENTS_COUNT = 5;
/** A ready reward is considered "waiting" (expiring soon) after two weeks. */
export const REWARD_WAITING_DAYS = 14;

export const RULE_NAME_MIN = 2;
export const RULE_NAME_MAX = 60;
export const MESSAGE_MIN = 5;
export const MESSAGE_MAX = 320;
export const MAX_AUTOMATION_RULES = 20;
export const MONTHLY_CAPS = [1, 2] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

export const MESSAGE_VARIABLES = [
  { key: "firstName", token: "{{prénom}}" },
  { key: "remaining", token: "{{tampons_restants}}" },
  { key: "reward", token: "{{récompense}}" },
  { key: "balance", token: "{{solde}}" },
  { key: "merchant", token: "{{commerce}}" },
] as const;

export type MessageVariableKey = (typeof MESSAGE_VARIABLES)[number]["key"];

export type NotificationPrefs = {
  web: boolean;
  email: boolean;
  whatsapp: boolean;
  unsubscribedAt: number | null;
};

export type SegmentClient = {
  id: string;
  code: string;
  firstName: string | null;
  balance: number;
  visitsCount: number;
  lastVisitAt: number | null;
  birthdayMonth: number | null;
  birthdayDay: number | null;
  createdAt: number;
  hasEmail: boolean;
  prefs: NotificationPrefs | null;
};

export type RewardRef = { title: string; cost: number };

export type MessageVars = {
  firstName: string | null;
  remaining: number;
  reward: string;
  balance: number;
  merchant: string;
};

export function isAutomationTrigger(value: string): value is AutomationTrigger {
  return (AUTOMATION_TRIGGERS as readonly string[]).includes(value);
}

export function isAutomationChannel(value: string): value is AutomationChannel {
  return (AUTOMATION_CHANNELS as readonly string[]).includes(value);
}

export function isMonthlyCap(value: number): value is (typeof MONTHLY_CAPS)[number] {
  return value === 1 || value === 2;
}

/** Delay choices valid for a trigger. */
export function delayOptionsFor(trigger: AutomationTrigger): number[] {
  if (trigger === "inactive") return [...INACTIVE_DELAY_OPTIONS];
  if (trigger === "near_reward" || trigger === "reward_ready" || trigger === "reward_expiring") {
    return Array.from({ length: DELAY_MAX_DAYS + 1 }, (_, i) => i);
  }
  return [0];
}

export function defaultDelayFor(trigger: AutomationTrigger): number {
  return trigger === "inactive" ? INACTIVE_DELAY_OPTIONS[0] : 0;
}

/** Key into the precomputed audience-count matrix. */
export function audienceKey(
  trigger: AutomationTrigger,
  delayDays: number,
  channel: AutomationChannel,
): string {
  return `${trigger}:${delayDays}:${channel}`;
}

function sortedRewards(rewards: RewardRef[]): RewardRef[] {
  return [...rewards].sort((a, b) => a.cost - b.cost || a.title.localeCompare(b.title));
}

/** Next reward shown to a client: cheapest claimable one, else cheapest overall. */
export function nextRewardFor(
  balance: number,
  rewards: RewardRef[],
): { title: string; remaining: number } {
  const sorted = sortedRewards(rewards);
  if (sorted.length === 0) return { title: "", remaining: 0 };
  const affordable = sorted.find((r) => r.cost <= balance);
  if (affordable) {
    // When a reward is ready, {{récompense}} is the one they can claim right now.
    return { title: affordable.title, remaining: 0 };
  }
  const featured = sorted[0];
  return { title: featured.title, remaining: featured.cost - balance };
}

function localDayNumber(ts: number, timeZone: string): number {
  const local = localClock(ts, timeZone);
  return Math.floor(Date.UTC(local.year, local.month - 1, local.day) / DAY_MS);
}

/** Whole calendar days between two timestamps in the location timezone. */
export function daysBetween(from: number, to: number, timeZone: string): number {
  return localDayNumber(to, timeZone) - localDayNumber(from, timeZone);
}

function daysInactive(client: SegmentClient, now: number, timeZone: string): number {
  return daysBetween(client.lastVisitAt ?? client.createdAt, now, timeZone);
}

/** Top clients by lifetime visits, then balance, then code (stable). */
export function topClientIds(clients: SegmentClient[], limit = TOP_CLIENTS_COUNT): Set<string> {
  return new Set(
    [...clients]
      .sort(
        (a, b) =>
          b.visitsCount - a.visitsCount ||
          b.balance - a.balance ||
          a.code.localeCompare(b.code),
      )
      .slice(0, limit)
      .map((c) => c.id),
  );
}

type AudienceContext = {
  now: number;
  timeZone: string;
  month: number;
  day: number;
  topIds: Set<string>;
  costs: number[];
};

function buildContext(
  clients: SegmentClient[],
  rewards: RewardRef[],
  now: number,
  timeZone: string,
): AudienceContext {
  const local = localClock(now, timeZone);
  return {
    now,
    timeZone,
    month: local.month,
    day: local.day,
    topIds: topClientIds(clients),
    costs: sortedRewards(rewards).map((r) => r.cost),
  };
}

export function isEligibleForTrigger(
  client: SegmentClient,
  trigger: AutomationTrigger,
  delayDays: number,
  ctx: AudienceContext,
): boolean {
  const inactive = daysInactive(client, ctx.now, ctx.timeZone);
  switch (trigger) {
    case "inactive":
      return inactive >= delayDays;
    case "near_reward":
      return ctx.costs.some((cost) => cost - 1 === client.balance) && inactive >= delayDays;
    case "reward_ready":
      return ctx.costs.some((cost) => cost <= client.balance) && inactive >= delayDays;
    case "reward_expiring":
      return (
        ctx.costs.some((cost) => cost <= client.balance) &&
        inactive >= Math.max(REWARD_WAITING_DAYS, delayDays)
      );
    case "birthday":
      return client.birthdayMonth === ctx.month && client.birthdayDay === ctx.day;
    case "top_clients":
      return ctx.topIds.has(client.id);
  }
}

/** Clients matching a trigger and delay, regardless of channel preferences. */
export function buildAudience(
  clients: SegmentClient[],
  trigger: AutomationTrigger,
  delayDays: number,
  rewards: RewardRef[],
  now: number,
  timeZone: string,
): SegmentClient[] {
  const ctx = buildContext(clients, rewards, now, timeZone);
  return clients.filter((client) => isEligibleForTrigger(client, trigger, delayDays, ctx));
}

/** Whether a client can be reached on a channel (global opt-out wins, email needs an address). */
export function channelAllowed(
  prefs: NotificationPrefs | null,
  channel: AutomationChannel,
  hasEmail: boolean,
): boolean {
  if (prefs && prefs.unsubscribedAt !== null) return false;
  if (channel === "email" && !hasEmail) return false;
  if (!prefs) return true;
  return prefs[channel];
}

/**
 * Audience counts for every trigger/delay/channel combination the builder can
 * display, so the live counter stays instant without shipping the client list.
 */
export function buildAudienceCounts(
  clients: SegmentClient[],
  rewards: RewardRef[],
  now: number,
  timeZone: string,
): Record<string, number> {
  const ctx = buildContext(clients, rewards, now, timeZone);
  const counts: Record<string, number> = {};
  for (const trigger of AUTOMATION_TRIGGERS) {
    for (const delay of delayOptionsFor(trigger)) {
      const audience = clients.filter((client) =>
        isEligibleForTrigger(client, trigger, delay, ctx),
      );
      for (const channel of AUTOMATION_CHANNELS) {
        counts[audienceKey(trigger, delay, channel)] = audience.filter((client) =>
          channelAllowed(client.prefs, channel, client.hasEmail),
        ).length;
      }
    }
  }
  return counts;
}

/** Replaces {{variables}} (accented or not) with the client's values. */
export function renderMessageTemplate(
  template: string,
  vars: MessageVars,
  fallbackName = "cher client",
): string {
  const name = vars.firstName && vars.firstName.trim().length > 0 ? vars.firstName.trim() : fallbackName;
  return template
    .replace(/\{\{\s*pr[ée]nom\s*\}\}/gi, name)
    .replace(/\{\{\s*tampons_restants\s*\}\}/gi, String(vars.remaining))
    .replace(/\{\{\s*r[ée]compense\s*\}\}/gi, vars.reward)
    .replace(/\{\{\s*solde\s*\}\}/gi, String(vars.balance))
    .replace(/\{\{\s*commerce\s*\}\}/gi, vars.merchant);
}

/** Quiet hours check against minutes since local midnight. Equal bounds = disabled. */
export function isQuietTime(startMinute: number, endMinute: number, minutes: number): boolean {
  if (startMinute === endMinute) return false;
  if (startMinute < endMinute) return minutes >= startMinute && minutes < endMinute;
  return minutes >= startMinute || minutes < endMinute;
}

/** Builds the variables for one client from the location's active rewards. */
export function messageVarsFor(
  client: Pick<SegmentClient, "firstName" | "balance">,
  rewards: RewardRef[],
  merchantName: string,
): MessageVars {
  const next = nextRewardFor(client.balance, rewards);
  return {
    firstName: client.firstName,
    remaining: next.remaining,
    reward: next.title,
    balance: client.balance,
    merchant: merchantName,
  };
}
