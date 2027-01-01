import "server-only";

import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  clients,
  consents,
  googleReviewInvitations,
  locations,
  merchants,
  programs,
  referrals,
  rewards,
  subscriptions,
  transactions,
  type Client,
  type Location,
  type Merchant,
  type Program,
  type Reward,
  type Transaction,
} from "@/db/schema";
import { isSubscriptionActive, type TerminalContext } from "./auth";
import {
  FREE_CLIENT_LIMIT,
  PRIVACY_VERSION,
  TERMS_VERSION,
} from "./constants";
import {
  encryptEmail,
  generateClientCode,
  hashEmail,
  hashToken,
  normalizeClientCode,
  randomToken,
} from "./crypto";
import { AppError } from "./errors";
import { dayKey, dayLabel, monthKey } from "./format";
import { normalizeGoogleReviewUrl } from "./google-review";
import {
  creditNote,
  evaluateCredit,
  isValidBirthday,
  nextTierInfo,
  referralRefereeNote,
  referralReferrerNote,
  tierForVisits,
  welcomeBonusNote,
  type Tier,
} from "./program-rules";
import { summarizeRewards, type RewardSummary, type RewardView } from "./reward-summary";

export { summarizeRewards };
export type { RewardSummary, RewardView };

/* ------------------------------------------------------------------ */
/* Reward helpers                                                       */
/* ------------------------------------------------------------------ */

function toRewardView(r: Reward): RewardView {
  return { id: r.id, title: r.title, description: r.description, cost: r.cost };
}

export async function listActiveRewards(locationId: string): Promise<RewardView[]> {
  const rows = await db
    .select()
    .from(rewards)
    .where(and(eq(rewards.locationId, locationId), eq(rewards.active, true)))
    .orderBy(asc(rewards.cost), asc(rewards.position), asc(rewards.createdAt));
  return rows.map(toRewardView);
}

export async function listAllRewards(locationId: string) {
  return db
    .select()
    .from(rewards)
    .where(eq(rewards.locationId, locationId))
    .orderBy(asc(rewards.position), asc(rewards.cost), asc(rewards.createdAt));
}

/* ------------------------------------------------------------------ */
/* Public program context (join page, card page)                        */
/* ------------------------------------------------------------------ */

export type PublicProgram = {
  merchant: Merchant;
  location: Location;
  program: Program;
  rewards: RewardView[];
  isPro: boolean;
};

async function isMerchantPro(merchantId: string) {
  const rows = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.merchantId, merchantId))
    .limit(1);
  return isSubscriptionActive(rows[0] ?? null);
}

export async function getPublicProgramBySlug(slug: string): Promise<PublicProgram | null> {
  const rows = await db
    .select({ merchant: merchants, location: locations, program: programs })
    .from(merchants)
    .innerJoin(locations, eq(locations.merchantId, merchants.id))
    .innerJoin(programs, eq(programs.locationId, locations.id))
    .where(eq(merchants.slug, slug))
    .orderBy(asc(locations.createdAt))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  const [rewardRows, isPro] = await Promise.all([
    listActiveRewards(row.location.id),
    isMerchantPro(row.merchant.id),
  ]);
  return { ...row, rewards: rewardRows, isPro };
}

/* ------------------------------------------------------------------ */
/* Client snapshots                                                     */
/* ------------------------------------------------------------------ */

export type TierProgress = { tier: Exclude<Tier, "bronze">; remaining: number };

export type ClientSnapshot = {
  id: string;
  code: string;
  balance: number;
  visitsCount: number;
  createdAt: number;
  lastVisitAt: number | null;
  tier: Tier;
  nextTier: TierProgress | null;
  birthdayMonth: number | null;
  birthdayDay: number | null;
  summary: RewardSummary;
};

function toSnapshot(client: Client, rewardList: RewardView[], program: Program): ClientSnapshot {
  return {
    id: client.id,
    code: client.code,
    balance: client.balance,
    visitsCount: client.visitsCount,
    createdAt: client.createdAt,
    lastVisitAt: client.lastVisitAt,
    tier: tierForVisits(program, client.visitsCount),
    nextTier: nextTierInfo(program, client.visitsCount),
    birthdayMonth: client.birthdayMonth,
    birthdayDay: client.birthdayDay,
    summary: summarizeRewards(client.balance, rewardList),
  };
}

async function snapshotForLocation(
  locationId: string,
  client: Client,
  program?: Program,
): Promise<ClientSnapshot> {
  const [rewardList, programRow] = await Promise.all([
    listActiveRewards(locationId),
    program ? Promise.resolve(program) : getProgramForLocation(locationId),
  ]);
  return toSnapshot(client, rewardList, programRow);
}

async function getProgramForLocation(locationId: string): Promise<Program> {
  const rows = await db
    .select()
    .from(programs)
    .where(eq(programs.locationId, locationId))
    .limit(1);
  if (!rows[0]) throw new AppError("not_found", 404);
  return rows[0];
}

function isUniqueViolation(error: unknown): boolean {
  const e = error as { code?: string; message?: string };
  const text = `${e?.code ?? ""} ${e?.message ?? ""}`;
  return /UNIQUE|SQLITE_CONSTRAINT/i.test(text);
}

/* ------------------------------------------------------------------ */
/* Join flow (public)                                                   */
/* ------------------------------------------------------------------ */

export type JoinInput = {
  slug: string;
  email?: string | null;
  firstName?: string | null;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  marketingOptIn?: boolean;
  birthdayMonth?: number | null;
  birthdayDay?: number | null;
  /** Optional referral code from the share link (?ref=C-XXXXXX). */
  referralCode?: string | null;
};

export type JoinResult = {
  token: string;
  code: string;
  existed: boolean;
  merchantName: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

class CodeCollision extends Error {}

/**
 * Creates a client card (or restores it when the email already has one).
 * The 30-client free gate is enforced here, server-side, for new cards only.
 */
export async function joinClient(input: JoinInput): Promise<JoinResult> {
  const context = await getPublicProgramBySlug(input.slug);
  if (!context) throw new AppError("not_found", 404);
  if (input.termsAccepted !== true || input.privacyAccepted !== true) {
    throw new AppError("consent_required", 400);
  }

  let email: string | null = null;
  if (context.program.collectEmail && input.email && input.email.trim().length > 0) {
    email = input.email.trim().toLowerCase();
    if (email.length > 254 || !EMAIL_RE.test(email)) throw new AppError("invalid_email", 400);
  }
  const emailHash = email ? hashEmail(email) : null;
  const emailCiphertext = email ? encryptEmail(email) : null;
  const marketingOptIn = Boolean(input.marketingOptIn);
  const now = Date.now();

  // Optional first name, only used to personalise the client's own messages.
  let firstName: string | null = null;
  if (input.firstName && input.firstName.trim().length > 0) {
    const value = input.firstName.trim().replace(/\s+/g, " ");
    if (value.length > 60) {
      throw new AppError("invalid_input", 400, "Le prénom doit faire 60 caractères maximum.");
    }
    firstName = value;
  }

  // Birthday is optional, but when given the day and month must form a real date.
  let birthdayMonth: number | null = null;
  let birthdayDay: number | null = null;
  const rawMonth = input.birthdayMonth;
  const rawDay = input.birthdayDay;
  if (rawMonth != null || rawDay != null) {
    if (
      typeof rawMonth !== "number" ||
      typeof rawDay !== "number" ||
      !isValidBirthday(rawMonth, rawDay)
    ) {
      throw new AppError(
        "invalid_birthday",
        400,
        "Renseignez un jour et un mois d'anniversaire valides.",
      );
    }
    birthdayMonth = rawMonth;
    birthdayDay = rawDay;
  }

  const restore = async (existing: Client): Promise<JoinResult> => {
    const token = randomToken(24);
    await db.transaction(async (tx) => {
      await tx
        .update(clients)
        .set({
          cardTokenHash: hashToken(token),
          ...(firstName ? { firstName } : {}),
          ...(birthdayMonth !== null ? { birthdayMonth, birthdayDay } : {}),
        })
        .where(eq(clients.id, existing.id));
      await tx.insert(consents).values({
        id: crypto.randomUUID(),
        clientId: existing.id,
        termsVersion: TERMS_VERSION,
        privacyVersion: PRIVACY_VERSION,
        marketingOptIn,
        createdAt: now,
      });
    });
    return {
      token,
      code: existing.code,
      existed: true,
      merchantName: context.merchant.name,
    };
  };

  // One card per email per location: bring the existing card back instead of duplicating it.
  if (emailHash) {
    const existingRows = await db
      .select()
      .from(clients)
      .where(and(eq(clients.locationId, context.location.id), eq(clients.emailHash, emailHash)))
      .limit(1);
    if (existingRows[0]) return restore(existingRows[0]);
  }

  // The free plan stops at 30 active cards.
  if (!context.isPro) {
    const countRows = await db
      .select({ value: sql<number>`count(*)` })
      .from(clients)
      .where(eq(clients.locationId, context.location.id));
    if ((countRows[0]?.value ?? 0) >= FREE_CLIENT_LIMIT) {
      throw new AppError("free_limit_reached", 409);
    }
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateClientCode();
    const token = randomToken(24);
    const tokenHash = hashToken(token);
    try {
      const created = await db.transaction(async (tx) => {
        // Re-check the gate inside the write transaction to make concurrent joins safe.
        if (!context.isPro) {
          const countRows = await tx
            .select({ value: sql<number>`count(*)` })
            .from(clients)
            .where(eq(clients.locationId, context.location.id));
          if ((countRows[0]?.value ?? 0) >= FREE_CLIENT_LIMIT) {
            throw new AppError("free_limit_reached", 409);
          }
        }
        const duplicate = await tx
          .select({ id: clients.id })
          .from(clients)
          .where(and(eq(clients.locationId, context.location.id), eq(clients.code, code)))
          .limit(1);
        if (duplicate.length > 0) throw new CodeCollision();

        const id = crypto.randomUUID();
        const welcomeBonus = Math.max(0, context.program.welcomeBonus);
        await tx.insert(clients).values({
          id,
          locationId: context.location.id,
          code,
          firstName,
          emailHash,
          emailCiphertext,
          cardTokenHash: tokenHash,
          balance: welcomeBonus,
          visitsCount: 0,
          birthdayMonth,
          birthdayDay,
          createdAt: now,
          lastVisitAt: null,
        });
        await tx.insert(consents).values({
          id: crypto.randomUUID(),
          clientId: id,
          termsVersion: TERMS_VERSION,
          privacyVersion: PRIVACY_VERSION,
          marketingOptIn,
          createdAt: now,
        });
        if (welcomeBonus > 0) {
          await tx.insert(transactions).values({
            id: crypto.randomUUID(),
            locationId: context.location.id,
            clientId: id,
            type: "adjust",
            amount: welcomeBonus,
            balanceAfter: welcomeBonus,
            rewardId: null,
            note: welcomeBonusNote(context.program, welcomeBonus),
            reference: `welcome:${id}`,
            actorType: "owner",
            cashierDeviceId: null,
            createdAt: now,
          });
        }

        // Referral: sign-up only records a PENDING referral. Both bonuses are
        // credited later, on the filleul's first cashier-credited visit. Restores
        // (existing email) never reach this block, and a referrer must be an
        // existing client of the same location (so a client can never refer themselves).
        if (context.program.referralEnabled && input.referralCode) {
          const normalized = normalizeClientCode(input.referralCode);
          if (normalized.length >= 4) {
            const referrerRows = await tx
              .select()
              .from(clients)
              .where(
                and(eq(clients.locationId, context.location.id), eq(clients.code, normalized)),
              )
              .limit(1);
            const referrer = referrerRows[0];
            if (referrer && referrer.id !== id) {
              // The cap only counts already-validated filleuls, never pending signups.
              const cap = Math.max(0, context.program.referralCap);
              let underCap = true;
              if (cap > 0) {
                const countRows = await tx
                  .select({ value: sql<number>`count(*)` })
                  .from(referrals)
                  .where(
                    and(
                      eq(referrals.referrerClientId, referrer.id),
                      eq(referrals.status, "validated"),
                    ),
                  );
                underCap = (countRows[0]?.value ?? 0) < cap;
              }
              const referrerBonus = Math.max(0, context.program.referralReferrerBonus);
              const refereeBonus = Math.max(0, context.program.referralRefereeBonus);
              if (underCap && (referrerBonus > 0 || refereeBonus > 0)) {
                await tx.insert(referrals).values({
                  id: crypto.randomUUID(),
                  locationId: context.location.id,
                  referrerClientId: referrer.id,
                  refereeClientId: id,
                  referrerBonus,
                  refereeBonus,
                  status: "pending",
                  validatedAt: null,
                  createdAt: now,
                });
              }
            }
          }
        }
        return { id };
      });
      void created;
      return { token, code, existed: false, merchantName: context.merchant.name };
    } catch (error) {
      if (error instanceof CodeCollision) continue;
      if (isUniqueViolation(error) && emailHash) {
        const existingRows = await db
          .select()
          .from(clients)
          .where(and(eq(clients.locationId, context.location.id), eq(clients.emailHash, emailHash)))
          .limit(1);
        if (existingRows[0]) return restore(existingRows[0]);
      }
      throw error;
    }
  }
  throw new AppError("invalid_input", 500, "Impossible de générer un code de carte. Réessayez.");
}

/* ------------------------------------------------------------------ */
/* Public card page                                                     */
/* ------------------------------------------------------------------ */

export type PublicCardReferral = {
  referrerBonus: number;
  refereeBonus: number;
  cap: number;
  /** Referrer code when this client signed up with a referral link. */
  referrerCode: string | null;
  /** Number of validated filleuls (first visit credited) through this client's code. */
  filleulCount: number;
  /** Number of invited filleuls still waiting for their first visit. */
  pendingCount: number;
  /** Total referral bonus already credited to this client as a referrer. */
  bonusEarned: number;
};

export type PublicCard = {
  code: string;
  balance: number;
  visitsCount: number;
  createdAt: number;
  lastVisitAt: number | null;
  tier: Tier;
  nextTier: TierProgress | null;
  merchant: Merchant;
  location: Location;
  program: Program;
  rewards: RewardSummary;
  /** Only exposed when the merchant enabled Google reviews with a valid listing URL. */
  googleReview: { url: string; invitedThisPeriod: boolean } | null;
  /** Only exposed while the merchant enabled the referral option. */
  referral: PublicCardReferral | null;
};

export async function getPublicCardByToken(token: string): Promise<PublicCard | null> {
  if (!token || token.length < 16) return null;
  const rows = await db
    .select({ client: clients, merchant: merchants, location: locations, program: programs })
    .from(clients)
    .innerJoin(locations, eq(locations.id, clients.locationId))
    .innerJoin(merchants, eq(merchants.id, locations.merchantId))
    .innerJoin(programs, eq(programs.locationId, locations.id))
    .where(eq(clients.cardTokenHash, hashToken(token)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  const activeRewards = await listActiveRewards(row.location.id);

  let googleReview: PublicCard["googleReview"] = null;
  if (row.merchant.googleReviewsEnabled) {
    const reviewUrl = normalizeGoogleReviewUrl(row.merchant.googleReviewsUrl ?? "");
    if (reviewUrl) {
      const periodKey = monthKey(Date.now(), row.location.timezone);
      const invitations = await db
        .select({ id: googleReviewInvitations.id })
        .from(googleReviewInvitations)
        .where(
          and(
            eq(googleReviewInvitations.clientId, row.client.id),
            eq(googleReviewInvitations.periodKey, periodKey),
          ),
        )
        .limit(1);
      googleReview = { url: reviewUrl, invitedThisPeriod: Boolean(invitations[0]) };
    }
  }

  let referral: PublicCard["referral"] = null;
  if (
    row.program.referralEnabled &&
    (row.program.referralReferrerBonus > 0 || row.program.referralRefereeBonus > 0)
  ) {
    const [referrerReferralRows, invitedRows] = await Promise.all([
      db
        .select({
          status: referrals.status,
          bonus: referrals.referrerBonus,
        })
        .from(referrals)
        .where(
          and(
            eq(referrals.locationId, row.location.id),
            eq(referrals.referrerClientId, row.client.id),
          ),
        ),
      db
        .select({ code: clients.code })
        .from(referrals)
        .innerJoin(clients, eq(clients.id, referrals.referrerClientId))
        .where(eq(referrals.refereeClientId, row.client.id))
        .limit(1),
    ]);
    const validated = referrerReferralRows.filter((r) => r.status === "validated");
    referral = {
      referrerBonus: row.program.referralReferrerBonus,
      refereeBonus: row.program.referralRefereeBonus,
      cap: row.program.referralCap,
      referrerCode: invitedRows[0]?.code ?? null,
      filleulCount: validated.length,
      pendingCount: referrerReferralRows.length - validated.length,
      bonusEarned: validated.reduce((sum, r) => sum + r.bonus, 0),
    };
  }

  return {
    code: row.client.code,
    balance: row.client.balance,
    visitsCount: row.client.visitsCount,
    createdAt: row.client.createdAt,
    lastVisitAt: row.client.lastVisitAt,
    tier: tierForVisits(row.program, row.client.visitsCount),
    nextTier: nextTierInfo(row.program, row.client.visitsCount),
    merchant: row.merchant,
    location: row.location,
    program: row.program,
    rewards: summarizeRewards(row.client.balance, activeRewards),
    googleReview,
    referral,
  };
}

/* ------------------------------------------------------------------ */
/* Cashier operations                                                   */
/* ------------------------------------------------------------------ */

export type CashierLookup = ClientSnapshot & {
  program: Program;
  merchantName: string;
  locationName: string;
};

export type ShortCodeMatch = { code: string; balance: number };

export type CashierLookupResult = {
  /** Resolved card when the input identifies exactly one client. */
  client: CashierLookup | null;
  /** Candidate cards when a short code matches several clients. */
  matches: ShortCodeMatch[];
};

function actorFields(ctx: TerminalContext) {
  return {
    actorType: ctx.actorType,
    cashierDeviceId: ctx.actorType === "cashier" ? (ctx.cashierDeviceId ?? null) : null,
  };
}

async function findClientByCode(locationId: string, rawCode: string): Promise<Client> {
  const code = normalizeClientCode(rawCode);
  if (code.length < 4) throw new AppError("client_not_found", 404);
  const rows = await db
    .select()
    .from(clients)
    .where(and(eq(clients.locationId, locationId), eq(clients.code, code)))
    .limit(1);
  if (!rows[0]) throw new AppError("client_not_found", 404);
  return rows[0];
}

async function cashierLookup(ctx: TerminalContext, client: Client): Promise<CashierLookup> {
  const snapshot = await snapshotForLocation(ctx.locationId, client, ctx.program);
  return {
    ...snapshot,
    program: ctx.program,
    merchantName: ctx.merchant.name,
    locationName: ctx.location.name,
  };
}

/**
 * Looks up a card by its full code (C-XXXXXX) or by a short code suffix
 * (3–5 characters, matched anywhere in the 6-character code). A short code
 * shared by several cards returns the candidates instead of guessing.
 */
export async function lookupClient(
  ctx: TerminalContext,
  rawCode: string,
): Promise<CashierLookupResult> {
  const normalized = normalizeClientCode(rawCode);
  const suffix = normalized.slice(2);
  if (suffix.length < 3) throw new AppError("client_not_found", 404);

  if (suffix.length >= 6) {
    const client = await findClientByCode(ctx.locationId, rawCode);
    return { client: await cashierLookup(ctx, client), matches: [] };
  }

  // `suffix` only contains A-Z0-9 after normalization, so it is safe in LIKE.
  const rows = await db
    .select()
    .from(clients)
    .where(
      and(
        eq(clients.locationId, ctx.locationId),
        sql`${clients.code} LIKE ${`%${suffix}%`}`,
      ),
    )
    .orderBy(desc(clients.lastVisitAt), desc(clients.createdAt))
    .limit(6);

  if (rows.length === 0) throw new AppError("client_not_found", 404);
  if (rows.length === 1) {
    return { client: await cashierLookup(ctx, rows[0]), matches: [] };
  }
  return {
    client: null,
    matches: rows.map((row) => ({ code: row.code, balance: row.balance })),
  };
}

function cleanReference(reference: unknown): string {
  if (typeof reference !== "string") return crypto.randomUUID();
  const ref = reference.trim();
  if (ref.length === 0) return crypto.randomUUID();
  if (ref.length > 100 || !/^[A-Za-z0-9._:-]+$/.test(ref)) {
    throw new AppError("invalid_reference", 400);
  }
  return ref;
}

export type MutationResult = {
  status: "credited" | "redeemed" | "adjusted" | "undone" | "duplicate";
  snapshot: ClientSnapshot;
  transactionId: string;
  amount: number;
  note: string | null;
};

async function existingTransaction(locationId: string, reference: string) {
  const rows = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.locationId, locationId), eq(transactions.reference, reference)))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Adds one visit's worth of stamps/points. Idempotent on (location, reference):
 * retries — including offline sync replays — never double-count a visit.
 */
export async function creditClient(
  ctx: TerminalContext,
  rawCode: string,
  rawReference?: unknown,
): Promise<MutationResult> {
  const reference = cleanReference(rawReference);
  const client = await findClientByCode(ctx.locationId, rawCode);

  const duplicateResult = async (existing: Transaction): Promise<MutationResult> => {
    if (existing.clientId !== client.id) throw new AppError("reference_conflict", 409);
    const freshRows = await db.select().from(clients).where(eq(clients.id, client.id)).limit(1);
    const fresh = freshRows[0] ?? client;
    return {
      status: "duplicate",
      snapshot: await snapshotForLocation(ctx.locationId, fresh, ctx.program),
      transactionId: existing.id,
      amount: existing.amount,
      note: existing.note,
    };
  };

  const existing = await existingTransaction(ctx.locationId, reference);
  if (existing) return duplicateResult(existing);

  // Welcome/birthday bonuses, happy hour ×2 and the visit tier are all resolved here.
  const now = Date.now();
  const evaluation = evaluateCredit({
    program: ctx.program,
    visitsCount: client.visitsCount,
    birthdayMonth: client.birthdayMonth,
    birthdayDay: client.birthdayDay,
    birthdayBonusYear: client.birthdayBonusYear,
    now,
    timeZone: ctx.location.timezone,
  });
  const amount = evaluation.total;
  const note = creditNote(ctx.program, evaluation);

  try {
    const updated = await db.transaction(async (tx) => {
      const rows = await tx
        .update(clients)
        .set({
          balance: sql`${clients.balance} + ${amount}`,
          visitsCount: sql`${clients.visitsCount} + 1`,
          lastVisitAt: now,
          ...(evaluation.birthdayApplied ? { birthdayBonusYear: evaluation.local.year } : {}),
        })
        .where(eq(clients.id, client.id))
        .returning();
      const row = rows[0];
      if (!row) throw new AppError("client_not_found", 404);
      const txId = crypto.randomUUID();
      await tx.insert(transactions).values({
        id: txId,
        locationId: ctx.locationId,
        clientId: client.id,
        type: "credit",
        amount,
        balanceAfter: row.balance,
        rewardId: null,
        note,
        reference,
        ...actorFields(ctx),
        createdAt: now,
      });

      // Referral validation: the filleul's first cashier-credited visit triggers
      // both bonuses (if the option is still enabled and the referrer is under cap).
      let finalClientRow = row;
      if (row.visitsCount === 1 && ctx.program.referralEnabled) {
        const pendingRows = await tx
          .select()
          .from(referrals)
          .where(
            and(
              eq(referrals.locationId, ctx.locationId),
              eq(referrals.refereeClientId, client.id),
              eq(referrals.status, "pending"),
            ),
          )
          .limit(1);
        const pending = pendingRows[0];
        if (pending) {
          const referrerBonus = Math.max(0, ctx.program.referralReferrerBonus);
          const refereeBonus = Math.max(0, ctx.program.referralRefereeBonus);
          if (referrerBonus > 0 || refereeBonus > 0) {
            const referrerRows = await tx
              .select()
              .from(clients)
              .where(
                and(
                  eq(clients.locationId, ctx.locationId),
                  eq(clients.id, pending.referrerClientId),
                ),
              )
              .limit(1);
            const referrer = referrerRows[0];
            if (referrer && referrer.id !== client.id) {
              const cap = Math.max(0, ctx.program.referralCap);
              let underCap = true;
              if (cap > 0) {
                const countRows = await tx
                  .select({ value: sql<number>`count(*)` })
                  .from(referrals)
                  .where(
                    and(
                      eq(referrals.referrerClientId, referrer.id),
                      eq(referrals.status, "validated"),
                    ),
                  );
                underCap = (countRows[0]?.value ?? 0) < cap;
              }
              if (underCap) {
                const validated = await tx
                  .update(referrals)
                  .set({
                    status: "validated",
                    validatedAt: now,
                    referrerBonus,
                    refereeBonus,
                  })
                  .where(and(eq(referrals.id, pending.id), eq(referrals.status, "pending")))
                  .returning({ id: referrals.id });
                if (validated[0]) {
                  if (refereeBonus > 0) {
                    const updatedReferee = await tx
                      .update(clients)
                      .set({ balance: sql`${clients.balance} + ${refereeBonus}` })
                      .where(eq(clients.id, client.id))
                      .returning();
                    finalClientRow = updatedReferee[0] ?? finalClientRow;
                    await tx.insert(transactions).values({
                      id: crypto.randomUUID(),
                      locationId: ctx.locationId,
                      clientId: client.id,
                      type: "adjust",
                      amount: refereeBonus,
                      balanceAfter: finalClientRow.balance,
                      rewardId: null,
                      note: referralRefereeNote(ctx.program, refereeBonus, referrer.code),
                      reference: `referral:referee:${client.id}`,
                      ...actorFields(ctx),
                      createdAt: now,
                    });
                  }
                  if (referrerBonus > 0) {
                    const updatedReferrer = await tx
                      .update(clients)
                      .set({ balance: sql`${clients.balance} + ${referrerBonus}` })
                      .where(eq(clients.id, referrer.id))
                      .returning();
                    const referrerRow = updatedReferrer[0];
                    if (referrerRow) {
                      await tx.insert(transactions).values({
                        id: crypto.randomUUID(),
                        locationId: ctx.locationId,
                        clientId: referrer.id,
                        type: "adjust",
                        amount: referrerBonus,
                        balanceAfter: referrerRow.balance,
                        rewardId: null,
                        note: referralReferrerNote(ctx.program, referrerBonus, client.code),
                        reference: `referral:referrer:${client.id}`,
                        ...actorFields(ctx),
                        createdAt: now,
                      });
                    }
                  }
                }
              }
            }
          }
        }
      }
      return { row: finalClientRow, txId };
    });
    return {
      status: "credited",
      snapshot: await snapshotForLocation(ctx.locationId, updated.row, ctx.program),
      transactionId: updated.txId,
      amount,
      note,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      const raced = await existingTransaction(ctx.locationId, reference);
      if (raced) return duplicateResult(raced);
    }
    throw error;
  }
}

/**
 * Redeems an active reward. Requires a connection (balance is checked server-side)
 * and is idempotent on (location, reference).
 */
export async function redeemClient(
  ctx: TerminalContext,
  rawCode: string,
  rewardId: string,
  rawReference?: unknown,
): Promise<MutationResult> {
  const reference = cleanReference(rawReference);
  const client = await findClientByCode(ctx.locationId, rawCode);

  const duplicateResult = async (existing: Transaction): Promise<MutationResult> => {
    if (existing.clientId !== client.id) throw new AppError("reference_conflict", 409);
    const freshRows = await db.select().from(clients).where(eq(clients.id, client.id)).limit(1);
    return {
      status: "duplicate",
      snapshot: await snapshotForLocation(ctx.locationId, freshRows[0] ?? client, ctx.program),
      transactionId: existing.id,
      amount: existing.amount,
      note: existing.note,
    };
  };

  const existing = await existingTransaction(ctx.locationId, reference);
  if (existing) return duplicateResult(existing);

  const rewardRows = await db
    .select()
    .from(rewards)
    .where(and(eq(rewards.id, rewardId), eq(rewards.locationId, ctx.locationId)))
    .limit(1);
  const reward = rewardRows[0];
  if (!reward) throw new AppError("reward_not_found", 404);
  if (!reward.active) throw new AppError("reward_inactive", 409);

  const now = Date.now();
  try {
    const updated = await db.transaction(async (tx) => {
      // Atomic conditional decrement: two simultaneous redemptions cannot spend the same balance.
      const rows = await tx
        .update(clients)
        .set({ balance: sql`${clients.balance} - ${reward.cost}` })
        .where(and(eq(clients.id, client.id), gte(clients.balance, reward.cost)))
        .returning();
      const row = rows[0];
      if (!row) throw new AppError("insufficient_balance", 409);
      const txId = crypto.randomUUID();
      await tx.insert(transactions).values({
        id: txId,
        locationId: ctx.locationId,
        clientId: client.id,
        type: "redeem",
        amount: -reward.cost,
        balanceAfter: row.balance,
        rewardId: reward.id,
        note: reward.title,
        reference,
        ...actorFields(ctx),
        createdAt: now,
      });
      return { row, txId };
    });
    return {
      status: "redeemed",
      snapshot: await snapshotForLocation(ctx.locationId, updated.row, ctx.program),
      transactionId: updated.txId,
      amount: -reward.cost,
      note: reward.title,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      const raced = await existingTransaction(ctx.locationId, reference);
      if (raced) return duplicateResult(raced);
    }
    throw error;
  }
}

/** Manual correction by the owner (from the client detail screen). */
export async function adjustClient(
  ctx: TerminalContext,
  rawCode: string,
  delta: number,
  reason: string,
): Promise<MutationResult> {
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 10_000) {
    throw new AppError("invalid_amount", 400);
  }
  const cleanReason = reason.trim();
  if (cleanReason.length < 2 || cleanReason.length > 120) {
    throw new AppError("invalid_reason", 400);
  }
  const client = await findClientByCode(ctx.locationId, rawCode);
  const now = Date.now();
  const reference = `adjust:${crypto.randomUUID()}`;
  const note = `Ajustement manuel · ${cleanReason}`;
  try {
    const updated = await db.transaction(async (tx) => {
      const rows = await tx
        .update(clients)
        .set({ balance: sql`${clients.balance} + ${delta}` })
        .where(and(eq(clients.id, client.id), sql`${clients.balance} + ${delta} >= 0`))
        .returning();
      const row = rows[0];
      if (!row) throw new AppError("insufficient_balance", 409);
      const txId = crypto.randomUUID();
      await tx.insert(transactions).values({
        id: txId,
        locationId: ctx.locationId,
        clientId: client.id,
        type: "adjust",
        amount: delta,
        balanceAfter: row.balance,
        rewardId: null,
        note,
        reference,
        ...actorFields(ctx),
        createdAt: now,
      });
      return { row, txId };
    });
    return {
      status: "adjusted",
      snapshot: await snapshotForLocation(ctx.locationId, updated.row, ctx.program),
      transactionId: updated.txId,
      amount: delta,
      note,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      // Extremely unlikely (UUID reference); surface as generic failure.
      throw new AppError("invalid_input", 500);
    }
    throw error;
  }
}

/** Window during which a counter can undo the last credited visit. */
export const UNDO_WINDOW_MS = 30_000;
const UNDO_NOTE = "Annulation du dernier tampon";

/**
 * Reverses the latest credited visit of a card, within 30 seconds and only from
 * the terminal (owner or cashier device) that recorded it. Refuses if any newer
 * operation exists on the card or if the visit validated a referral, and logs a
 * compensating negative adjustment so the ledger keeps the full trail.
 */
export async function undoLastCredit(
  ctx: TerminalContext,
  rawCode: string,
  rawTransactionId: unknown,
): Promise<MutationResult> {
  const transactionId = typeof rawTransactionId === "string" ? rawTransactionId.trim() : "";
  if (!transactionId) throw new AppError("undo_unavailable", 409);
  const client = await findClientByCode(ctx.locationId, rawCode);
  const rows = await db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.id, transactionId),
        eq(transactions.locationId, ctx.locationId),
        eq(transactions.clientId, client.id),
        eq(transactions.type, "credit"),
      ),
    )
    .limit(1);
  const original = rows[0];
  if (!original) throw new AppError("undo_unavailable", 409);

  const sameActor =
    ctx.actorType === "cashier"
      ? original.actorType === "cashier" && original.cashierDeviceId === ctx.cashierDeviceId
      : original.actorType === "owner";
  if (!sameActor) throw new AppError("undo_unavailable", 409);

  const now = Date.now();
  if (now - original.createdAt > UNDO_WINDOW_MS) throw new AppError("undo_expired", 409);

  const undoReference = `undo:${original.id}`;
  const duplicateUndo = async (existing: Transaction): Promise<MutationResult> => {
    const freshRows = await db.select().from(clients).where(eq(clients.id, client.id)).limit(1);
    return {
      status: "duplicate",
      snapshot: await snapshotForLocation(ctx.locationId, freshRows[0] ?? client, ctx.program),
      transactionId: existing.id,
      amount: existing.amount,
      note: existing.note,
    };
  };
  const existingUndo = await existingTransaction(ctx.locationId, undoReference);
  if (existingUndo) return duplicateUndo(existingUndo);

  // Only the most recent operation of the card may be undone.
  const laterRows = await db
    .select({ id: transactions.id })
    .from(transactions)
    .where(
      and(
        eq(transactions.locationId, ctx.locationId),
        eq(transactions.clientId, client.id),
        gte(transactions.createdAt, original.createdAt),
      ),
    );
  if (laterRows.some((row) => row.id !== original.id)) {
    throw new AppError("undo_unavailable", 409);
  }

  // A first-visit credit may have validated a referral and credited both bonuses.
  const referralRows = await db
    .select({ id: referrals.id, validatedAt: referrals.validatedAt })
    .from(referrals)
    .where(
      and(
        eq(referrals.locationId, ctx.locationId),
        eq(referrals.refereeClientId, client.id),
        eq(referrals.status, "validated"),
      ),
    );
  if (referralRows.some((row) => row.validatedAt === original.createdAt)) {
    throw new AppError("undo_unavailable", 409);
  }

  const previousCredits = await db
    .select({ id: transactions.id, createdAt: transactions.createdAt })
    .from(transactions)
    .where(
      and(
        eq(transactions.locationId, ctx.locationId),
        eq(transactions.clientId, client.id),
        eq(transactions.type, "credit"),
      ),
    )
    .orderBy(desc(transactions.createdAt));
  const previousVisitAt =
    previousCredits.find((row) => row.id !== original.id)?.createdAt ?? null;
  // The birthday bonus (if granted by this visit) becomes claimable again.
  const revertBirthday =
    typeof original.note === "string" && original.note.includes("anniversaire");

  try {
    const updated = await db.transaction(async (tx) => {
      const updatedRows = await tx
        .update(clients)
        .set({
          balance: sql`${clients.balance} - ${original.amount}`,
          visitsCount: sql`${clients.visitsCount} - 1`,
          lastVisitAt: previousVisitAt,
          ...(revertBirthday ? { birthdayBonusYear: null } : {}),
        })
        .where(
          and(
            eq(clients.id, client.id),
            gte(clients.balance, original.amount),
            gte(clients.visitsCount, 1),
          ),
        )
        .returning();
      const row = updatedRows[0];
      if (!row) throw new AppError("undo_unavailable", 409);
      const txId = crypto.randomUUID();
      await tx.insert(transactions).values({
        id: txId,
        locationId: ctx.locationId,
        clientId: client.id,
        type: "adjust",
        amount: -original.amount,
        balanceAfter: row.balance,
        rewardId: null,
        note: UNDO_NOTE,
        reference: undoReference,
        ...actorFields(ctx),
        createdAt: now,
      });
      return { row, txId };
    });
    return {
      status: "undone",
      snapshot: await snapshotForLocation(ctx.locationId, updated.row, ctx.program),
      transactionId: updated.txId,
      amount: -original.amount,
      note: UNDO_NOTE,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      const raced = await existingTransaction(ctx.locationId, undoReference);
      if (raced) return duplicateUndo(raced);
    }
    throw error;
  }
}

export type DayStats = { visits: number; rewards: number };

/** Visits credited (minus undone ones) and rewards redeemed on the location's current day. */
export async function getCashierDayStats(
  locationId: string,
  timeZone: string,
  now = Date.now(),
): Promise<DayStats> {
  const today = dayKey(now, timeZone);
  const since = now - 2 * 24 * 60 * 60 * 1000;
  const rows = await db
    .select({
      id: transactions.id,
      type: transactions.type,
      reference: transactions.reference,
      createdAt: transactions.createdAt,
    })
    .from(transactions)
    .where(and(eq(transactions.locationId, locationId), gte(transactions.createdAt, since)));
  const dayRows = rows.filter((row) => dayKey(row.createdAt, timeZone) === today);
  const undoneCreditIds = new Set(
    dayRows
      .filter((row) => row.type === "adjust" && row.reference.startsWith("undo:"))
      .map((row) => row.reference.slice(5)),
  );
  return {
    visits: dayRows.filter((row) => row.type === "credit" && !undoneCreditIds.has(row.id)).length,
    rewards: dayRows.filter((row) => row.type === "redeem").length,
  };
}

/* ------------------------------------------------------------------ */
/* Merchant reads                                                       */
/* ------------------------------------------------------------------ */

export async function listClientsForLocation(locationId: string, query?: string) {
  const q = (query ?? "").trim().toUpperCase();
  const [rewardList, program] = await Promise.all([
    listActiveRewards(locationId),
    getProgramForLocation(locationId),
  ]);
  let rows: Client[];
  if (q.length > 0) {
    const normalized = normalizeClientCode(q);
    const pattern = `%${normalized.replace(/^C-/, "")}%`;
    rows = await db
      .select()
      .from(clients)
      .where(and(eq(clients.locationId, locationId), sql`${clients.code} LIKE ${pattern}`))
      .orderBy(desc(clients.lastVisitAt), desc(clients.createdAt))
      .limit(100);
  } else {
    rows = await db
      .select()
      .from(clients)
      .where(eq(clients.locationId, locationId))
      .orderBy(desc(clients.lastVisitAt), desc(clients.createdAt))
      .limit(100);
  }
  return rows.map((client) => toSnapshot(client, rewardList, program));
}

export type ClientReferralDetail = {
  filleuls: {
    id: string;
    code: string;
    createdAt: number;
    status: "pending" | "validated";
    validatedAt: number | null;
    bonus: number;
  }[];
  /** Validated filleuls (first visit credited). */
  filleulCount: number;
  /** Invited filleuls still waiting for their first visit. */
  pendingCount: number;
  bonusEarned: number;
  referrer: {
    code: string;
    bonus: number;
    createdAt: number;
    status: "pending" | "validated";
    validatedAt: number | null;
  } | null;
};

export async function getClientDetail(locationId: string, rawCode: string) {
  const client = await findClientByCode(locationId, rawCode);
  const [rewardList, program, history, filleulRows, referrerRows] = await Promise.all([
    listActiveRewards(locationId),
    getProgramForLocation(locationId),
    db
      .select()
      .from(transactions)
      .where(and(eq(transactions.locationId, locationId), eq(transactions.clientId, client.id)))
      .orderBy(desc(transactions.createdAt))
      .limit(100),
    db
      .select({
        id: referrals.id,
        code: clients.code,
        createdAt: referrals.createdAt,
        status: referrals.status,
        validatedAt: referrals.validatedAt,
        bonus: referrals.referrerBonus,
      })
      .from(referrals)
      .innerJoin(clients, eq(clients.id, referrals.refereeClientId))
      .where(
        and(eq(referrals.locationId, locationId), eq(referrals.referrerClientId, client.id)),
      )
      .orderBy(desc(referrals.createdAt))
      .limit(100),
    db
      .select({
        code: clients.code,
        bonus: referrals.refereeBonus,
        createdAt: referrals.createdAt,
        status: referrals.status,
        validatedAt: referrals.validatedAt,
      })
      .from(referrals)
      .innerJoin(clients, eq(clients.id, referrals.referrerClientId))
      .where(eq(referrals.refereeClientId, client.id))
      .limit(1),
  ]);
  const validatedFilleuls = filleulRows.filter((row) => row.status === "validated");
  const referral: ClientReferralDetail = {
    filleuls: filleulRows,
    filleulCount: validatedFilleuls.length,
    pendingCount: filleulRows.length - validatedFilleuls.length,
    bonusEarned: validatedFilleuls.reduce((sum, row) => sum + row.bonus, 0),
    referrer: referrerRows[0] ?? null,
  };
  return { snapshot: toSnapshot(client, rewardList, program), history, referral };
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                            */
/* ------------------------------------------------------------------ */

export type DashboardTransaction = {
  id: string;
  type: Transaction["type"];
  amount: number;
  balanceAfter: number;
  note: string | null;
  createdAt: number;
  clientCode: string;
};

export type DashboardReferral = {
  /** Total invited filleuls (pending + validated). */
  totalReferrals: number;
  /** Filleuls whose first visit was credited. */
  validatedReferrals: number;
  pendingReferrals: number;
  /** Percentage of invited filleuls who came for their first visit (0-100). */
  conversionRate: number;
  /** Credit visits recorded for validated filleuls since their first visit. */
  visitsGenerated: number;
  referrerBonusTotal: number;
  refereeBonusTotal: number;
  recent: {
    id: string;
    referrerCode: string;
    refereeCode: string;
    referrerBonus: number;
    refereeBonus: number;
    status: "pending" | "validated";
    validatedAt: number | null;
    createdAt: number;
  }[];
};

export type DashboardData = {
  totalClients: number;
  newClients30d: number;
  returningClients: number;
  returnRate: number;
  visits30d: number;
  rewardsGiven: number;
  readyCount: number;
  readyClients: { code: string; balance: number }[];
  visitsChart: { key: string; label: string; count: number }[];
  recent: DashboardTransaction[];
  rewardSummaryForClients: RewardSummary;
  referral: DashboardReferral;
};

export async function getDashboardData(location: Location, activeRewards: RewardView[]): Promise<DashboardData> {
  const now = Date.now();
  const since30 = now - 30 * 24 * 60 * 60 * 1000;
  const days = 14;
  const since14 = now - days * 24 * 60 * 60 * 1000;

  const [clientRows, tx30, txChart, recentRows, referralRows] = await Promise.all([
    db.select().from(clients).where(eq(clients.locationId, location.id)),
    db
      .select({ type: transactions.type, createdAt: transactions.createdAt })
      .from(transactions)
      .where(and(eq(transactions.locationId, location.id), gte(transactions.createdAt, since30))),
    db
      .select({ createdAt: transactions.createdAt })
      .from(transactions)
      .where(
        and(
          eq(transactions.locationId, location.id),
          eq(transactions.type, "credit"),
          gte(transactions.createdAt, since14),
        ),
      ),
    db
      .select({
        id: transactions.id,
        type: transactions.type,
        amount: transactions.amount,
        balanceAfter: transactions.balanceAfter,
        note: transactions.note,
        createdAt: transactions.createdAt,
        clientCode: clients.code,
      })
      .from(transactions)
      .innerJoin(clients, eq(clients.id, transactions.clientId))
      .where(eq(transactions.locationId, location.id))
      .orderBy(desc(transactions.createdAt))
      .limit(8),
    db
      .select()
      .from(referrals)
      .where(eq(referrals.locationId, location.id))
      .orderBy(desc(referrals.createdAt)),
  ]);

  const codeById = new Map(clientRows.map((c) => [c.id, c.code]));
  const validatedReferralRows = referralRows.filter((r) => r.status === "validated");
  const referralValidatedAt = new Map(
    validatedReferralRows.map((r) => [r.refereeClientId, r.validatedAt ?? r.createdAt]),
  );
  const referralVisitRows =
    validatedReferralRows.length === 0
      ? []
      : await db
          .select({ clientId: transactions.clientId, createdAt: transactions.createdAt })
          .from(transactions)
          .where(
            and(
              eq(transactions.locationId, location.id),
              eq(transactions.type, "credit"),
              inArray(
                transactions.clientId,
                validatedReferralRows.map((r) => r.refereeClientId),
              ),
            ),
          );
  const visitsGenerated = referralVisitRows.filter((tx) => {
    const since = referralValidatedAt.get(tx.clientId);
    return since !== undefined && tx.createdAt >= since;
  }).length;
  const totalReferrals = referralRows.length;
  const validatedReferrals = validatedReferralRows.length;
  const referral: DashboardReferral = {
    totalReferrals,
    validatedReferrals,
    pendingReferrals: totalReferrals - validatedReferrals,
    conversionRate: totalReferrals > 0 ? Math.round((validatedReferrals / totalReferrals) * 100) : 0,
    visitsGenerated,
    referrerBonusTotal: validatedReferralRows.reduce((sum, r) => sum + r.referrerBonus, 0),
    refereeBonusTotal: validatedReferralRows.reduce((sum, r) => sum + r.refereeBonus, 0),
    recent: referralRows.slice(0, 6).map((r) => ({
      id: r.id,
      referrerCode: codeById.get(r.referrerClientId) ?? "—",
      refereeCode: codeById.get(r.refereeClientId) ?? "—",
      referrerBonus: r.referrerBonus,
      refereeBonus: r.refereeBonus,
      status: r.status,
      validatedAt: r.validatedAt,
      createdAt: r.createdAt,
    })),
  };

  const totalClients = clientRows.length;
  const returningClients = clientRows.filter((c) => c.visitsCount >= 2).length;
  const returnRate = totalClients > 0 ? Math.round((returningClients / totalClients) * 100) : 0;
  const newClients30d = clientRows.filter((c) => c.createdAt >= since30).length;
  const visits30d = tx30.filter((t) => t.type === "credit").length;
  const rewardsGiven = tx30.filter((t) => t.type === "redeem").length;

  const summary = summarizeRewards(0, activeRewards);
  const cheapestCost = summary.active[0]?.cost ?? null;
  const readyClients =
    cheapestCost === null
      ? []
      : clientRows
          .filter((c) => c.balance >= cheapestCost)
          .sort((a, b) => b.balance - a.balance)
          .map((c) => ({ code: c.code, balance: c.balance }));
  const readyCount = readyClients.length;

  // Visits per calendar day in the location's timezone (not the server's).
  const counts = new Map<string, number>();
  for (const row of txChart) {
    const key = dayKey(row.createdAt, location.timezone);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const visitsChart: DashboardData["visitsChart"] = [];
  for (let i = days - 1; i >= 0; i--) {
    const ts = now - i * 24 * 60 * 60 * 1000;
    const key = dayKey(ts, location.timezone);
    visitsChart.push({ key, label: dayLabel(ts, location.timezone), count: counts.get(key) ?? 0 });
  }

  return {
    totalClients,
    newClients30d,
    returningClients,
    returnRate,
    visits30d,
    rewardsGiven,
    readyCount,
    readyClients: readyClients.slice(0, 6),
    visitsChart,
    recent: recentRows,
    rewardSummaryForClients: summarizeRewards(cheapestCost ?? 0, activeRewards),
    referral,
  };
}

/**
 * Client codes CSV export. Deliberately excludes email (and any PII):
 * the merchant can export their loyalty ledger without exporting contact data.
 */
export async function exportClientsCsv(locationId: string): Promise<string> {
  const rows = await listClientsForLocation(locationId);
  const lines = [
    ["code", "solde", "visites", "inscrit_le", "derniere_visite"].join(","),
    ...rows.map((c) =>
      [
        c.code,
        String(c.balance),
        String(c.visitsCount),
        new Date(c.createdAt).toISOString(),
        c.lastVisitAt ? new Date(c.lastVisitAt).toISOString() : "",
      ].join(","),
    ),
  ];
  return lines.join("\r\n") + "\r\n";
}
