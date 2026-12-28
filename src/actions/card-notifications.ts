"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { automationRuns, clientNotificationPrefs } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { findClientIdByToken } from "@/lib/automations";

async function touchPaths(token: string) {
  revalidatePath(`/card/${token}`);
  revalidatePath("/automations");
}

export async function saveCardNotificationPrefsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const clientId = await findClientIdByToken(token);
  if (!clientId) return { error: "Carte introuvable." };

  const web = formData.get("web") === "on";
  const email = formData.get("email") === "on";
  const whatsapp = formData.get("whatsapp") === "on";
  const now = Date.now();
  const existing = await db
    .select({ id: clientNotificationPrefs.id })
    .from(clientNotificationPrefs)
    .where(eq(clientNotificationPrefs.clientId, clientId))
    .limit(1);

  if (existing[0]) {
    // Keep unsubscribedAt untouched: a global opt-out always wins over channel switches.
    await db
      .update(clientNotificationPrefs)
      .set({ web, email, whatsapp, updatedAt: now })
      .where(eq(clientNotificationPrefs.id, existing[0].id));
  } else {
    await db.insert(clientNotificationPrefs).values({
      id: crypto.randomUUID(),
      clientId,
      web,
      email,
      whatsapp,
      unsubscribedAt: null,
      updatedAt: now,
    });
  }
  await touchPaths(token);
  return { ok: true, message: "Préférences enregistrées." };
}

export async function unsubscribeCardAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  const clientId = await findClientIdByToken(token);
  if (!clientId) return;
  const now = Date.now();
  const existing = await db
    .select({ id: clientNotificationPrefs.id })
    .from(clientNotificationPrefs)
    .where(eq(clientNotificationPrefs.clientId, clientId))
    .limit(1);
  if (existing[0]) {
    await db
      .update(clientNotificationPrefs)
      .set({
        web: false,
        email: false,
        whatsapp: false,
        unsubscribedAt: now,
        updatedAt: now,
      })
      .where(eq(clientNotificationPrefs.id, existing[0].id));
  } else {
    await db.insert(clientNotificationPrefs).values({
      id: crypto.randomUUID(),
      clientId,
      web: false,
      email: false,
      whatsapp: false,
      unsubscribedAt: now,
      updatedAt: now,
    });
  }
  await touchPaths(token);
}

export async function reactivateCardAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  const clientId = await findClientIdByToken(token);
  if (!clientId) return;
  const now = Date.now();
  const existing = await db
    .select({ id: clientNotificationPrefs.id })
    .from(clientNotificationPrefs)
    .where(eq(clientNotificationPrefs.clientId, clientId))
    .limit(1);
  if (existing[0]) {
    await db
      .update(clientNotificationPrefs)
      .set({ web: true, email: true, whatsapp: true, unsubscribedAt: null, updatedAt: now })
      .where(eq(clientNotificationPrefs.id, existing[0].id));
  } else {
    await db.insert(clientNotificationPrefs).values({
      id: crypto.randomUUID(),
      clientId,
      web: true,
      email: true,
      whatsapp: true,
      unsubscribedAt: null,
      updatedAt: now,
    });
  }
  await touchPaths(token);
}

export async function markRunOpenedAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  const runId = String(formData.get("runId") ?? "");
  const clientId = await findClientIdByToken(token);
  if (!clientId || !runId) return;
  await db
    .update(automationRuns)
    .set({ openedAt: Date.now() })
    .where(
      and(
        eq(automationRuns.id, runId),
        eq(automationRuns.clientId, clientId),
        eq(automationRuns.channel, "web"),
        isNull(automationRuns.openedAt),
      ),
    );
  await touchPaths(token);
}
