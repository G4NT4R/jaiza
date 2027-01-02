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
import { COOKIE_CASHIER, COOKIE_LOCATION, COOKIE_SESSION } from "./constants";
import { hashToken, randomToken } from "./crypto";

export type MemberRole = "owner" | "manager" | "cashier";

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
  role: MemberRole;
  membershipId: string;
  /** Locations this member is allowed to open, ordered by creation. */
  locations: Location[];
  /** True when the member sees every location of the merchant (owner, or manager without scope). */
  allLocations: boolean;
  subscription: Subscription | null;
  isPro: boolean;
  /** Accounts created before onboarding finished have no location yet. */
  needsOnboarding: boolean;
};

/** Landing page for each role after login / denied access. */
export function roleHome(role: MemberRole): string {
  return role === "cashier" ? "/scan" : "/dashboard";
}

/** Resolves the landing page for a user id (used after login to send cashiers to the terminal). */
export async function homeForUser(userId: string): Promise<string> {
  const rows = await db
    .select({ role: merchantMembers.role })
    .from(merchantMembers)
    .where(eq(merchantMembers.userId, userId))
    .limit(1);
  const role = rows[0]?.role;
  return role ? roleHome(role) : "/onboarding";
}

async function loadContextForUser(user: User): Promise<AuthContext | null> {
  const rows = await db
    .select({
      membershipId: merchantMembers.id,
      merchant: merchants,
      role: merchantMembers.role,
      scopedLocationId: merchantMembers.locationId,
    })
    .from(merchantMembers)
    .innerJoin(merchants, eq(merchants.id, merchantMembers.merchantId))
    .where(eq(merchantMembers.userId, user.id))
    .limit(1);
  const membership = rows[0];
  if (!membership) return null;

  const allLocations = await db
    .select()
    .from(locations)
    .where(eq(locations.merchantId, membership.merchant.id))
    .orderBy(asc(locations.createdAt));
  if (allLocations.length === 0) return null;

  // Scope: owners see every location; managers can be limited to one; cashiers always are.
  let accessible: Location[];
  if (membership.role === "owner") {
    accessible = allLocations;
  } else if (membership.role === "cashier") {
    accessible = allLocations.filter((l) => l.id === membership.scopedLocationId);
  } else {
    accessible = membership.scopedLocationId
      ? allLocations.filter((l) => l.id === membership.scopedLocationId)
      : allLocations;
  }
  if (accessible.length === 0) return null;

  const jar = await cookies();
  const requestedId = jar.get(COOKIE_LOCATION)?.value;
  const location =
    (requestedId ? accessible.find((l) => l.id === requestedId) : undefined) ?? accessible[0];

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
    membershipId: membership.membershipId,
    locations: accessible,
    allLocations:
      membership.role === "owner" ||
      (membership.role === "manager" && !membership.scopedLocationId),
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

/** Owner or manager only. Member cashiers are sent to their terminal. */
export async function requireManager(): Promise<AuthContext> {
  const ctx = await requireMerchant();
  if (ctx.role === "cashier") redirect("/scan");
  return ctx;
}

export async function requireOwner(): Promise<AuthContext> {
  const ctx = await requireMerchant();
  if (ctx.role !== "owner") redirect(roleHome(ctx.role));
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
  actorType: "owner" | "manager" | "cashier";
  locationId: string;
  merchantId: string;
  merchant: Merchant;
  location: Location;
  program: Program;
  userId?: string;
  /** Signed-in member id (owner/manager/cashier) when acting from a browser session. */
  actorUserId?: string;
  cashierDeviceId?: string;
};

/** Used by /api/cashier/* routes: a team member session or a claimed device. */
export async function getTerminalContext(): Promise<TerminalContext | null> {
  const member = await getAuthContext();
  if (member) {
    return {
      actorType: member.role,
      locationId: member.location.id,
      merchantId: member.merchant.id,
      merchant: member.merchant,
      location: member.location,
      program: member.program,
      userId: member.user.id,
      actorUserId: member.user.id,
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
