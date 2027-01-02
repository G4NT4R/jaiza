"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { clients, programs } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { auditMember } from "@/lib/audit";
import { requireManager } from "@/lib/auth";
import { STAMP_GOAL_MAX, STAMP_GOAL_MIN } from "@/lib/constants";
import {
  happyHourDaysValue,
  parseHappyHourDays,
  parseTimeToMinutes,
} from "@/lib/program-rules";

function intField(formData: FormData, name: string): number | null {
  const raw = String(formData.get(name) ?? "").trim();
  if (raw.length === 0) return null;
  const value = Number(raw);
  return Number.isInteger(value) ? value : null;
}

export async function updateProgramAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireManager();

  const requestedMode = String(formData.get("mode") ?? "") === "points" ? "points" : "stamps";
  const creditAmount = Number(String(formData.get("creditAmount") ?? "").trim());
  const stampGoal = Number(String(formData.get("stampGoal") ?? "").trim());
  const minPurchase = Number(String(formData.get("minPurchaseMAD") ?? "0").trim().replace(",", "."));
  const collectEmail = formData.get("collectEmail") === "on";

  const welcomeBonus = intField(formData, "welcomeBonus");
  const birthdayBonus = intField(formData, "birthdayBonus");
  const referralEnabled = formData.get("referralEnabled") === "on";
  const referralReferrerBonus = intField(formData, "referralReferrerBonus");
  const referralRefereeBonus = intField(formData, "referralRefereeBonus");
  const referralCap = intField(formData, "referralCap");
  const happyHourEnabled = formData.get("happyHourEnabled") === "on";
  const happyHourDays = parseHappyHourDays(formData.getAll("happyHourDays").map(String).join(","));
  const happyHourStartRaw = String(formData.get("happyHourStart") ?? "").trim();
  const happyHourEndRaw = String(formData.get("happyHourEnd") ?? "").trim();
  const happyHourStartMinute = parseTimeToMinutes(happyHourStartRaw);
  const happyHourEndMinute = parseTimeToMinutes(happyHourEndRaw);
  const tierSilverAt = intField(formData, "tierSilverAt");
  const tierGoldAt = intField(formData, "tierGoldAt");
  const tierSilverBonus = intField(formData, "tierSilverBonus");
  const tierGoldBonus = intField(formData, "tierGoldBonus");

  const fieldErrors: Record<string, string> = {};
  if (!Number.isInteger(creditAmount) || creditAmount < 1 || creditAmount > 1000) {
    fieldErrors.creditAmount = "Entrez un nombre entier entre 1 et 1000.";
  }
  if (!Number.isInteger(stampGoal) || stampGoal < STAMP_GOAL_MIN || stampGoal > STAMP_GOAL_MAX) {
    fieldErrors.stampGoal = `Choisissez entre ${STAMP_GOAL_MIN} et ${STAMP_GOAL_MAX} cases.`;
  }
  if (!Number.isFinite(minPurchase) || minPurchase < 0 || minPurchase > 100000) {
    fieldErrors.minPurchaseMAD = "Montant entre 0 et 100 000 MAD.";
  }
  if (welcomeBonus === null || welcomeBonus < 0 || welcomeBonus > 1000) {
    fieldErrors.welcomeBonus = "Entrez un nombre entier entre 0 et 1000 (0 = désactivé).";
  }
  if (birthdayBonus === null || birthdayBonus < 0 || birthdayBonus > 1000) {
    fieldErrors.birthdayBonus = "Entrez un nombre entier entre 0 et 1000 (0 = désactivé).";
  }
  if (referralReferrerBonus === null || referralReferrerBonus < 0 || referralReferrerBonus > 1000) {
    fieldErrors.referralReferrerBonus = "Entrez un nombre entier entre 0 et 1000.";
  }
  if (referralRefereeBonus === null || referralRefereeBonus < 0 || referralRefereeBonus > 1000) {
    fieldErrors.referralRefereeBonus = "Entrez un nombre entier entre 0 et 1000.";
  }
  if (referralCap === null || referralCap < 0 || referralCap > 100000) {
    fieldErrors.referralCap = "Entrez un nombre entier entre 0 et 100 000 (0 = illimité).";
  }
  if (
    referralEnabled &&
    referralReferrerBonus === 0 &&
    referralRefereeBonus === 0 &&
    !fieldErrors.referralReferrerBonus &&
    !fieldErrors.referralRefereeBonus
  ) {
    fieldErrors.referralReferrerBonus =
      "Renseignez au moins un bonus (parrain ou filleul) supérieur à 0.";
  }
  if (happyHourEnabled && happyHourDays.length === 0) {
    fieldErrors.happyHourDays = "Choisissez au moins un jour.";
  }
  if (happyHourStartMinute === null || happyHourEndMinute === null) {
    fieldErrors.happyHourStart = "Choisissez une heure de début et une heure de fin valides.";
  } else if (happyHourEnabled && happyHourStartMinute === happyHourEndMinute) {
    fieldErrors.happyHourStart = "Choisissez une heure de début et une heure de fin différentes.";
  }
  if (tierSilverAt === null || tierSilverAt < 1 || tierSilverAt > 100000) {
    fieldErrors.tierSilverAt = "Entrez un nombre de visites entre 1 et 100 000.";
  }
  if (tierGoldAt === null || tierGoldAt < 1 || tierGoldAt > 100000) {
    fieldErrors.tierGoldAt = "Entrez un nombre de visites entre 1 et 100 000.";
  }
  if (
    tierSilverAt !== null &&
    tierGoldAt !== null &&
    tierSilverAt >= 1 &&
    tierGoldAt >= 1 &&
    tierGoldAt <= tierSilverAt
  ) {
    fieldErrors.tierGoldAt = "Le seuil Or doit être supérieur au seuil Argent.";
  }
  if (tierSilverBonus === null || tierSilverBonus < 0 || tierSilverBonus > 100) {
    fieldErrors.tierSilverBonus = "Entrez un nombre entre 0 et 100.";
  }
  if (tierGoldBonus === null || tierGoldBonus < 0 || tierGoldBonus > 100) {
    fieldErrors.tierGoldBonus = "Entrez un nombre entre 0 et 100.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, error: "Vérifiez les champs signalés." };

  if (requestedMode !== ctx.program.mode) {
    const rows = await db
      .select({ value: sql<number>`count(*)` })
      .from(clients)
      .where(eq(clients.locationId, ctx.location.id));
    if ((rows[0]?.value ?? 0) > 0) {
      return {
        error:
          "Le mode ne peut plus changer : des clients ont déjà cumulé des tampons ou des points. Vous pouvez tout régler ici.",
      };
    }
  }

  await db
    .update(programs)
    .set({
      mode: requestedMode,
      creditAmount,
      stampGoal,
      minPurchaseCents: Math.round(minPurchase * 100),
      collectEmail,
      welcomeBonus: welcomeBonus as number,
      birthdayBonus: birthdayBonus as number,
      referralEnabled,
      referralReferrerBonus: referralReferrerBonus as number,
      referralRefereeBonus: referralRefereeBonus as number,
      referralCap: referralCap as number,
      happyHourEnabled,
      happyHourDays: happyHourDaysValue(happyHourDays),
      happyHourStartMinute: happyHourStartMinute as number,
      happyHourEndMinute: happyHourEndMinute as number,
      tierSilverAt: tierSilverAt as number,
      tierGoldAt: tierGoldAt as number,
      tierSilverBonus: tierSilverBonus as number,
      tierGoldBonus: tierGoldBonus as number,
      updatedAt: Date.now(),
    })
    .where(eq(programs.id, ctx.program.id));

  await auditMember(ctx, {
    action: "program.updated",
    entityType: "program",
    entityId: ctx.program.id,
    summary: "Règles du programme mises à jour",
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Programme enregistré." };
}
