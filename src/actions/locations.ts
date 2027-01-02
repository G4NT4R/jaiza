"use server";

import { and, asc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/db";
import { locations, programs, rewards } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { logAudit } from "@/lib/audit";
import { getAuthContext, isSecureRequest, requireOwner } from "@/lib/auth";
import { COOKIE_LOCATION, TIMEZONES } from "@/lib/constants";
import { uniqueLocationSlug } from "@/lib/locations";

const COOKIE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export async function switchLocationAction(formData: FormData): Promise<void> {
  const ctx = await getAuthContext();
  if (!ctx) return;
  const id = String(formData.get("locationId") ?? "");
  // The location must be one of the member's accessible locations (isolation guard).
  if (!ctx.locations.some((location) => location.id === id)) return;
  const jar = await cookies();
  jar.set(COOKIE_LOCATION, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(),
    path: "/",
    expires: new Date(Date.now() + COOKIE_TTL_MS),
  });
  revalidatePath("/", "layout");
}

function cleanText(raw: FormDataEntryValue | null, max: number): string {
  return String(raw ?? "").trim().slice(0, max);
}

export async function createLocationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireOwner();
  const name = cleanText(formData.get("name"), 120);
  const address = cleanText(formData.get("address"), 160);
  const timezoneRaw = String(formData.get("timezone") ?? "").trim();
  const timezone = (TIMEZONES as readonly string[]).includes(timezoneRaw)
    ? timezoneRaw
    : "Africa/Casablanca";

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) fieldErrors.name = "Le nom doit faire 2 à 80 caractères.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, error: "Vérifiez les champs signalés." };

  const slug = await uniqueLocationSlug(ctx.merchant.slug, name);
  const now = Date.now();
  const locationId = crypto.randomUUID();
  const sourceRewards = await db
    .select()
    .from(rewards)
    .where(eq(rewards.locationId, ctx.location.id))
    .orderBy(asc(rewards.position), asc(rewards.createdAt));

  try {
    await db.transaction(async (tx) => {
      await tx.insert(locations).values({
        id: locationId,
        merchantId: ctx.merchant.id,
        name,
        slug,
        address: address.length > 0 ? address : null,
        timezone,
        createdAt: now,
      });
      // Copy the active location's programme rules so the new counter is usable right away.
      await tx.insert(programs).values({
        id: crypto.randomUUID(),
        locationId,
        mode: ctx.program.mode,
        creditAmount: ctx.program.creditAmount,
        stampGoal: ctx.program.stampGoal,
        minPurchaseCents: ctx.program.minPurchaseCents,
        collectEmail: ctx.program.collectEmail,
        welcomeBonus: ctx.program.welcomeBonus,
        birthdayBonus: ctx.program.birthdayBonus,
        referralEnabled: ctx.program.referralEnabled,
        referralReferrerBonus: ctx.program.referralReferrerBonus,
        referralRefereeBonus: ctx.program.referralRefereeBonus,
        referralCap: ctx.program.referralCap,
        happyHourEnabled: ctx.program.happyHourEnabled,
        happyHourDays: ctx.program.happyHourDays,
        happyHourStartMinute: ctx.program.happyHourStartMinute,
        happyHourEndMinute: ctx.program.happyHourEndMinute,
        tierSilverAt: ctx.program.tierSilverAt,
        tierGoldAt: ctx.program.tierGoldAt,
        tierSilverBonus: ctx.program.tierSilverBonus,
        tierGoldBonus: ctx.program.tierGoldBonus,
        createdAt: now,
        updatedAt: now,
      });
      if (sourceRewards.length > 0) {
        await tx.insert(rewards).values(
          sourceRewards.map((reward) => ({
            id: crypto.randomUUID(),
            locationId,
            title: reward.title,
            description: reward.description,
            cost: reward.cost,
            position: reward.position,
            active: reward.active,
            createdAt: now,
            updatedAt: now,
          })),
        );
      }
    });
  } catch (error) {
    console.error("createLocationAction", error);
    return { error: "Impossible de créer le point de vente pour l'instant. Réessayez." };
  }

  await logAudit({
    merchantId: ctx.merchant.id,
    locationId,
    actorType: ctx.role,
    actorUserId: ctx.user.id,
    actorLabel: ctx.user.name,
    actorRole: ctx.role,
    action: "location.created",
    entityType: "location",
    entityId: locationId,
    summary: `Point de vente créé : ${name}`,
    metadata: { slug, timezone },
  });

  revalidatePath("/", "layout");
  return {
    ok: true,
    message: `Point de vente « ${name} » créé. Son affiche QR est prête sur sa page.`,
  };
}

export async function updateLocationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireOwner();
  const id = String(formData.get("id") ?? "");
  const name = cleanText(formData.get("name"), 120);
  const address = cleanText(formData.get("address"), 160);
  const timezoneRaw = String(formData.get("timezone") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) fieldErrors.name = "Le nom doit faire 2 à 80 caractères.";
  if (!(TIMEZONES as readonly string[]).includes(timezoneRaw)) {
    fieldErrors.timezone = "Choisissez un fuseau horaire valide.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, error: "Vérifiez les champs signalés." };

  const rows = await db
    .select()
    .from(locations)
    .where(and(eq(locations.id, id), eq(locations.merchantId, ctx.merchant.id)))
    .limit(1);
  const existing = rows[0];
  if (!existing) return { error: "Ce point de vente n'existe pas." };

  await db
    .update(locations)
    .set({
      name,
      address: address.length > 0 ? address : null,
      timezone: timezoneRaw,
    })
    .where(eq(locations.id, id));

  await logAudit({
    merchantId: ctx.merchant.id,
    locationId: id,
    actorType: ctx.role,
    actorUserId: ctx.user.id,
    actorLabel: ctx.user.name,
    actorRole: ctx.role,
    action: "location.updated",
    entityType: "location",
    entityId: id,
    summary: `Point de vente modifié : ${name}`,
  });

  revalidatePath("/", "layout");
  return { ok: true, message: "Point de vente mis à jour." };
}
