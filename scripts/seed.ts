import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NotificationPrefs } from "../src/lib/automation-rules";
import { loadEnvFiles } from "../src/lib/env";

loadEnvFiles();

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const SEED_TIMEZONE = "Africa/Casablanca";

/** Small deterministic PRNG so the demo dataset is the same on every machine. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261220);

type SeedClient = {
  name: string;
  code: string;
  email?: string;
  joinDaysAgo: number;
  credits: number;
  /** Redeem the given reward after this many credits (1-based). */
  redeems?: { afterCredit: number; reward: "cafe" | "patisserie" | "brunch" }[];
  marketing?: boolean;
  /** Push every visit back so the last one is this many days ago (inactive segments). */
  dormantDays?: number;
  /** Birthday is today in the shop timezone (birthday automation). */
  birthdayToday?: boolean;
};

const CLIENTS: SeedClient[] = [
  { name: "Youssef El Idrissi", code: "C-7K2M9Q", email: "youssef.elidrissi@example.ma", joinDaysAgo: 55, credits: 10, marketing: true },
  { name: "Salma Bennani", code: "C-4T8R2N", email: "salma.bennani@example.ma", joinDaysAgo: 48, credits: 9, marketing: true, dormantDays: 18 },
  { name: "Fatima Zahra Kabbaj", code: "C-9D3W6H", email: "fz.kabbaj@example.ma", joinDaysAgo: 44, credits: 14, redeems: [{ afterCredit: 10, reward: "cafe" }] },
  { name: "Hamza Chraibi", code: "C-2M7X4P", joinDaysAgo: 37, credits: 11, redeems: [{ afterCredit: 9, reward: "cafe" }] },
  { name: "Khadija Mansouri", code: "C-6J5V8B", email: "khadija.mansouri@example.ma", joinDaysAgo: 33, credits: 8, redeems: [{ afterCredit: 8, reward: "cafe" }] },
  { name: "Leila Haddad", code: "C-3Q9N7T", joinDaysAgo: 60, credits: 7, dormantDays: 25 },
  { name: "Amina Tazi", code: "C-8F2L5Z", email: "amina.tazi@example.ma", joinDaysAgo: 65, credits: 6, marketing: true, dormantDays: 32, birthdayToday: true },
  { name: "Imane Bennis", code: "C-5H6C3R", joinDaysAgo: 80, credits: 5, dormantDays: 50 },
  { name: "Mehdi Alaoui", code: "C-7P4Y9K", joinDaysAgo: 16, credits: 4 },
  { name: "Omar Benjelloun", code: "C-2W8G6D", joinDaysAgo: 12, credits: 3 },
  { name: "Rachid Berrada", code: "C-9B3S7M", joinDaysAgo: 8, credits: 2 },
  { name: "Walid Sefrioui", code: "C-4N7T2X", joinDaysAgo: 3, credits: 1 },
];

const REWARDS = [
  {
    key: "cafe",
    id: "9b0c9d1e-2f3a-4b5c-8d6e-7f8a9b0c1d2e",
    title: "Café offert",
    description: "Un espresso ou un allongé, c'est nous qui l'offrons.",
    cost: 8,
    position: 0,
  },
  {
    key: "patisserie",
    id: "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
    title: "Pâtisserie maison",
    description: "Un pain au chocolat ou une corne de gazelle au choix.",
    cost: 12,
    position: 1,
  },
  {
    key: "brunch",
    id: "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
    title: "Brunch du week-end",
    description: "Formule complète avec jus pressé.",
    cost: 20,
    position: 2,
  },
] as const;

const REWARD_COST: Record<string, number> = { cafe: 8, patisserie: 12, brunch: 20 };

function atLocalDay(now: number, daysAgo: number, hour: number, minute: number) {
  const base = new Date(now - daysAgo * DAY);
  // Anchor the seeded timestamp to a calendar day at a given UTC hour (+/- one hour of Morocco).
  return Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), hour, minute, 0, 0);
}

function monthDayIn(timeZone: string, now: number): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date(now));
  const month = Number(parts.find((p) => p.type === "month")?.value ?? "1");
  const day = Number(parts.find((p) => p.type === "day")?.value ?? "1");
  return { month, day };
}

const DEMO_RULES = [
  {
    id: "a1000000-0000-4000-8000-000000000001",
    name: "Relance des habitués",
    trigger: "inactive",
    delayDays: 21,
    channel: "web",
    message:
      "Bonjour {{prénom}}, votre carte vous attend chez {{commerce}} : « {{récompense}} » n'est plus qu'à {{tampons_restants}} tampon(s) !",
    monthlyCap: 2,
    quietStartMinute: 21 * 60,
    quietEndMinute: 8 * 60,
    active: true,
    runAgoMs: 2 * DAY as number | null,
    createdAt: 20 * DAY,
  },
  {
    id: "a1000000-0000-4000-8000-000000000002",
    name: "Joyeux anniversaire",
    trigger: "birthday",
    delayDays: 0,
    channel: "email",
    message:
      "Joyeux anniversaire {{prénom}} ! Toute l'équipe de {{commerce}} vous réserve une petite attention lors de votre prochaine visite.",
    monthlyCap: 1,
    quietStartMinute: 21 * 60,
    quietEndMinute: 8 * 60,
    active: true,
    runAgoMs: HOUR as number | null,
    createdAt: 10 * DAY,
  },
  {
    id: "a1000000-0000-4000-8000-000000000003",
    name: "Récompense prête",
    trigger: "reward_ready",
    delayDays: 0,
    channel: "whatsapp",
    message: "Bonjour {{prénom}}, votre récompense « {{récompense}} » vous attend chez {{commerce}} !",
    monthlyCap: 2,
    quietStartMinute: 21 * 60,
    quietEndMinute: 8 * 60,
    active: false,
    runAgoMs: null as number | null,
    createdAt: 5 * DAY,
  },
] as const;

export async function seedDemoData() {
  const { db, closeDb } = await import("../src/db/index");
  const schema = await import("../src/db/schema");
  const { hashPassword, hashEmail, encryptEmail, hashToken, randomToken } = await import("../src/lib/crypto");
  const { getDemoCredentials } = await import("../src/lib/env");
  const { PRIVACY_VERSION, TERMS_VERSION } = await import("../src/lib/constants");
  const { runMigrations } = await import("../src/db/migrate");
  const { buildAudience, channelAllowed, messageVarsFor, renderMessageTemplate } = await import(
    "../src/lib/automation-rules"
  );
  const { monthKey } = await import("../src/lib/format");

  await runMigrations();

  const now = Date.now();
  const demo = getDemoCredentials();
  const today = monthDayIn(SEED_TIMEZONE, now);

  console.log("• Clearing existing demo data…");
  // Children first so foreign keys stay happy even when enforcement is on.
  await db.delete(schema.googleReviewInvitations);
  await db.delete(schema.referrals);
  await db.delete(schema.automationRuns);
  await db.delete(schema.automationRules);
  await db.delete(schema.auditLogs);
  await db.delete(schema.clientNotificationPrefs);
  await db.delete(schema.transactions);
  await db.delete(schema.consents);
  await db.delete(schema.clients);
  await db.delete(schema.rewards);
  await db.delete(schema.programs);
  await db.delete(schema.cashierDevices);
  await db.delete(schema.subscriptions);
  await db.delete(schema.locations);
  await db.delete(schema.merchantMembers);
  await db.delete(schema.merchants);
  await db.delete(schema.passwordResets);
  await db.delete(schema.sessions);
  await db.delete(schema.users);

  const userId = "11111111-1111-4111-8111-111111111111";
  const merchantId = "22222222-2222-4222-8222-222222222222";
  const locationId = "33333333-3333-4333-8333-333333333333";
  const programId = "44444444-4444-4444-8444-444444444444";
  const anfaLocationId = "55555555-5555-4555-8555-555555555555";
  const anfaProgramId = "66666666-6666-4666-8666-666666666666";
  const managerUserId = "77777777-7777-4777-8777-777777777777";
  const cashierUserId = "88888888-8888-4888-8888-888888888888";

  await db.insert(schema.users).values([
    {
      id: userId,
      email: demo.email.toLowerCase(),
      name: "Yassine El Amrani",
      passwordHash: hashPassword(demo.password),
      createdAt: now - 60 * DAY,
    },
    {
      id: managerUserId,
      email: "manager@jaiza.app",
      name: "Salma Idrissi",
      passwordHash: hashPassword(demo.password),
      createdAt: now - 35 * DAY,
    },
    {
      id: cashierUserId,
      email: "cashier@jaiza.app",
      name: "Omar Lahlou",
      passwordHash: hashPassword(demo.password),
      createdAt: now - 20 * DAY,
    },
  ]);

  await db.insert(schema.merchants).values({
    id: merchantId,
    name: "Café Zellige",
    category: "Café & salon de thé",
    city: "Casablanca",
    slug: "cafe-zellige",
    logoUrl: null,
    brandColor: "#5B2A56",
    tagline: "Le café qui vous connaît.",
    createdAt: now - 60 * DAY,
  });

  await db.insert(schema.locations).values([
    {
      id: locationId,
      merchantId,
      name: "Café Zellige - Gauthier",
      slug: "cafe-zellige",
      address: "12 rue Jean Jaurès, Gauthier, Casablanca",
      timezone: SEED_TIMEZONE,
      createdAt: now - 60 * DAY,
    },
    {
      id: anfaLocationId,
      merchantId,
      name: "Café Zellige - Anfa",
      slug: "cafe-zellige-anfa",
      address: "45 boulevard d'Anfa, Casablanca",
      timezone: SEED_TIMEZONE,
      createdAt: now - 45 * DAY,
    },
  ]);

  await db.insert(schema.merchantMembers).values([
    {
      id: crypto.randomUUID(),
      merchantId,
      userId,
      role: "owner",
      locationId: null,
      createdAt: now - 60 * DAY,
    },
    {
      id: crypto.randomUUID(),
      merchantId,
      userId: managerUserId,
      role: "manager",
      locationId: null,
      createdAt: now - 35 * DAY,
    },
    {
      id: crypto.randomUUID(),
      merchantId,
      userId: cashierUserId,
      role: "cashier",
      locationId,
      createdAt: now - 20 * DAY,
    },
  ]);

  await db.insert(schema.programs).values([
    {
      id: programId,
      locationId,
      mode: "stamps",
      creditAmount: 1,
      stampGoal: 8,
      minPurchaseCents: 0,
      collectEmail: true,
      // Day 11 demo rules: birthday stamp active, happy hour off, tiers above the seeded volumes
      // so the seeded credit/redeem arithmetic used by the end-to-end suite stays +1 per visit.
      welcomeBonus: 0,
      birthdayBonus: 1,
      happyHourEnabled: false,
      happyHourDays: "1,2,3,4,5",
      happyHourStartMinute: 17 * 60,
      happyHourEndMinute: 19 * 60,
      tierSilverAt: 30,
      tierGoldAt: 60,
      tierSilverBonus: 1,
      tierGoldBonus: 2,
      createdAt: now - 60 * DAY,
      updatedAt: now - 60 * DAY,
    },
    {
      id: anfaProgramId,
      locationId: anfaLocationId,
      mode: "stamps",
      creditAmount: 1,
      stampGoal: 8,
      minPurchaseCents: 0,
      collectEmail: true,
      welcomeBonus: 0,
      birthdayBonus: 1,
      happyHourEnabled: false,
      happyHourDays: "1,2,3,4,5",
      happyHourStartMinute: 17 * 60,
      happyHourEndMinute: 19 * 60,
      tierSilverAt: 30,
      tierGoldAt: 60,
      tierSilverBonus: 1,
      tierGoldBonus: 2,
      createdAt: now - 45 * DAY,
      updatedAt: now - 45 * DAY,
    },
  ]);

  const anfaRewards = REWARDS.map((r, i) => ({
    ...r,
    id: `${r.id.slice(0, -1)}${i}f`,
  }));

  await db.insert(schema.rewards).values([
    ...REWARDS.map((r) => ({
      id: r.id,
      locationId,
      title: r.title,
      description: r.description,
      cost: r.cost,
      position: r.position,
      active: true,
      createdAt: now - 60 * DAY,
      updatedAt: now - 60 * DAY,
    })),
    ...anfaRewards.map((r) => ({
      id: r.id,
      locationId: anfaLocationId,
      title: r.title,
      description: r.description,
      cost: r.cost,
      position: r.position,
      active: true,
      createdAt: now - 45 * DAY,
      updatedAt: now - 45 * DAY,
    })),
  ]);

  let txCount = 0;
  let creditTotal = 0;
  let redeemTotal = 0;
  const pendingTx: (typeof schema.transactions.$inferInsert)[] = [];
  const cardPaths: Record<string, string> = {};

  type SeededSegment = {
    id: string;
    code: string;
    firstName: string | null;
    balance: number;
    visitsCount: number;
    lastVisitAt: number | null;
    birthdayMonth: number | null;
    birthdayDay: number | null;
    createdAt: number;
    hasEmail: boolean;
    prefs: NotificationPrefs | null;
  };
  const seededSegments: SeededSegment[] = [];

  for (const [index, seed] of CLIENTS.entries()) {
    const clientId = crypto.randomUUID();
    const joinedAt = atLocalDay(now, seed.joinDaysAgo, 10 + (index % 5), (index * 7) % 60);
    const earliest = Math.max(seed.joinDaysAgo - 1, 1);
    const windowDays = Math.min(14, earliest);

    // Spread credits across the days since joining, with at least half of them inside the last 14 days.
    // Dormant clients instead have all their visits pushed back so the last one is `dormantDays` ago.
    const days: number[] = [];
    if (seed.dormantDays) {
      for (let c = 0; c < seed.credits; c++) {
        days.push(seed.dormantDays + (seed.credits - 1 - c));
      }
    } else {
      for (let c = 0; c < seed.credits; c++) {
        const recent = Math.floor(Math.min(c, seed.credits) * (windowDays / Math.max(seed.credits, 1)));
        const jitter = Math.floor(rand() * 2);
        const offset = Math.min(earliest, Math.max(0, recent + (c % 2 === 0 ? jitter : 0)));
        days.push(offset);
      }
      // The last two visits stay close to today for every client so the chart has fresh movement.
      days[seed.credits - 1] = Math.min(earliest, index % 6);
      if (seed.credits > 1) days[seed.credits - 2] = Math.min(earliest, index % 9 + 1);
    }
    days.sort((a, b) => b - a); // oldest first (largest days-ago first)

    let balance = 0;
    let visits = 0;
    let lastVisitAt: number | null = null;
    const redeemQueue = [...(seed.redeems ?? [])];

    for (let c = 0; c < seed.credits; c++) {
      const ts = atLocalDay(now, days[c], 8 + Math.floor(rand() * 11), Math.floor(rand() * 60));
      const createdAt = Math.min(ts, now - 2 * HOUR);
      balance += 1;
      visits += 1;
      lastVisitAt = createdAt;
      pendingTx.push({
        id: crypto.randomUUID(),
        locationId,
        clientId,
        type: "credit",
        amount: 1,
        balanceAfter: balance,
        rewardId: null,
        note: "Visite · +1 tampon",
        reference: `seed-${index + 1}-c${c + 1}`,
        actorType: rand() > 0.35 ? "owner" : "cashier",
        cashierDeviceId: null,
        createdAt,
      });
      txCount++;
      creditTotal++;

      const redeem = redeemQueue[0];
      if (redeem && c + 1 === redeem.afterCredit) {
        redeemQueue.shift();
        const cost = REWARD_COST[redeem.reward];
        const reward = REWARDS.find((r) => r.key === redeem.reward)!;
        const redeemAt = Math.min(createdAt + 3 * 60 * 1000, now - HOUR);
        balance -= cost;
        pendingTx.push({
          id: crypto.randomUUID(),
          locationId,
          clientId,
          type: "redeem",
          amount: -cost,
          balanceAfter: balance,
          rewardId: reward.id,
          note: reward.title,
          reference: `seed-${index + 1}-r${c + 1}`,
          actorType: "owner",
          cashierDeviceId: null,
          createdAt: redeemAt,
        });
        txCount++;
        redeemTotal++;
      }
    }

    const cardToken = randomToken(24);
    cardPaths[seed.code] = `/card/${cardToken}`;
    const firstName = seed.name.split(" ")[0] ?? null;
    const birthdayMonth = seed.birthdayToday ? today.month : null;
    const birthdayDay = seed.birthdayToday ? today.day : null;

    await db.insert(schema.clients).values({
      id: clientId,
      locationId,
      code: seed.code,
      firstName,
      emailHash: seed.email ? hashEmail(seed.email) : null,
      emailCiphertext: seed.email ? encryptEmail(seed.email) : null,
      cardTokenHash: hashToken(cardToken),
      balance,
      visitsCount: visits,
      createdAt: joinedAt,
      lastVisitAt,
      birthdayMonth,
      birthdayDay,
    });

    await db.insert(schema.consents).values({
      id: crypto.randomUUID(),
      clientId,
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      marketingOptIn: Boolean(seed.marketing),
      createdAt: joinedAt,
    });

    // Demo notification preferences: one client declined WhatsApp, one unsubscribed globally.
    let prefs: NotificationPrefs | null = null;
    if (seed.code === "C-8F2L5Z") {
      prefs = { web: true, email: true, whatsapp: false, unsubscribedAt: null };
    } else if (seed.code === "C-4N7T2X") {
      prefs = { web: false, email: false, whatsapp: false, unsubscribedAt: now - 5 * DAY };
    }
    if (prefs) {
      await db.insert(schema.clientNotificationPrefs).values({
        id: crypto.randomUUID(),
        clientId,
        web: prefs.web,
        email: prefs.email,
        whatsapp: prefs.whatsapp,
        unsubscribedAt: prefs.unsubscribedAt,
        updatedAt: prefs.unsubscribedAt ?? now - 5 * DAY,
      });
    }

    seededSegments.push({
      id: clientId,
      code: seed.code,
      firstName,
      balance,
      visitsCount: visits,
      lastVisitAt,
      birthdayMonth,
      birthdayDay,
      createdAt: joinedAt,
      hasEmail: Boolean(seed.email),
      prefs,
    });
  }

  // Second point of sale (Anfa): a smaller set of clients so per-location stats differ.
  const anfaClients = [
    { name: "Nadia Berrada", code: "C-ANF2K4", credits: 6, joinDaysAgo: 21 },
    { name: "Yassine Chraibi", code: "C-ANF7M3", credits: 4, joinDaysAgo: 14 },
    { name: "Sofia Lahlou", code: "C-ANF5P8", credits: 3, joinDaysAgo: 9 },
    { name: "Karim Benali", code: "C-ANF9R2", credits: 1, joinDaysAgo: 2 },
  ];
  for (const [index, seed] of anfaClients.entries()) {
    const clientId = crypto.randomUUID();
    const joinedAt = atLocalDay(now, seed.joinDaysAgo, 11 + (index % 3), (index * 11) % 60);
    let balance = 0;
    let lastVisitAt: number | null = null;
    for (let c = 0; c < seed.credits; c++) {
      const daysAgo = Math.max(0, seed.joinDaysAgo - 1 - c * Math.max(1, Math.floor(seed.joinDaysAgo / seed.credits)));
      const createdAt = Math.min(
        atLocalDay(now, daysAgo, 9 + ((index + c) % 8), (c * 13) % 60),
        now - 2 * HOUR,
      );
      balance += 1;
      lastVisitAt = createdAt;
      pendingTx.push({
        id: crypto.randomUUID(),
        locationId: anfaLocationId,
        clientId,
        type: "credit",
        amount: 1,
        balanceAfter: balance,
        rewardId: null,
        note: "Visite · +1 tampon",
        reference: `seed-anfa-${index + 1}-c${c + 1}`,
        actorType: c % 2 === 0 ? "manager" : "owner",
        actorUserId: c % 2 === 0 ? managerUserId : userId,
        cashierDeviceId: null,
        createdAt,
      });
      txCount++;
      creditTotal++;
    }
    const cardToken = randomToken(24);
    cardPaths[seed.code] = `/card/${cardToken}`;
    await db.insert(schema.clients).values({
      id: clientId,
      locationId: anfaLocationId,
      code: seed.code,
      firstName: seed.name.split(" ")[0] ?? null,
      emailHash: null,
      emailCiphertext: null,
      cardTokenHash: hashToken(cardToken),
      balance,
      visitsCount: seed.credits,
      createdAt: joinedAt,
      lastVisitAt,
    });
    await db.insert(schema.consents).values({
      id: crypto.randomUUID(),
      clientId,
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      marketingOptIn: false,
      createdAt: joinedAt,
    });
  }

  // Insert the transaction ledger once every referenced client exists (FKs are enforced).
  pendingTx.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
  for (const row of pendingTx) {
    await db.insert(schema.transactions).values(row);
  }

  // Demo automations (Pro feature): three rules and a few simulated sends for a rich preview.
  const rewardRefs = REWARDS.map((r) => ({ title: r.title, cost: r.cost }));
  await db.insert(schema.automationRules).values(
    DEMO_RULES.map((rule) => ({
      id: rule.id,
      locationId,
      name: rule.name,
      trigger: rule.trigger,
      delayDays: rule.delayDays,
      channel: rule.channel,
      message: rule.message,
      monthlyCap: rule.monthlyCap,
      quietStartMinute: rule.quietStartMinute,
      quietEndMinute: rule.quietEndMinute,
      active: rule.active,
      lastRunAt: rule.runAgoMs === null ? null : now - rule.runAgoMs,
      createdAt: now - rule.createdAt,
      updatedAt: now - rule.createdAt,
    })),
  );
  const periodKey = monthKey(now, SEED_TIMEZONE);
  const runRows: (typeof schema.automationRuns.$inferInsert)[] = [];
  for (const rule of DEMO_RULES) {
    if (rule.runAgoMs === null) continue;
    const sentAt = now - rule.runAgoMs;
    const audience = buildAudience(
      seededSegments,
      rule.trigger,
      rule.delayDays,
      rewardRefs,
      now,
      SEED_TIMEZONE,
    ).filter((client) => channelAllowed(client.prefs, rule.channel, client.hasEmail));
    for (const [runIndex, client] of audience.entries()) {
      const at = sentAt + runIndex * 60 * 1000;
      const opened = rule.trigger === "inactive" && client.code === "C-3Q9N7T";
      runRows.push({
        id: crypto.randomUUID(),
        locationId,
        ruleId: rule.id,
        clientId: client.id,
        channel: rule.channel,
        message: renderMessageTemplate(
          rule.message,
          messageVarsFor(client, rewardRefs, "Café Zellige"),
          "cher client",
        ),
        periodKey,
        sentAt: at,
        openedAt: opened ? at + 2 * HOUR : null,
        redeemedAt: opened ? at + 3 * HOUR : null,
      });
    }
  }
  if (runRows.length > 0) {
    await db.insert(schema.automationRuns).values(runRows);
  }

  const claimToken = randomToken(32);
  const deviceId = crypto.randomUUID();
  await db.insert(schema.cashierDevices).values({
    id: deviceId,
    locationId,
    name: "Comptoir 1",
    claimTokenHash: hashToken(claimToken),
    claimExpiresAt: now + 15 * 60 * 1000,
    tokenHash: null,
    status: "pending",
    lastSeenAt: null,
    createdAt: now,
    updatedAt: now,
  });

  // Team activity journal: a short, realistic history for the /activity page.
  const auditRows: (typeof schema.auditLogs.$inferInsert)[] = [
    {
      id: crypto.randomUUID(),
      merchantId,
      locationId: anfaLocationId,
      actorType: "owner",
      actorUserId: userId,
      actorLabel: "Yassine El Amrani",
      actorRole: "owner",
      action: "location.created",
      entityType: "location",
      entityId: anfaLocationId,
      summary: "Point de vente créé : Café Zellige - Anfa",
      metadata: JSON.stringify({ slug: "cafe-zellige-anfa" }),
      createdAt: now - 45 * DAY,
    },
    {
      id: crypto.randomUUID(),
      merchantId,
      locationId: null,
      actorType: "owner",
      actorUserId: userId,
      actorLabel: "Yassine El Amrani",
      actorRole: "owner",
      action: "member.added",
      entityType: "member",
      entityId: managerUserId,
      summary: "Membre ajouté : Salma Idrissi (Gérant)",
      metadata: JSON.stringify({ role: "manager", allLocations: true }),
      createdAt: now - 35 * DAY,
    },
    {
      id: crypto.randomUUID(),
      merchantId,
      locationId,
      actorType: "owner",
      actorUserId: userId,
      actorLabel: "Yassine El Amrani",
      actorRole: "owner",
      action: "member.added",
      entityType: "member",
      entityId: cashierUserId,
      summary: "Membre ajouté : Omar Lahlou (Caissier)",
      metadata: JSON.stringify({ role: "cashier", allLocations: false }),
      createdAt: now - 20 * DAY,
    },
    {
      id: crypto.randomUUID(),
      merchantId,
      locationId,
      actorType: "manager",
      actorUserId: managerUserId,
      actorLabel: "Salma Idrissi",
      actorRole: "manager",
      action: "program.updated",
      entityType: "program",
      entityId: programId,
      summary: "Règles du programme mises à jour",
      createdAt: now - 6 * DAY,
    },
    {
      id: crypto.randomUUID(),
      merchantId,
      locationId,
      actorType: "cashier",
      actorUserId: cashierUserId,
      actorLabel: "Omar Lahlou",
      actorRole: "cashier",
      action: "client.adjusted",
      entityType: "client",
      entityId: "C-7K2M9Q",
      summary: "Solde ajusté : C-7K2M9Q (+1 tampon)",
      metadata: JSON.stringify({ amount: 1 }),
      createdAt: now - 2 * DAY,
    },
  ];
  await db.insert(schema.auditLogs).values(auditRows);

  const claimPath = `/c/${claimToken}`;
  const linksFile = process.env.DEMO_LINKS_FILE || path.join(process.cwd(), "data", "demo-links.json");
  fs.mkdirSync(path.dirname(linksFile), { recursive: true });
  fs.writeFileSync(
    linksFile,
    JSON.stringify(
      {
        generatedAt: new Date(now).toISOString(),
        demoEmail: demo.email,
        demoPassword: demo.password,
        ownerJoinPath: "/j/cafe-zellige",
        cashierClaimPath: claimPath,
        cardPaths,
      },
      null,
      2,
    ),
  );

  console.log(
    `✓ Seeded ${CLIENTS.length + anfaClients.length} clients (2 locations), ${txCount} transactions (${creditTotal} tampons, ${redeemTotal} récompenses).`,
  );
  console.log(`  Demo login : ${demo.email} / ${demo.password}`);
  console.log(`  Team logins: manager@jaiza.app / ${demo.password} · cashier@jaiza.app / ${demo.password}`);
  console.log(`  Join pages : /j/cafe-zellige · /j/cafe-zellige-anfa`);
  console.log(`  Cashier link (valid 15 min): ${claimPath}  (saved to ${path.relative(process.cwd(), linksFile)})`);

  await closeDb();
}

const invokedDirectly = process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/seed.ts");
if (invokedDirectly) {
  seedDemoData().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
