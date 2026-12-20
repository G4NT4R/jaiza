"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { rewards } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { requireOwner } from "@/lib/auth";

const MAX_REWARDS = 20;

export async function saveRewardAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireOwner();
  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const cost = Number(String(formData.get("cost") ?? "").trim());
  const active = formData.get("active") === "on";

  const fieldErrors: Record<string, string> = {};
  if (title.length < 2 || title.length > 60) fieldErrors.title = "La récompense doit faire 2 à 60 caractères.";
  if (description.length > 120) fieldErrors.description = "120 caractères maximum.";
  if (!Number.isInteger(cost) || cost < 1 || cost > 1000) {
    fieldErrors.cost = "Le coût doit être un nombre entier entre 1 et 1000.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, error: "Vérifiez les champs signalés." };

  const now = Date.now();
  if (id) {
    const rows = await db
      .select()
      .from(rewards)
      .where(and(eq(rewards.id, id), eq(rewards.locationId, ctx.location.id)))
      .limit(1);
    if (!rows[0]) return { error: "Cette récompense n'existe pas." };
    await db
      .update(rewards)
      .set({ title, description: description || null, cost, active, updatedAt: now })
      .where(eq(rewards.id, id));
    revalidatePath("/", "layout");
    return { ok: true, message: "Récompense mise à jour." };
  }

  const countRows = await db
    .select({ value: sql<number>`count(*)` })
    .from(rewards)
    .where(eq(rewards.locationId, ctx.location.id));
  if ((countRows[0]?.value ?? 0) >= MAX_REWARDS) {
    return { error: `La démo est limitée à ${MAX_REWARDS} récompenses par programme.` };
  }
  const nextPosition = (countRows[0]?.value ?? 0) + 1;
  await db.insert(rewards).values({
    id: crypto.randomUUID(),
    locationId: ctx.location.id,
    title,
    description: description || null,
    cost,
    position: nextPosition,
    active,
    createdAt: now,
    updatedAt: now,
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Récompense ajoutée. Elle apparaît déjà sur les cartes." };
}

export async function toggleRewardAction(formData: FormData): Promise<void> {
  const ctx = await requireOwner();
  const id = String(formData.get("id") ?? "");
  const rows = await db
    .select()
    .from(rewards)
    .where(and(eq(rewards.id, id), eq(rewards.locationId, ctx.location.id)))
    .limit(1);
  const reward = rows[0];
  if (!reward) return;
  await db
    .update(rewards)
    .set({ active: !reward.active, updatedAt: Date.now() })
    .where(eq(rewards.id, id));
  revalidatePath("/", "layout");
}

export async function deleteRewardAction(formData: FormData): Promise<void> {
  const ctx = await requireOwner();
  const id = String(formData.get("id") ?? "");
  await db.delete(rewards).where(and(eq(rewards.id, id), eq(rewards.locationId, ctx.location.id)));
  revalidatePath("/", "layout");
}
