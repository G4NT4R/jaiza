import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  automationRules,
  automationRuns,
  clientNotificationPrefs,
  clients,
  rewards,
} from "@/db/schema";
import type { AuthContext } from "./auth";
import { hashToken } from "./crypto";
import {
  buildAudienceCounts,
  messageVarsFor,
  type AutomationChannel,
  type AutomationTrigger,
  type MessageVars,
  type NotificationPrefs,
  type RewardRef,
  type SegmentClient,
} from "./automation-rules";

export type AutomationRuleView = {
  id: string;
  name: string;
  trigger: AutomationTrigger;
  delayDays: number;
  channel: AutomationChannel;
  message: string;
  monthlyCap: number;
  quietStartMinute: number;
  quietEndMinute: number;
  active: boolean;
  lastRunAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type AutomationRunView = {
  id: string;
  ruleId: string;
  ruleName: string;
  clientId: string;
  clientCode: string;
  clientFirstName: string | null;
  channel: AutomationChannel;
  message: string;
  sentAt: number;
  openedAt: number | null;
  redeemedAt: number | null;
};

export type AutomationStats = {
  sent: number;
  opened: number;
  redeemed: number;
};

export type AutomationsData = {
  rules: AutomationRuleView[];
  runs: AutomationRunView[];
  stats: AutomationStats;
  counts: Record<string, number>;
  sampleVars: MessageVars;
};

/** Every client with preferences + active reward costs: shared by builder counts and dispatch. */
export async function loadAudience(locationId: string): Promise<{
  segments: SegmentClient[];
  rewards: RewardRef[];
}> {
  const [clientRows, prefsRows, rewardRows] = await Promise.all([
    db
      .select({
        id: clients.id,
        code: clients.code,
        firstName: clients.firstName,
        balance: clients.balance,
        visitsCount: clients.visitsCount,
        lastVisitAt: clients.lastVisitAt,
        birthdayMonth: clients.birthdayMonth,
        birthdayDay: clients.birthdayDay,
        createdAt: clients.createdAt,
        emailHash: clients.emailHash,
      })
      .from(clients)
      .where(eq(clients.locationId, locationId)),
    db
      .select({
        clientId: clientNotificationPrefs.clientId,
        web: clientNotificationPrefs.web,
        email: clientNotificationPrefs.email,
        whatsapp: clientNotificationPrefs.whatsapp,
        unsubscribedAt: clientNotificationPrefs.unsubscribedAt,
      })
      .from(clientNotificationPrefs)
      .innerJoin(clients, eq(clients.id, clientNotificationPrefs.clientId))
      .where(eq(clients.locationId, locationId)),
    db
      .select({ title: rewards.title, cost: rewards.cost })
      .from(rewards)
      .where(and(eq(rewards.locationId, locationId), eq(rewards.active, true))),
  ]);

  const prefsByClient = new Map<string, NotificationPrefs>(
    prefsRows.map((p) => [
      p.clientId,
      { web: p.web, email: p.email, whatsapp: p.whatsapp, unsubscribedAt: p.unsubscribedAt },
    ]),
  );

  const segments: SegmentClient[] = clientRows.map((c) => ({
    id: c.id,
    code: c.code,
    firstName: c.firstName,
    balance: c.balance,
    visitsCount: c.visitsCount,
    lastVisitAt: c.lastVisitAt,
    birthdayMonth: c.birthdayMonth,
    birthdayDay: c.birthdayDay,
    createdAt: c.createdAt,
    hasEmail: c.emailHash !== null,
    prefs: prefsByClient.get(c.id) ?? null,
  }));

  const rewardRefs = rewardRows
    .map((r) => ({ title: r.title, cost: r.cost }))
    .sort((a, b) => a.cost - b.cost || a.title.localeCompare(b.title));

  return { segments, rewards: rewardRefs };
}

export async function getAutomationsData(ctx: AuthContext): Promise<AutomationsData> {
  const locationId = ctx.location.id;
  const [ruleRows, audience, runRows, allRuns] = await Promise.all([
    db
      .select()
      .from(automationRules)
      .where(eq(automationRules.locationId, locationId))
      .orderBy(desc(automationRules.createdAt)),
    loadAudience(locationId),
    db
      .select({
        id: automationRuns.id,
        ruleId: automationRuns.ruleId,
        ruleName: automationRules.name,
        clientId: automationRuns.clientId,
        clientCode: clients.code,
        clientFirstName: clients.firstName,
        channel: automationRuns.channel,
        message: automationRuns.message,
        sentAt: automationRuns.sentAt,
        openedAt: automationRuns.openedAt,
        redeemedAt: automationRuns.redeemedAt,
      })
      .from(automationRuns)
      .innerJoin(automationRules, eq(automationRules.id, automationRuns.ruleId))
      .innerJoin(clients, eq(clients.id, automationRuns.clientId))
      .where(eq(automationRuns.locationId, locationId))
      .orderBy(desc(automationRuns.sentAt))
      .limit(80),
    db
      .select({
        openedAt: automationRuns.openedAt,
        redeemedAt: automationRuns.redeemedAt,
      })
      .from(automationRuns)
      .where(eq(automationRuns.locationId, locationId)),
  ]);

  const now = Date.now();
  const counts = buildAudienceCounts(
    audience.segments,
    audience.rewards,
    now,
    ctx.location.timezone,
  );

  const sampleClient =
    [...audience.segments].sort(
      (a, b) =>
        b.visitsCount - a.visitsCount ||
        b.balance - a.balance ||
        a.code.localeCompare(b.code),
    )[0] ?? null;
  const sampleVars: MessageVars = messageVarsFor(
    sampleClient ?? { firstName: null, balance: 0 },
    audience.rewards,
    ctx.merchant.name,
  );

  return {
    rules: ruleRows.map((r) => ({
      id: r.id,
      name: r.name,
      trigger: r.trigger,
      delayDays: r.delayDays,
      channel: r.channel,
      message: r.message,
      monthlyCap: r.monthlyCap,
      quietStartMinute: r.quietStartMinute,
      quietEndMinute: r.quietEndMinute,
      active: r.active,
      lastRunAt: r.lastRunAt,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
    runs: runRows,
    stats: {
      sent: allRuns.length,
      opened: allRuns.filter((r) => r.openedAt !== null).length,
      redeemed: allRuns.filter((r) => r.redeemedAt !== null).length,
    },
    counts,
    sampleVars,
  };
}

/* ------------------------------------------------------------------ */
/* Public web card: inbox and notification preferences                 */
/* ------------------------------------------------------------------ */

export type CardInboxItem = {
  id: string;
  message: string;
  sentAt: number;
  openedAt: number | null;
};

export type CardNotificationState = {
  inbox: CardInboxItem[];
  prefs: NotificationPrefs;
};

export const DEFAULT_CLIENT_PREFS: NotificationPrefs = {
  web: true,
  email: true,
  whatsapp: true,
  unsubscribedAt: null,
};

/** Resolves the client id behind a public card token, or null when the token is unknown. */
export async function findClientIdByToken(token: string): Promise<string | null> {
  if (!token || token.length < 16) return null;
  const rows = await db
    .select({ id: clients.id })
    .from(clients)
    .where(eq(clients.cardTokenHash, hashToken(token)))
    .limit(1);
  return rows[0]?.id ?? null;
}

export async function getClientCardNotifications(token: string): Promise<CardNotificationState> {
  const clientId = await findClientIdByToken(token);
  if (!clientId) return { inbox: [], prefs: { ...DEFAULT_CLIENT_PREFS } };

  const [prefsRows, inboxRows] = await Promise.all([
    db
      .select()
      .from(clientNotificationPrefs)
      .where(eq(clientNotificationPrefs.clientId, clientId))
      .limit(1),
    db
      .select({
        id: automationRuns.id,
        message: automationRuns.message,
        sentAt: automationRuns.sentAt,
        openedAt: automationRuns.openedAt,
      })
      .from(automationRuns)
      .where(and(eq(automationRuns.clientId, clientId), eq(automationRuns.channel, "web")))
      .orderBy(desc(automationRuns.sentAt))
      .limit(20),
  ]);

  const row = prefsRows[0];
  const prefs: NotificationPrefs = row
    ? {
        web: row.web,
        email: row.email,
        whatsapp: row.whatsapp,
        unsubscribedAt: row.unsubscribedAt,
      }
    : { ...DEFAULT_CLIENT_PREFS };

  return { inbox: inboxRows, prefs };
}
