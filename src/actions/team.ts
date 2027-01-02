"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { locations, merchantMembers, users } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { logAudit } from "@/lib/audit";
import { requireOwner } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ROLE_LABELS: Record<string, string> = {
  owner: "Propriétaire",
  manager: "Gérant",
  cashier: "Caissier",
};

type StaffRole = "manager" | "cashier";

function parseRole(raw: FormDataEntryValue | null): StaffRole | null {
  const value = String(raw ?? "");
  return value === "manager" || value === "cashier" ? value : null;
}

async function verifyLocation(
  merchantId: string,
  rawLocationId: string,
  role: StaffRole,
): Promise<{ ok: true; locationId: string | null } | { ok: false; error: string }> {
  const locationId = rawLocationId.trim();
  if (role === "cashier") {
    if (!locationId) return { ok: false, error: "Choisissez le point de vente du caissier." };
    const rows = await db
      .select({ id: locations.id })
      .from(locations)
      .where(and(eq(locations.id, locationId), eq(locations.merchantId, merchantId)))
      .limit(1);
    if (!rows[0]) return { ok: false, error: "Ce point de vente n'existe pas dans votre commerce." };
    return { ok: true, locationId };
  }
  if (!locationId) return { ok: true, locationId: null };
  const rows = await db
    .select({ id: locations.id })
    .from(locations)
    .where(and(eq(locations.id, locationId), eq(locations.merchantId, merchantId)))
    .limit(1);
  if (!rows[0]) return { ok: false, error: "Ce point de vente n'existe pas dans votre commerce." };
  return { ok: true, locationId };
}

export async function createMemberAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireOwner();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = parseRole(formData.get("role"));
  const rawLocationId = String(formData.get("locationId") ?? "");

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) {
    fieldErrors.name = "Indiquez le prénom et le nom (2 à 80 caractères).";
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    fieldErrors.email = "Entrez une adresse e-mail valide.";
  }
  if (password.length < 8) {
    fieldErrors.password = "8 caractères minimum.";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    fieldErrors.password = "Ajoutez au moins une lettre et un chiffre.";
  }
  if (!role) fieldErrors.role = "Choisissez un rôle (gérant ou caissier).";
  if (Object.keys(fieldErrors).length > 0 || !role) {
    return { fieldErrors, error: "Vérifiez les champs signalés." };
  }

  const locationCheck = await verifyLocation(ctx.merchant.id, rawLocationId, role);
  if (!locationCheck.ok) {
    return { fieldErrors: { locationId: locationCheck.error }, error: locationCheck.error };
  }

  const existingRows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const existing = existingRows[0];
  const now = Date.now();
  let userId: string;

  if (existing) {
    const memberships = await db
      .select({ id: merchantMembers.id })
      .from(merchantMembers)
      .where(eq(merchantMembers.userId, existing.id))
      .limit(1);
    if (memberships[0]) {
      return {
        fieldErrors: {
          email: "Ce compte appartient déjà à un espace commerçant. Utilisez une autre adresse.",
        },
      };
    }
    userId = existing.id;
  } else {
    userId = crypto.randomUUID();
    try {
      await db.insert(users).values({
        id: userId,
        email,
        name,
        passwordHash: hashPassword(password),
        createdAt: now,
      });
    } catch {
      return { fieldErrors: { email: "Un compte existe déjà avec cet e-mail." } };
    }
  }

  try {
    await db.insert(merchantMembers).values({
      id: crypto.randomUUID(),
      merchantId: ctx.merchant.id,
      userId,
      role,
      locationId: locationCheck.locationId,
      createdAt: now,
    });
  } catch (error) {
    console.error("createMemberAction", error);
    return { error: "Le membre n'a pas pu être ajouté. Réessayez." };
  }

  await logAudit({
    merchantId: ctx.merchant.id,
    locationId: locationCheck.locationId ?? ctx.location.id,
    actorType: ctx.role,
    actorUserId: ctx.user.id,
    actorLabel: ctx.user.name,
    actorRole: ctx.role,
    action: "member.added",
    entityType: "member",
    entityId: userId,
    summary: `Membre ajouté : ${name} (${ROLE_LABELS[role]})`,
    metadata: { role, allLocations: locationCheck.locationId === null },
  });

  revalidatePath("/team");
  revalidatePath("/", "layout");
  return {
    ok: true,
    message: `Membre ajouté. ${name} peut se connecter avec ${email} et le mot de passe choisi.`,
  };
}

export async function updateMemberAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ctx = await requireOwner();
  const id = String(formData.get("id") ?? "");
  const role = parseRole(formData.get("role"));
  const rawLocationId = String(formData.get("locationId") ?? "");
  if (!role) return { fieldErrors: { role: "Choisissez un rôle valide." } };

  const rows = await db
    .select({ member: merchantMembers, userName: users.name })
    .from(merchantMembers)
    .innerJoin(users, eq(users.id, merchantMembers.userId))
    .where(and(eq(merchantMembers.id, id), eq(merchantMembers.merchantId, ctx.merchant.id)))
    .limit(1);
  const row = rows[0];
  if (!row) return { error: "Ce membre n'existe pas." };
  if (row.member.role === "owner") return { error: "Le rôle du propriétaire ne peut pas être modifié." };

  const locationCheck = await verifyLocation(ctx.merchant.id, rawLocationId, role);
  if (!locationCheck.ok) {
    return { fieldErrors: { locationId: locationCheck.error }, error: locationCheck.error };
  }

  await db
    .update(merchantMembers)
    .set({ role, locationId: locationCheck.locationId })
    .where(eq(merchantMembers.id, id));

  await logAudit({
    merchantId: ctx.merchant.id,
    locationId: locationCheck.locationId ?? ctx.location.id,
    actorType: ctx.role,
    actorUserId: ctx.user.id,
    actorLabel: ctx.user.name,
    actorRole: ctx.role,
    action: "member.updated",
    entityType: "member",
    entityId: row.member.userId,
    summary: `Rôle mis à jour : ${row.userName} (${ROLE_LABELS[role]})`,
    metadata: { role, allLocations: locationCheck.locationId === null },
  });

  revalidatePath("/team");
  revalidatePath("/", "layout");
  return { ok: true, message: "Membre mis à jour." };
}

export async function removeMemberAction(formData: FormData): Promise<void> {
  const ctx = await requireOwner();
  const id = String(formData.get("id") ?? "");
  const rows = await db
    .select({ member: merchantMembers, userName: users.name })
    .from(merchantMembers)
    .innerJoin(users, eq(users.id, merchantMembers.userId))
    .where(and(eq(merchantMembers.id, id), eq(merchantMembers.merchantId, ctx.merchant.id)))
    .limit(1);
  const row = rows[0];
  if (!row || row.member.role === "owner") redirect("/team");

  await db
    .delete(merchantMembers)
    .where(and(eq(merchantMembers.id, id), eq(merchantMembers.merchantId, ctx.merchant.id)));

  // Delete the login account when it has no other workspace (cascades sessions and resets).
  const remaining = await db
    .select({ value: sql<number>`count(*)` })
    .from(merchantMembers)
    .where(eq(merchantMembers.userId, row.member.userId));
  if ((remaining[0]?.value ?? 0) === 0) {
    await db.delete(users).where(eq(users.id, row.member.userId));
  }

  await logAudit({
    merchantId: ctx.merchant.id,
    locationId: row.member.locationId ?? ctx.location.id,
    actorType: ctx.role,
    actorUserId: ctx.user.id,
    actorLabel: ctx.user.name,
    actorRole: ctx.role,
    action: "member.removed",
    entityType: "member",
    entityId: row.member.userId,
    summary: `Membre retiré : ${row.userName}`,
    metadata: { role: row.member.role },
  });

  revalidatePath("/team");
  revalidatePath("/", "layout");
  redirect("/team?flash=removed");
}
