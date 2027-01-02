"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { automationRules, automationRuns } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import {
  buildAudience,
  channelAllowed,
  delayOptionsFor,
  isAutomationChannel,
  isAutomationTrigger,
  isMonthlyCap,
  isQuietTime,
  MESSAGE_MAX,
  MESSAGE_MIN,
  MAX_AUTOMATION_RULES,
  messageVarsFor,
  renderMessageTemplate,
  RULE_NAME_MAX,
  RULE_NAME_MIN,
  type AutomationChannel,
  type AutomationTrigger,
} from "@/lib/automation-rules";
import { loadAudience } from "@/lib/automations";
import { auditMember } from "@/lib/audit";
import { requireManager } from "@/lib/auth";
import { monthKey } from "@/lib/format";
import { localClock, parseTimeToMinutes } from "@/lib/program-rules";

const PRO_ONLY_ERROR = "Les automatisations sont réservées à Jaiza Pro.";

function intField(formData: FormData, name: string): number | null {
  const raw = String(formData.get(name) ?? "").trim();
  if (raw.length === 0) return null;
  const value = Number(raw);
  return Number.isInteger(value) ? value : null;
}

export async function saveAutomationRuleAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const ctx = await requireManager();
  if (!ctx.isPro) return { error: PRO_ONLY_ERROR };

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const triggerRaw = String(formData.get("trigger") ?? "");
  const channelRaw = String(formData.get("channel") ?? "");
  const message = String(formData.get("message") ?? "").trim();
  const delayDays = intField(formData, "delayDays") ?? 0;
  const monthlyCap = intField(formData, "monthlyCap") ?? 2;
  const quietStartMinute = parseTimeToMinutes(String(formData.get("quietStart") ?? ""));
  const quietEndMinute = parseTimeToMinutes(String(formData.get("quietEnd") ?? ""));
  const active = formData.get("active") === "on";

  const fieldErrors: Record<string, string> = {};
  if (name.length < RULE_NAME_MIN || name.length > RULE_NAME_MAX) {
    fieldErrors.name = `Le nom de la règle doit faire ${RULE_NAME_MIN} à ${RULE_NAME_MAX} caractères.`;
  }
  if (!isAutomationTrigger(triggerRaw)) {
    fieldErrors.trigger = "Choisissez un déclencheur valide.";
  }
  if (!isAutomationChannel(channelRaw)) {
    fieldErrors.channel = "Choisissez un canal valide.";
  }
  if (isAutomationTrigger(triggerRaw) && !delayOptionsFor(triggerRaw).includes(delayDays)) {
    fieldErrors.delayDays = "Choisissez un délai valide.";
  }
  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
    fieldErrors.message = `Le message doit faire ${MESSAGE_MIN} à ${MESSAGE_MAX} caractères.`;
  }
  if (!isMonthlyCap(monthlyCap)) {
    fieldErrors.monthlyCap = "Le plafond doit être de 1 ou 2 messages par mois.";
  }
  if (quietStartMinute === null || quietEndMinute === null) {
    fieldErrors.quiet = "Renseignez des heures calmes valides (HH:MM).";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Vérifiez les champs signalés.", fieldErrors };
  }

  const trigger = triggerRaw as AutomationTrigger;
  const channel = channelRaw as AutomationChannel;
  const now = Date.now();
  const values = {
    name,
    trigger,
    delayDays,
    channel,
    message,
    monthlyCap,
    quietStartMinute: quietStartMinute!,
    quietEndMinute: quietEndMinute!,
    active,
    updatedAt: now,
  };

  if (id) {
    const rows = await db
      .select({ id: automationRules.id })
      .from(automationRules)
      .where(and(eq(automationRules.id, id), eq(automationRules.locationId, ctx.location.id)))
      .limit(1);
    if (!rows[0]) return { error: "Cette règle n'existe pas." };
    await db
      .update(automationRules)
      .set(values)
      .where(eq(automationRules.id, id));
    await auditMember(ctx, {
      action: "automation.updated",
      entityType: "automation_rule",
      entityId: id,
      summary: `Règle d'automatisation modifiée : ${values.name}`,
    });
    revalidatePath("/automations");
    return { ok: true, message: "Règle mise à jour." };
  }

  const countRows = await db
    .select({ value: sql<number>`count(*)` })
    .from(automationRules)
    .where(eq(automationRules.locationId, ctx.location.id));
  if ((countRows[0]?.value ?? 0) >= MAX_AUTOMATION_RULES) {
    return { error: `La démo est limitée à ${MAX_AUTOMATION_RULES} règles par programme.` };
  }

  const ruleId = crypto.randomUUID();
  await db.insert(automationRules).values({
    id: ruleId,
    locationId: ctx.location.id,
    ...values,
    lastRunAt: null,
    createdAt: now,
  });
  await auditMember(ctx, {
    action: "automation.created",
    entityType: "automation_rule",
    entityId: ruleId,
    summary: `Règle d'automatisation créée : ${values.name}`,
  });
  revalidatePath("/automations");
  return { ok: true, message: "Règle enregistrée." };
}

export async function toggleAutomationRuleAction(formData: FormData): Promise<void> {
  const ctx = await requireManager();
  if (!ctx.isPro) return;
  const id = String(formData.get("id") ?? "");
  const rows = await db
    .select({ id: automationRules.id, name: automationRules.name, active: automationRules.active })
    .from(automationRules)
    .where(and(eq(automationRules.id, id), eq(automationRules.locationId, ctx.location.id)))
    .limit(1);
  if (!rows[0]) return;
  await db
    .update(automationRules)
    .set({ active: !rows[0].active, updatedAt: Date.now() })
    .where(eq(automationRules.id, id));
  await auditMember(ctx, {
    action: "automation.toggled",
    entityType: "automation_rule",
    entityId: id,
    summary: `Règle ${rows[0].active ? "mise en pause" : "réactivée"} : ${rows[0].name}`,
  });
  revalidatePath("/automations");
}

export async function deleteAutomationRuleAction(formData: FormData): Promise<void> {
  const ctx = await requireManager();
  if (!ctx.isPro) return;
  const id = String(formData.get("id") ?? "");
  const rows = await db
    .select({ id: automationRules.id, name: automationRules.name })
    .from(automationRules)
    .where(and(eq(automationRules.id, id), eq(automationRules.locationId, ctx.location.id)))
    .limit(1);
  if (!rows[0]) return;
  await db
    .delete(automationRuns)
    .where(and(eq(automationRuns.ruleId, id), eq(automationRuns.locationId, ctx.location.id)));
  await db.delete(automationRules).where(eq(automationRules.id, id));
  await auditMember(ctx, {
    action: "automation.deleted",
    entityType: "automation_rule",
    entityId: id,
    summary: `Règle d'automatisation supprimée : ${rows[0].name}`,
  });
  revalidatePath("/automations");
}

export async function runAutomationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireManager();
  if (!ctx.isPro) return { error: PRO_ONLY_ERROR };
  const id = String(formData.get("id") ?? "");
  const ruleRows = await db
    .select()
    .from(automationRules)
    .where(and(eq(automationRules.id, id), eq(automationRules.locationId, ctx.location.id)))
    .limit(1);
  const rule = ruleRows[0];
  if (!rule) return { error: "Cette règle n'existe pas." };
  if (!rule.active) return { error: "Cette règle est en pause." };

  const now = Date.now();
  const timeZone = ctx.location.timezone;
  const local = localClock(now, timeZone);
  if (isQuietTime(rule.quietStartMinute, rule.quietEndMinute, local.minutes)) {
    return { ok: true, message: "Envoi ignoré : heures calmes en cours." };
  }

  const audience = await loadAudience(ctx.location.id);
  const periodKey = monthKey(now, timeZone);
  const existing = await db
    .select({ ruleId: automationRuns.ruleId, clientId: automationRuns.clientId })
    .from(automationRuns)
    .where(
      and(eq(automationRuns.locationId, ctx.location.id), eq(automationRuns.periodKey, periodKey)),
    );

  const dedupe = new Set(existing.map((r) => `${r.ruleId}:${r.clientId}`));
  const monthCounts = new Map<string, number>();
  for (const row of existing) {
    monthCounts.set(row.clientId, (monthCounts.get(row.clientId) ?? 0) + 1);
  }

  const candidates = buildAudience(
    audience.segments,
    rule.trigger,
    rule.delayDays,
    audience.rewards,
    now,
    timeZone,
  ).filter((client) => channelAllowed(client.prefs, rule.channel, client.hasEmail));

  const inserts: (typeof automationRuns.$inferInsert)[] = [];
  let sent = 0;
  let skipped = 0;
  for (const client of candidates) {
    if (dedupe.has(`${rule.id}:${client.id}`)) {
      skipped++;
      continue;
    }
    const used = monthCounts.get(client.id) ?? 0;
    if (used >= rule.monthlyCap) {
      skipped++;
      continue;
    }
    const rendered = renderMessageTemplate(
      rule.message,
      messageVarsFor(client, audience.rewards, ctx.merchant.name),
      "cher client",
    ).trim();
    inserts.push({
      id: crypto.randomUUID(),
      locationId: ctx.location.id,
      ruleId: rule.id,
      clientId: client.id,
      channel: rule.channel,
      message: rendered,
      periodKey,
      sentAt: now,
      openedAt: null,
      redeemedAt: null,
    });
    monthCounts.set(client.id, used + 1);
    dedupe.add(`${rule.id}:${client.id}`);
    sent++;
  }

  if (inserts.length > 0) {
    await db.insert(automationRuns).values(inserts);
  }
  await db
    .update(automationRules)
    .set({ lastRunAt: now })
    .where(eq(automationRules.id, rule.id));
  await auditMember(ctx, {
    action: "automation.sent",
    entityType: "automation_rule",
    entityId: rule.id,
    summary: `Envoi simulé « ${rule.name} » : ${sent} envoyé(s)`,
    metadata: { sent, skipped },
  });
  revalidatePath("/automations");

  return {
    ok: true,
    message: `Envoi simulé : ${sent} envoyé${sent > 1 ? "s" : ""}, ${skipped} ignoré${skipped > 1 ? "s" : ""} (doublon ou plafond).`,
  };
}

export async function toggleRunRedeemedAction(formData: FormData): Promise<void> {
  const ctx = await requireManager();
  if (!ctx.isPro) return;
  const runId = String(formData.get("runId") ?? "");
  const rows = await db
    .select({ id: automationRuns.id, redeemedAt: automationRuns.redeemedAt })
    .from(automationRuns)
    .where(and(eq(automationRuns.id, runId), eq(automationRuns.locationId, ctx.location.id)))
    .limit(1);
  if (!rows[0]) return;
  await db
    .update(automationRuns)
    .set({ redeemedAt: rows[0].redeemedAt === null ? Date.now() : null })
    .where(eq(automationRuns.id, runId));
  revalidatePath("/automations");
}
