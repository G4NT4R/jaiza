"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { rewards } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { auditMember } from "@/lib/audit";
import { requireManager } from "@/lib/auth";

const MAX_REWARDS = 20;

export async function saveRewardAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireManager();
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
    await auditMember(ctx, {
      action: "reward.updated",
      entityType: "reward",
      entityId: id,
      summary: `Récompense modifiée : ${title}`,
    });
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
  const rewardId = crypto.randomUUID();
  await db.insert(rewards).values({
    id: rewardId,
    locationId: ctx.location.id,
    title,
    description: description || null,
    cost,
    position: nextPosition,
    active,
    createdAt: now,
    updatedAt: now,
  });
  await auditMember(ctx, {
    action: "reward.created",
    entityType: "reward",
    entityId: rewardId,
    summary: `Récompense ajoutée : ${title}`,
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Récompense ajoutée. Elle apparaît déjà sur les cartes." };
}

export async function toggleRewardAction(formData: FormData): Promise<void> {
  const ctx = await requireManager();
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
  await auditMember(ctx, {
    action: "reward.toggled",
    entityType: "reward",
    entityId: id,
    summary: `Récompense ${reward.active ? "désactivée" : "réactivée"} : ${reward.title}`,
  });
  revalidatePath("/", "layout");
}

export async function deleteRewardAction(formData: FormData): Promise<void> {
  const ctx = await requireManager();
  const id = String(formData.get("id") ?? "");
  const rows = await db
    .select({ title: rewards.title })
    .from(rewards)
    .where(and(eq(rewards.id, id), eq(rewards.locationId, ctx.location.id)))
    .limit(1);
  await db.delete(rewards).where(and(eq(rewards.id, id), eq(rewards.locationId, ctx.location.id)));
  if (rows[0]) {
    await auditMember(ctx, {
      action: "reward.deleted",
      entityType: "reward",
      entityId: id,
      summary: `Récompense supprimée : ${rows[0].title}`,
    });
  }
  revalidatePath("/", "layout");
}
