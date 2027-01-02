"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { merchants } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { auditMember } from "@/lib/audit";
import { requireManager } from "@/lib/auth";
import { isHexColor, isValidBrandColor, normalizeHex } from "@/lib/brand";

const LOGO_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_LOGO_DATA_URL = 300_000; // ~225 KB decoded; the form also checks 200 KB

export async function updateBrandingAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireManager();
  const rawColor = String(formData.get("brandColor") ?? "").trim();
  const brandColor = isHexColor(rawColor) ? normalizeHex(rawColor) : "";
  const tagline = String(formData.get("tagline") ?? "").trim();
  const logoUrl = String(formData.get("logoUrl") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (!brandColor || !isValidBrandColor(brandColor)) {
    fieldErrors.brandColor =
      "Cette couleur manque de contraste avec le texte blanc. Choisissez une teinte plus foncée.";
  }
  if (tagline.length > 80) fieldErrors.tagline = "80 caractères maximum.";
  if (logoUrl && (!LOGO_RE.test(logoUrl) || logoUrl.length > MAX_LOGO_DATA_URL)) {
    fieldErrors.logoUrl = "Logo refusé : PNG, JPEG ou WebP, 200 Ko maximum.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, error: "Vérifiez les champs signalés." };

  await db
    .update(merchants)
    .set({
      brandColor,
      tagline: tagline.length > 0 ? tagline : null,
      logoUrl: logoUrl.length > 0 ? logoUrl : null,
    })
    .where(eq(merchants.id, ctx.merchant.id));

  await auditMember(ctx, {
    action: "branding.updated",
    entityType: "merchant",
    entityId: ctx.merchant.id,
    summary: "Identité de la carte mise à jour",
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Identité de carte enregistrée." };
}
