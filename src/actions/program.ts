"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { clients, programs } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { requireOwner } from "@/lib/auth";
import { STAMP_GOAL_MAX, STAMP_GOAL_MIN } from "@/lib/constants";

export async function updateProgramAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireOwner();

  const requestedMode = String(formData.get("mode") ?? "") === "points" ? "points" : "stamps";
  const creditAmount = Number(String(formData.get("creditAmount") ?? "").trim());
  const stampGoal = Number(String(formData.get("stampGoal") ?? "").trim());
  const minPurchase = Number(String(formData.get("minPurchaseMAD") ?? "0").trim().replace(",", "."));
  const collectEmail = formData.get("collectEmail") === "on";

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
      updatedAt: Date.now(),
    })
    .where(eq(programs.id, ctx.program.id));

  revalidatePath("/", "layout");
  return { ok: true, message: "Programme enregistré." };
}
