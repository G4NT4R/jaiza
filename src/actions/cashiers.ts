"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { cashierDevices } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { auditMember } from "@/lib/audit";
import { requireManager } from "@/lib/auth";
import { FREE_CASHIER_LIMIT } from "@/lib/constants";
import { hashToken, randomToken } from "@/lib/crypto";
import { getOrigin } from "@/lib/url";

const CLAIM_TTL_MS = 15 * 60 * 1000;

export async function createCashierAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireManager();
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 40) {
    return { fieldErrors: { name: "Le nom doit faire 2 à 40 caractères (ex. « Comptoir 1 »)." } };
  }
  if (!ctx.isPro) {
    const countRows = await db
      .select({ value: sql<number>`count(*)` })
      .from(cashierDevices)
      .where(and(eq(cashierDevices.locationId, ctx.location.id), ne(cashierDevices.status, "revoked")));
    if ((countRows[0]?.value ?? 0) >= FREE_CASHIER_LIMIT) {
      return {
        error: `L'offre gratuite inclut ${FREE_CASHIER_LIMIT} caissiers maximum. Révoquez un appareil ou passez à Jaiza Pro pour en ajouter d'autres.`,
      };
    }
  }
  const rawToken = randomToken(32);
  const now = Date.now();
  const deviceId = crypto.randomUUID();
  await db.insert(cashierDevices).values({
    id: deviceId,
    locationId: ctx.location.id,
    name,
    claimTokenHash: hashToken(rawToken),
    claimExpiresAt: now + CLAIM_TTL_MS,
    tokenHash: null,
    status: "pending",
    lastSeenAt: null,
    createdAt: now,
    updatedAt: now,
  });
  await auditMember(ctx, {
    action: "device.created",
    entityType: "cashier_device",
    entityId: deviceId,
    summary: `Terminal caissier créé : ${name}`,
  });
  const origin = await getOrigin();
  revalidatePath("/cashiers");
  return {
    ok: true,
    message: "Caissier créé. Copiez le lien d'accès maintenant : il ne s'affiche qu'une fois.",
    data: { claimUrl: `${origin}/c/${rawToken}`, deviceId, deviceName: name },
  };
}

export async function regenerateClaimAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireManager();
  const id = String(formData.get("id") ?? "");
  const rows = await db
    .select()
    .from(cashierDevices)
    .where(and(eq(cashierDevices.id, id), eq(cashierDevices.locationId, ctx.location.id)))
    .limit(1);
  const device = rows[0];
  if (!device) return { error: "Ce caissier n'existe pas." };
  if (device.status !== "pending") {
    return {
      error:
        device.status === "active"
          ? "Cet appareil est déjà activé. Révoquez-le puis créez-en un nouveau pour changer de téléphone."
          : "Cet appareil a été révoqué. Créez un nouveau caissier.",
    };
  }
  const rawToken = randomToken(32);
  const now = Date.now();
  await db
    .update(cashierDevices)
    .set({
      claimTokenHash: hashToken(rawToken),
      claimExpiresAt: now + CLAIM_TTL_MS,
      updatedAt: now,
    })
    .where(eq(cashierDevices.id, id));
  await auditMember(ctx, {
    action: "device.claim_regenerated",
    entityType: "cashier_device",
    entityId: id,
    summary: `Nouveau lien d'accès généré : ${device.name}`,
  });
  const origin = await getOrigin();
  revalidatePath("/cashiers");
  return {
    ok: true,
    message: "Nouveau lien généré. L'ancien lien ne fonctionne plus.",
    data: { claimUrl: `${origin}/c/${rawToken}`, deviceId: id, deviceName: device.name },
  };
}

export async function revokeCashierAction(formData: FormData): Promise<void> {
  const ctx = await requireManager();
  const id = String(formData.get("id") ?? "");
  const rows = await db
    .select({ name: cashierDevices.name })
    .from(cashierDevices)
    .where(and(eq(cashierDevices.id, id), eq(cashierDevices.locationId, ctx.location.id)))
    .limit(1);
  await db
    .update(cashierDevices)
    .set({
      status: "revoked",
      tokenHash: null,
      claimTokenHash: null,
      claimExpiresAt: null,
      updatedAt: Date.now(),
    })
    .where(and(eq(cashierDevices.id, id), eq(cashierDevices.locationId, ctx.location.id)));
  if (rows[0]) {
    await auditMember(ctx, {
      action: "device.revoked",
      entityType: "cashier_device",
      entityId: id,
      summary: `Terminal caissier révoqué : ${rows[0].name}`,
    });
  }
  revalidatePath("/cashiers");
  redirect("/cashiers?flash=revoked");
}
