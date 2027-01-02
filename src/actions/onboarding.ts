"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { locations, merchantMembers, merchants, programs, rewards } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { getAuthContext, getSessionUser } from "@/lib/auth";
import { isHexColor, isValidBrandColor, normalizeHex } from "@/lib/brand";
import {
  CATEGORIES,
  CITIES,
  DEFAULT_TIMEZONE,
  STAMP_GOAL_MAX,
  STAMP_GOAL_MIN,
} from "@/lib/constants";
import { slugify } from "@/lib/crypto";
import { revalidatePath } from "next/cache";

function intInRange(raw: FormDataEntryValue | null, min: number, max: number): number | null {
  const value = Number(String(raw ?? "").trim());
  if (!Number.isInteger(value) || value < min || value > max) return null;
  return value;
}

async function uniqueSlug(base: string): Promise<string> {
  const root = (base || "commerce").slice(0, 40);
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const [merchantHit, locationHit] = await Promise.all([
      db.select({ id: merchants.id }).from(merchants).where(eq(merchants.slug, candidate)).limit(1),
      db.select({ id: locations.id }).from(locations).where(eq(locations.slug, candidate)).limit(1),
    ]);
    if (!merchantHit[0] && !locationHit[0]) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function completeOnboardingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const existingCtx = await getAuthContext();
  if (existingCtx) redirect("/dashboard");

  const businessName = String(formData.get("businessName") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const city = String(formData.get("city") ?? "");
  const locationName = String(formData.get("locationName") ?? "").trim() || "Comptoir principal";
  const mode = String(formData.get("mode") ?? "") === "points" ? "points" : "stamps";
  const creditAmount = intInRange(formData.get("creditAmount"), 1, 1000);
  const stampGoal = intInRange(formData.get("stampGoal"), STAMP_GOAL_MIN, STAMP_GOAL_MAX);
  const rewardTitle = String(formData.get("rewardTitle") ?? "").trim();
  const rewardCost = intInRange(formData.get("rewardCost"), 1, 1000);
  const rawColor = String(formData.get("brandColor") ?? "").trim();
  const brandColor = isHexColor(rawColor) ? normalizeHex(rawColor) : "";
  const tagline = String(formData.get("tagline") ?? "").trim().slice(0, 80);

  const fieldErrors: Record<string, string> = {};
  if (businessName.length < 2 || businessName.length > 80) {
    fieldErrors.businessName = "Le nom du commerce doit faire 2 à 80 caractères.";
  }
  if (!(CATEGORIES as readonly string[]).includes(category)) fieldErrors.category = "Choisissez une catégorie.";
  if (!(CITIES as readonly string[]).includes(city)) fieldErrors.city = "Choisissez une ville.";
  if (locationName.length < 2 || locationName.length > 80) fieldErrors.locationName = "2 à 80 caractères.";
  if (creditAmount === null) fieldErrors.creditAmount = "Entrez un nombre entre 1 et 1000.";
  if (stampGoal === null) fieldErrors.stampGoal = `Choisissez entre ${STAMP_GOAL_MIN} et ${STAMP_GOAL_MAX} cases.`;
  if (rewardTitle.length < 2 || rewardTitle.length > 60) {
    fieldErrors.rewardTitle = "La récompense doit faire 2 à 60 caractères.";
  }
  if (rewardCost === null) fieldErrors.rewardCost = "Entrez un coût entre 1 et 1000.";
  if (!brandColor || !isValidBrandColor(brandColor)) {
    fieldErrors.brandColor = "Choisissez une couleur foncée (contraste suffisant avec le texte blanc).";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, error: "Vérifiez les champs signalés." };

  const slug = await uniqueSlug(slugify(businessName));
  const now = Date.now();
  const merchantId = crypto.randomUUID();
  const locationId = crypto.randomUUID();
  try {
    await db.transaction(async (tx) => {
      await tx.insert(merchants).values({
        id: merchantId,
        name: businessName,
        category,
        city,
        slug,
        logoUrl: null,
        brandColor,
        tagline: tagline || null,
        createdAt: now,
      });
      await tx.insert(merchantMembers).values({
        id: crypto.randomUUID(),
        merchantId,
        userId: user.id,
        role: "owner",
        createdAt: now,
      });
      await tx.insert(locations).values({
        id: locationId,
        merchantId,
        name: locationName,
        // Primary location keeps the merchant slug so /j/<merchant-slug> keeps working.
        slug,
        address: city,
        timezone: DEFAULT_TIMEZONE,
        createdAt: now,
      });
      await tx.insert(programs).values({
        id: crypto.randomUUID(),
        locationId,
        mode,
        creditAmount: creditAmount!,
        stampGoal: stampGoal!,
        minPurchaseCents: 0,
        collectEmail: true,
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(rewards).values({
        id: crypto.randomUUID(),
        locationId,
        title: rewardTitle,
        description: null,
        cost: rewardCost!,
        position: 0,
        active: true,
        createdAt: now,
        updatedAt: now,
      });
    });
  } catch (error) {
    console.error("onboarding failed", error);
    return { error: "Impossible de créer le programme pour l'instant. Réessayez." };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard?welcome=1");
}
