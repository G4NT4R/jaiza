import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { loadEnvFiles } from "../src/lib/env";

loadEnvFiles();

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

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
};

const CLIENTS: SeedClient[] = [
  { name: "Youssef El Idrissi", code: "C-7K2M9Q", email: "youssef.elidrissi@example.ma", joinDaysAgo: 55, credits: 10, marketing: true },
  { name: "Salma Bennani", code: "C-4T8R2N", email: "salma.bennani@example.ma", joinDaysAgo: 48, credits: 9, marketing: true },
  { name: "Fatima Zahra Kabbaj", code: "C-9D3W6H", email: "fz.kabbaj@example.ma", joinDaysAgo: 44, credits: 14, redeems: [{ afterCredit: 10, reward: "cafe" }] },
  { name: "Hamza Chraibi", code: "C-2M7X4P", joinDaysAgo: 37, credits: 11, redeems: [{ afterCredit: 9, reward: "cafe" }] },
  { name: "Khadija Mansouri", code: "C-6J5V8B", email: "khadija.mansouri@example.ma", joinDaysAgo: 33, credits: 8, redeems: [{ afterCredit: 8, reward: "cafe" }] },
  { name: "Leila Haddad", code: "C-3Q9N7T", joinDaysAgo: 29, credits: 7 },
  { name: "Amina Tazi", code: "C-8F2L5Z", email: "amina.tazi@example.ma", joinDaysAgo: 24, credits: 6, marketing: true },
  { name: "Imane Bennis", code: "C-5H6C3R", joinDaysAgo: 20, credits: 5 },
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

export async function seedDemoData() {
  const { db, closeDb } = await import("../src/db/index");
  const schema = await import("../src/db/schema");
  const { hashPassword, hashEmail, encryptEmail, hashToken, randomToken } = await import("../src/lib/crypto");
  const { getDemoCredentials } = await import("../src/lib/env");
  const { PRIVACY_VERSION, TERMS_VERSION } = await import("../src/lib/constants");
  const { runMigrations } = await import("../src/db/migrate");

  await runMigrations();

  const now = Date.now();
  const demo = getDemoCredentials();

  console.log("• Clearing existing demo data…");
  // Children first so foreign keys stay happy even when enforcement is on.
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

  await db.insert(schema.users).values({
    id: userId,
    email: demo.email.toLowerCase(),
    name: "Yassine El Amrani",
    passwordHash: hashPassword(demo.password),
    createdAt: now - 60 * DAY,
  });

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

  await db.insert(schema.merchantMembers).values({
    id: crypto.randomUUID(),
    merchantId,
    userId,
    role: "owner",
    createdAt: now - 60 * DAY,
  });

  await db.insert(schema.locations).values({
    id: locationId,
    merchantId,
    name: "Café Zellige — Gauthier",
    address: "12 rue Jean Jaurès, Gauthier, Casablanca",
    timezone: "Africa/Casablanca",
    createdAt: now - 60 * DAY,
  });

  await db.insert(schema.programs).values({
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
  });

  await db.insert(schema.rewards).values(
    REWARDS.map((r) => ({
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
  );

  let txCount = 0;
  let creditTotal = 0;
  let redeemTotal = 0;
  const pendingTx: (typeof schema.transactions.$inferInsert)[] = [];

  for (const [index, seed] of CLIENTS.entries()) {
    const clientId = crypto.randomUUID();
    const joinedAt = atLocalDay(now, seed.joinDaysAgo, 10 + (index % 5), (index * 7) % 60);
    const earliest = Math.max(seed.joinDaysAgo - 1, 1);
    const windowDays = Math.min(14, earliest);

    // Spread credits across the days since joining, with at least half of them inside the last 14 days.
    const days: number[] = [];
    for (let c = 0; c < seed.credits; c++) {
      const recent = Math.floor(Math.min(c, seed.credits) * (windowDays / Math.max(seed.credits, 1)));
      const jitter = Math.floor(rand() * 2);
      const offset = Math.min(earliest, Math.max(0, recent + (c % 2 === 0 ? jitter : 0)));
      days.push(offset);
    }
    // The last two visits stay close to today for every client so the chart has fresh movement.
    days[seed.credits - 1] = Math.min(earliest, index % 6);
    if (seed.credits > 1) days[seed.credits - 2] = Math.min(earliest, index % 9 + 1);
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

    await db.insert(schema.clients).values({
      id: clientId,
      locationId,
      code: seed.code,
      emailHash: seed.email ? hashEmail(seed.email) : null,
      emailCiphertext: seed.email ? encryptEmail(seed.email) : null,
      cardTokenHash: hashToken(`seed-card-${seed.code}-${crypto.randomBytes(8).toString("hex")}`),
      balance,
      visitsCount: visits,
      createdAt: joinedAt,
      lastVisitAt,
    });

    await db.insert(schema.consents).values({
      id: crypto.randomUUID(),
      clientId,
      termsVersion: TERMS_VERSION,
      privacyVersion: PRIVACY_VERSION,
      marketingOptIn: Boolean(seed.marketing),
      createdAt: joinedAt,
    });
  }

  // Insert the transaction ledger once every referenced client exists (FKs are enforced).
  pendingTx.sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
  for (const row of pendingTx) {
    await db.insert(schema.transactions).values(row);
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
      },
      null,
      2,
    ),
  );

  console.log(`✓ Seeded ${CLIENTS.length} clients, ${txCount} transactions (${creditTotal} tampons, ${redeemTotal} récompenses).`);
  console.log(`  Demo login : ${demo.email} / ${demo.password}`);
  console.log(`  Join page  : /j/cafe-zellige`);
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
