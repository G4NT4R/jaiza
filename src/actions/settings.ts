"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { merchants, sessions, users } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { createSession, requireMerchant } from "@/lib/auth";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { GOOGLE_REVIEW_URL_MAX, normalizeGoogleReviewUrl } from "@/lib/google-review";

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireMerchant();
  const userName = String(formData.get("userName") ?? "").trim();
  const merchantName = String(formData.get("merchantName") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const city = String(formData.get("city") ?? "");

  const fieldErrors: Record<string, string> = {};
  if (userName.length < 2 || userName.length > 80) fieldErrors.userName = "2 à 80 caractères.";
  if (merchantName.length < 2 || merchantName.length > 80) fieldErrors.merchantName = "2 à 80 caractères.";
  if (!(CATEGORIES as readonly string[]).includes(category)) fieldErrors.category = "Choisissez une catégorie.";
  if (!(CITIES as readonly string[]).includes(city)) fieldErrors.city = "Choisissez une ville.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, error: "Vérifiez les champs signalés." };

  await db.transaction(async (tx) => {
    await tx.update(users).set({ name: userName }).where(eq(users.id, ctx.user.id));
    await tx
      .update(merchants)
      .set({ name: merchantName, category, city })
      .where(eq(merchants.id, ctx.merchant.id));
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profil mis à jour." };
}

export async function updateGoogleReviewsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const ctx = await requireMerchant();
  const enabled = formData.get("enabled") === "on";
  const rawUrl = String(formData.get("url") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  let url: string | null = null;
  if (rawUrl.length > 0) {
    if (rawUrl.length > GOOGLE_REVIEW_URL_MAX) {
      fieldErrors.url = `L'URL ne doit pas dépasser ${GOOGLE_REVIEW_URL_MAX} caractères.`;
    } else {
      url = normalizeGoogleReviewUrl(rawUrl);
      if (!url) {
        fieldErrors.url =
          "Saisissez une URL de fiche Google valide (https://www.google.com/maps/… ou https://g.page/…).";
      }
    }
  } else if (enabled) {
    fieldErrors.url = "Renseignez l'URL de votre fiche Google pour activer les avis.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Vérifiez les champs signalés.", fieldErrors };
  }

  await db
    .update(merchants)
    .set({ googleReviewsEnabled: enabled, googleReviewsUrl: url })
    .where(eq(merchants.id, ctx.merchant.id));
  revalidatePath("/settings");
  revalidatePath("/", "layout");
  return {
    ok: true,
    message: enabled ? "Avis Google activés." : "Avis Google désactivés.",
  };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireMerchant();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const fieldErrors: Record<string, string> = {};

  if (!verifyPassword(current, ctx.user.passwordHash)) {
    fieldErrors.current = "Mot de passe actuel incorrect.";
  }
  if (next.length < 8) {
    fieldErrors.next = "8 caractères minimum.";
  } else if (!/[A-Za-z]/.test(next) || !/[0-9]/.test(next)) {
    fieldErrors.next = "Ajoutez au moins une lettre et un chiffre.";
  }
  if (next !== confirm) fieldErrors.confirm = "Les deux mots de passe ne correspondent pas.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash: hashPassword(next) }).where(eq(users.id, ctx.user.id));
    // Sign out every existing session, then issue a fresh one for this browser.
    await tx.delete(sessions).where(eq(sessions.userId, ctx.user.id));
  });
  await createSession(ctx.user.id);
  return { ok: true, message: "Mot de passe modifié. Les autres appareils ont été déconnectés." };
}
