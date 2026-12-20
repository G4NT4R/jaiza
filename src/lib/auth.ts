import "server-only";

import { and, asc, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  cashierDevices,
  locations,
  merchantMembers,
  merchants,
  programs,
  sessions,
  subscriptions,
  users,
  type CashierDevice,
  type Location,
  type Merchant,
  type Program,
  type Subscription,
  type User,
} from "@/db/schema";
import { COOKIE_CASHIER, COOKIE_SESSION } from "./constants";
import { hashToken, randomToken } from "./crypto";

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function isSubscriptionActive(
  sub: Subscription | null | undefined,
  now = Date.now(),
): sub is Subscription {
  return Boolean(sub && sub.status === "active" && sub.currentPeriodEnd > now);
}

export function isSecureRequest() {
  return process.env.NODE_ENV === "production";
}

/* ------------------------------------------------------------------ */
/* Merchant sessions                                                    */
/* ------------------------------------------------------------------ */

export async function createSession(userId: string): Promise<string> {
  const token = randomToken(32);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  await db.insert(sessions).values({
    id: hashToken(token),
    userId,
    expiresAt,
    createdAt: now,
  });
  const jar = await cookies();
  jar.set(COOKIE_SESSION, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(),
    path: "/",
    expires: new Date(expiresAt),
  });
  return token;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSION)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  jar.delete(COOKIE_SESSION);
}

export async function getSessionUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSION)?.value;
  if (!token) return null;
  const rows = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, Date.now())))
    .limit(1);
  return rows[0]?.user ?? null;
}

export type AuthContext = {
  user: User;
  merchant: Merchant;
  location: Location;
  program: Program;
  role: "owner" | "manager";
  subscription: Subscription | null;
  isPro: boolean;
  /** Accounts created before onboarding finished have no location yet. */
  needsOnboarding: boolean;
};

async function loadContextForUser(user: User): Promise<AuthContext | null> {
  const rows = await db
    .select({ merchant: merchants, role: merchantMembers.role })
    .from(merchantMembers)
    .innerJoin(merchants, eq(merchants.id, merchantMembers.merchantId))
    .where(eq(merchantMembers.userId, user.id))
    .limit(1);
  const membership = rows[0];
  if (!membership) return null;

  const locationRows = await db
    .select()
    .from(locations)
    .where(eq(locations.merchantId, membership.merchant.id))
    .orderBy(asc(locations.createdAt))
    .limit(1);
  const location = locationRows[0];
  if (!location) return null;

  const programRows = await db
    .select()
    .from(programs)
    .where(eq(programs.locationId, location.id))
    .limit(1);
  const program = programRows[0];
  if (!program) return null;

  const subRows = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.merchantId, membership.merchant.id))
    .limit(1);
  const subscription = subRows[0] ?? null;

  return {
    user,
    merchant: membership.merchant,
    location,
    program,
    role: membership.role,
    subscription,
    isPro: isSubscriptionActive(subscription),
    needsOnboarding: false,
  };
}

/** Returns the signed-in user and their merchant workspace, or null. */
export async function getAuthContext(): Promise<AuthContext | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return loadContextForUser(user);
}

/** Use in merchant app pages/layouts; redirects to login or onboarding. */
export async function requireMerchant(): Promise<AuthContext> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const ctx = await loadContextForUser(user);
  if (!ctx) redirect("/onboarding");
  return ctx;
}

export async function requireOwner(): Promise<AuthContext> {
  const ctx = await requireMerchant();
  if (ctx.role !== "owner") redirect("/dashboard");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Cashier device sessions                                              */
/* ------------------------------------------------------------------ */

export type CashierContext = {
  device: CashierDevice;
  location: Location;
  merchant: Merchant;
  program: Program;
};

export function readCashierTokenCookie(jar: Awaited<ReturnType<typeof cookies>>): string | undefined {
  return jar.get(COOKIE_CASHIER)?.value;
}

export async function getCashierContext(): Promise<CashierContext | null> {
  const jar = await cookies();
  const token = readCashierTokenCookie(jar);
  if (!token) return null;
  const rows = await db
    .select({ device: cashierDevices, location: locations, merchant: merchants, program: programs })
    .from(cashierDevices)
    .innerJoin(locations, eq(locations.id, cashierDevices.locationId))
    .innerJoin(merchants, eq(merchants.id, locations.merchantId))
    .innerJoin(programs, eq(programs.locationId, locations.id))
    .where(and(eq(cashierDevices.tokenHash, hashToken(token)), eq(cashierDevices.status, "active")))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  return { device: row.device, location: row.location, merchant: row.merchant, program: row.program };
}

/* ------------------------------------------------------------------ */
/* Unified terminal identity (owner session or cashier device)          */
/* ------------------------------------------------------------------ */

export type TerminalContext = {
  actorType: "owner" | "cashier";
  locationId: string;
  merchantId: string;
  merchant: Merchant;
  location: Location;
  program: Program;
  userId?: string;
  cashierDeviceId?: string;
};

/** Used by /api/cashier/* routes: the merchant owner or a claimed device. */
export async function getTerminalContext(): Promise<TerminalContext | null> {
  const owner = await getAuthContext();
  if (owner) {
    return {
      actorType: "owner",
      locationId: owner.location.id,
      merchantId: owner.merchant.id,
      merchant: owner.merchant,
      location: owner.location,
      program: owner.program,
      userId: owner.user.id,
    };
  }
  const cashier = await getCashierContext();
  if (cashier) {
    return {
      actorType: "cashier",
      locationId: cashier.location.id,
      merchantId: cashier.merchant.id,
      merchant: cashier.merchant,
      location: cashier.location,
      program: cashier.program,
      cashierDeviceId: cashier.device.id,
    };
  }
  return null;
}
