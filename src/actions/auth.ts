"use server";

import { and, eq, gt, isNull } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { passwordResets, sessions, users } from "@/db/schema";
import type { FormState } from "@/lib/action-state";
import { createSession, destroySession, getSessionUser, homeForUser } from "@/lib/auth";
import { hashPassword, hashToken, randomToken, verifyPassword } from "@/lib/crypto";
import { getDemoCredentials } from "@/lib/env";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RESET_TTL_MS = 30 * 60 * 1000;

function safeNext(value: FormDataEntryValue | null): string | null {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export async function signupAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fieldErrors: Record<string, string> = {};

  if (name.length < 2 || name.length > 80) {
    fieldErrors.name = "Indiquez votre prénom et votre nom (2 à 80 caractères).";
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    fieldErrors.email = "Entrez une adresse e-mail valide.";
  }
  if (password.length < 8) {
    fieldErrors.password = "8 caractères minimum.";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    fieldErrors.password = "Ajoutez au moins une lettre et un chiffre.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing[0]) {
    return { fieldErrors: { email: "Un compte existe déjà avec cet e-mail. Connectez-vous." } };
  }

  const userId = crypto.randomUUID();
  try {
    await db.insert(users).values({
      id: userId,
      email,
      name,
      passwordHash: hashPassword(password),
      createdAt: Date.now(),
    });
  } catch {
    return { fieldErrors: { email: "Un compte existe déjà avec cet e-mail. Connectez-vous." } };
  }
  await createSession(userId);
  redirect("/onboarding");
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  if (!email || !password) {
    return { error: "Entrez votre e-mail et votre mot de passe." };
  }
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "E-mail ou mot de passe incorrect." };
  }
  await createSession(user.id);
  redirect(next ?? (await homeForUser(user.id)));
}

/** One-click demo session for portfolio reviewers. Uses the seeded demo account. */
export async function loginDemoAction(): Promise<void> {
  const demo = getDemoCredentials();
  const rows = await db.select().from(users).where(eq(users.email, demo.email.toLowerCase())).limit(1);
  const user = rows[0];
  if (!user) {
    redirect("/login?demo=missing");
  }
  await createSession(user.id);
  redirect("/dashboard");
}

export async function requestPasswordResetAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { fieldErrors: { email: "Entrez une adresse e-mail valide." } };
  }
  const success: FormState = {
    ok: true,
    message: "C'est envoyé. Regardez votre boîte dans une minute.",
  };

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (!user) return success; // never reveal whether an account exists

  const rawToken = randomToken(32);
  await db.insert(passwordResets).values({
    id: hashToken(rawToken),
    userId: user.id,
    expiresAt: Date.now() + RESET_TTL_MS,
    usedAt: null,
    createdAt: Date.now(),
  });
  return {
    ...success,
    message:
      "C'est envoyé. Dans cette démo, aucun e-mail réel n'est expédié : utilisez le lien ci-dessous.",
    data: { resetPath: `/reset-password/${rawToken}` },
  };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const fieldErrors: Record<string, string> = {};
  if (password.length < 8) {
    fieldErrors.password = "8 caractères minimum.";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    fieldErrors.password = "Ajoutez au moins une lettre et un chiffre.";
  }
  if (password !== confirm) fieldErrors.confirm = "Les deux mots de passe ne correspondent pas.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const now = Date.now();
  const rows = await db
    .select()
    .from(passwordResets)
    .where(and(eq(passwordResets.id, hashToken(token)), isNull(passwordResets.usedAt), gt(passwordResets.expiresAt, now)))
    .limit(1);
  const reset = rows[0];
  if (!reset) {
    return { error: "Ce lien a expiré ou a déjà été utilisé. Demandez un nouveau lien." };
  }
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passwordHash: hashPassword(password) })
      .where(eq(users.id, reset.userId));
    await tx.update(passwordResets).set({ usedAt: now }).where(eq(passwordResets.id, reset.id));
    await tx.delete(sessions).where(eq(sessions.userId, reset.userId));
  });
  await createSession(reset.userId);
  redirect(await homeForUser(reset.userId));
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}

/** Utility for settings: returns current user or null (used by pages too). */
export async function currentUserIsSignedIn(): Promise<boolean> {
  return (await getSessionUser()) !== null;
}
