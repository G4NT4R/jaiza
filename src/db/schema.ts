import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * Jaiza data model (SQLite / libSQL).
 *
 * Conventions:
 * - ids are UUID strings generated in the app (crypto.randomUUID()).
 * - timestamps are epoch milliseconds (integer) to keep SQLite arithmetic simple.
 * - money is stored in centimes (integers); loyalty balances are integers whose
 *   unit depends on the program mode (stamps or points).
 * - client email addresses live only as an HMAC lookup hash + AES-GCM ciphertext.
 *   Nothing in the merchant UI ever selects the ciphertext.
 */

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    /** SHA-256 of the raw cookie token. The raw value is never stored. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const passwordResets = sqliteTable(
  "password_resets",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at").notNull(),
    usedAt: integer("used_at"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("password_resets_user_idx").on(t.userId)],
);

export const merchants = sqliteTable("merchants", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  city: text("city").notNull(),
  slug: text("slug").notNull().unique(),
  logoUrl: text("logo_url"),
  brandColor: text("brand_color").notNull().default("#0D5C4B"),
  tagline: text("tagline"),
  /** Per-merchant Google review option. Off by default. */
  googleReviewsEnabled: integer("google_reviews_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  /** Public Google listing URL (https only, validated server-side). */
  googleReviewsUrl: text("google_reviews_url"),
  createdAt: integer("created_at").notNull(),
});

export const locations = sqliteTable(
  "locations",
  {
    id: text("id").primaryKey(),
    merchantId: text("merchant_id")
      .notNull()
      .references(() => merchants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** Public join link segment, e.g. /j/cafe-zellige-anfa. Unique across merchants. */
    slug: text("slug").notNull().unique(),
    address: text("address"),
    timezone: text("timezone").notNull().default("Africa/Casablanca"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("locations_merchant_idx").on(t.merchantId)],
);

export const merchantMembers = sqliteTable(
  "merchant_members",
  {
    id: text("id").primaryKey(),
    merchantId: text("merchant_id")
      .notNull()
      .references(() => merchants.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["owner", "manager", "cashier"] })
      .notNull()
      .default("owner"),
    /** Null = all locations (owner, or manager without scope); cashiers always have one. */
    locationId: text("location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    uniqueIndex("merchant_members_unique").on(t.merchantId, t.userId),
    index("merchant_members_user_idx").on(t.userId),
    index("merchant_members_location_idx").on(t.locationId),
  ],
);

export const programs = sqliteTable("programs", {
  id: text("id").primaryKey(),
  locationId: text("location_id")
    .notNull()
    .unique()
    .references(() => locations.id, { onDelete: "cascade" }),
  mode: text("mode", { enum: ["stamps", "points"] })
    .notNull()
    .default("stamps"),
  /** Stamps or points granted for one credited visit. */
  creditAmount: integer("credit_amount").notNull().default(1),
  /** Number of slots drawn on the stamp card (also the default reward target). */
  stampGoal: integer("stamp_goal").notNull().default(8),
  minPurchaseCents: integer("min_purchase_cents").notNull().default(0),
  collectEmail: integer("collect_email", { mode: "boolean" })
    .notNull()
    .default(true),
  /** Stamps/points offered when a new card is created (0 = off). */
  welcomeBonus: integer("welcome_bonus").notNull().default(0),
  /** Extra stamps/points granted once a year on the client's birthday (0 = off). */
  birthdayBonus: integer("birthday_bonus").notNull().default(0),
  /** Referral programme: off by default, configured per merchant/location. */
  referralEnabled: integer("referral_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  /** Bonus granted to the referrer for each rewarded filleul. */
  referralReferrerBonus: integer("referral_referrer_bonus").notNull().default(0),
  /** Bonus granted to the new client who signed up with a referral link. */
  referralRefereeBonus: integer("referral_referee_bonus").notNull().default(0),
  /** Maximum rewarded filleuls per referrer (0 = unlimited). */
  referralCap: integer("referral_cap").notNull().default(0),
  /** Happy hour: double the visit's base stamps/points during the weekly window. */
  happyHourEnabled: integer("happy_hour_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  /** ISO weekdays (1 = Monday … 7 = Sunday) joined by commas. */
  happyHourDays: text("happy_hour_days").notNull().default("1,2,3,4,5"),
  /** Minutes from local midnight in the location's timezone. */
  happyHourStartMinute: integer("happy_hour_start_minute").notNull().default(1020),
  happyHourEndMinute: integer("happy_hour_end_minute").notNull().default(1140),
  /** Loyalty tiers, computed from the client's lifetime visit count. */
  tierSilverAt: integer("tier_silver_at").notNull().default(5),
  tierGoldAt: integer("tier_gold_at").notNull().default(10),
  tierSilverBonus: integer("tier_silver_bonus").notNull().default(1),
  tierGoldBonus: integer("tier_gold_bonus").notNull().default(2),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const rewards = sqliteTable(
  "rewards",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    cost: integer("cost").notNull(),
    position: integer("position").notNull().default(0),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [index("rewards_location_idx").on(t.locationId)],
);

export const clients = sqliteTable(
  "clients",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    /** Public identifier printed on the card, e.g. C-7K2M9Q. */
    code: text("code").notNull(),
    /** Optional first name, used to personalise automation messages. */
    firstName: text("first_name"),
    /** HMAC-SHA256(normalized email). Optional: clients can join without email. */
    emailHash: text("email_hash"),
    /** AES-256-GCM ciphertext. Never returned to merchant-facing screens. */
    emailCiphertext: text("email_ciphertext"),
    /** SHA-256 of the secret token in the public /card/[token] URL. */
    cardTokenHash: text("card_token_hash").notNull(),
    balance: integer("balance").notNull().default(0),
    visitsCount: integer("visits_count").notNull().default(0),
    /** Optional birthday (day/month, no year) for the yearly birthday bonus. */
    birthdayMonth: integer("birthday_month"),
    birthdayDay: integer("birthday_day"),
    /** Calendar year (in the location timezone) when the birthday bonus was last granted. */
    birthdayBonusYear: integer("birthday_bonus_year"),
    createdAt: integer("created_at").notNull(),
    lastVisitAt: integer("last_visit_at"),
  },
  (t) => [
    uniqueIndex("clients_location_code_unique").on(t.locationId, t.code),
    uniqueIndex("clients_location_email_unique").on(t.locationId, t.emailHash),
    uniqueIndex("clients_card_token_unique").on(t.cardTokenHash),
    index("clients_location_idx").on(t.locationId),
  ],
);

export const consents = sqliteTable(
  "consents",
  {
    id: text("id").primaryKey(),
    clientId: text("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    termsVersion: text("terms_version").notNull(),
    privacyVersion: text("privacy_version").notNull(),
    marketingOptIn: integer("marketing_opt_in", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("consents_client_idx").on(t.clientId)],
);

export const transactions = sqliteTable(
  "transactions",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    clientId: text("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    type: text("type", { enum: ["credit", "redeem", "adjust"] }).notNull(),
    /** Signed balance change: credit > 0, redeem < 0, adjust either. */
    amount: integer("amount").notNull(),
    balanceAfter: integer("balance_after").notNull(),
    rewardId: text("reward_id").references(() => rewards.id, {
      onDelete: "set null",
    }),
    /** Human-readable label kept for history (reward title, adjustment reason). */
    note: text("note"),
    /** Idempotency key, unique per location. Client-generated UUID for offline ops. */
    reference: text("reference").notNull(),
    actorType: text("actor_type", { enum: ["owner", "manager", "cashier"] }).notNull(),
    /** Signed-in team member who recorded the operation (null for legacy rows/device-only). */
    actorUserId: text("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    cashierDeviceId: text("cashier_device_id"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    uniqueIndex("transactions_location_reference_unique").on(
      t.locationId,
      t.reference,
    ),
    index("transactions_client_idx").on(t.clientId, t.createdAt),
    index("transactions_location_created_idx").on(t.locationId, t.createdAt),
  ],
);

export const cashierDevices = sqliteTable(
  "cashier_devices",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    /** SHA-256 of the one-time claim token. Null once claimed or revoked. */
    claimTokenHash: text("claim_token_hash"),
    claimExpiresAt: integer("claim_expires_at"),
    /** SHA-256 of the long-lived device token set as an httpOnly cookie. */
    tokenHash: text("token_hash"),
    status: text("status", { enum: ["pending", "active", "revoked"] })
      .notNull()
      .default("pending"),
    lastSeenAt: integer("last_seen_at"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [
    index("cashier_devices_location_idx").on(t.locationId),
    uniqueIndex("cashier_devices_token_unique").on(t.tokenHash),
    uniqueIndex("cashier_devices_claim_unique").on(t.claimTokenHash),
  ],
);

export const subscriptions = sqliteTable("subscriptions", {
  id: text("id").primaryKey(),
  merchantId: text("merchant_id")
    .notNull()
    .unique()
    .references(() => merchants.id, { onDelete: "cascade" }),
  plan: text("plan", { enum: ["monthly", "annual"] }).notNull(),
  status: text("status", { enum: ["active", "canceled"] })
    .notNull()
    .default("active"),
  currentPeriodEnd: integer("current_period_end").notNull(),
  cancelAtPeriodEnd: integer("cancel_at_period_end", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

/* ------------------------------------------------------------------ */
/* Notifications & automations (Pro)                                    */
/* ------------------------------------------------------------------ */

/** Trigger families available in the rule builder. */
export const AUTOMATION_TRIGGER_VALUES = [
  "inactive",
  "near_reward",
  "reward_ready",
  "reward_expiring",
  "birthday",
  "top_clients",
] as const;

export const AUTOMATION_CHANNEL_VALUES = ["web", "email", "whatsapp"] as const;

export const automationRules = sqliteTable(
  "automation_rules",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    trigger: text("trigger", { enum: AUTOMATION_TRIGGER_VALUES }).notNull(),
    /**
     * Inactive rule: the inactivity threshold in days (21, 30 or 45).
     * Other triggers: minimum days since the last visit before sending (0 = immediate).
     */
    delayDays: integer("delay_days").notNull().default(0),
    channel: text("channel", { enum: AUTOMATION_CHANNEL_VALUES }).notNull(),
    /** Template with {{prénom}}, {{tampons_restants}}, {{récompense}}, {{solde}}, {{commerce}}. */
    message: text("message").notNull(),
    /** Frequency cap per client per calendar month, across all rules (1 or 2). */
    monthlyCap: integer("monthly_cap").notNull().default(2),
    /** Quiet hours in the location timezone (minutes since midnight). Equal = disabled. */
    quietStartMinute: integer("quiet_start_minute").notNull().default(21 * 60),
    quietEndMinute: integer("quiet_end_minute").notNull().default(8 * 60),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    lastRunAt: integer("last_run_at"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [index("automation_rules_location_idx").on(t.locationId)],
);

/**
 * One simulated send per client/rule/month (the unique index is the anti-duplicate guard).
 * The row also powers the web-card inbox and the preview statistics. No location data is stored.
 */
export const automationRuns = sqliteTable(
  "automation_runs",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    ruleId: text("rule_id")
      .notNull()
      .references(() => automationRules.id, { onDelete: "cascade" }),
    clientId: text("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    channel: text("channel", { enum: AUTOMATION_CHANNEL_VALUES }).notNull(),
    /** Rendered message (variables already replaced). */
    message: text("message").notNull(),
    /** Calendar month in the location timezone, YYYY-MM. */
    periodKey: text("period_key").notNull(),
    sentAt: integer("sent_at").notNull(),
    openedAt: integer("opened_at"),
    redeemedAt: integer("redeemed_at"),
  },
  (t) => [
    uniqueIndex("automation_runs_dedupe").on(t.ruleId, t.clientId, t.periodKey),
    index("automation_runs_location_idx").on(t.locationId, t.sentAt),
    index("automation_runs_client_idx").on(t.clientId, t.sentAt),
  ],
);

/** Client channel preferences, editable from the public web card. */
export const clientNotificationPrefs = sqliteTable("client_notification_prefs", {
  id: text("id").primaryKey(),
  clientId: text("client_id")
    .notNull()
    .unique()
    .references(() => clients.id, { onDelete: "cascade" }),
  web: integer("web", { mode: "boolean" }).notNull().default(true),
  email: integer("email", { mode: "boolean" }).notNull().default(true),
  whatsapp: integer("whatsapp", { mode: "boolean" }).notNull().default(true),
  /** Global opt-out: no automation can reach the client while this is set. */
  unsubscribedAt: integer("unsubscribed_at"),
  updatedAt: integer("updated_at").notNull(),
});

/* ------------------------------------------------------------------ */
/* Google reviews (per-merchant option)                                 */
/* ------------------------------------------------------------------ */

/**
 * One review invitation per client per calendar month (location timezone).
 * The unique index is the anti-abuse guard; no rating or reward is stored here.
 */
export const googleReviewInvitations = sqliteTable(
  "google_review_invitations",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    clientId: text("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    /** Calendar month in the location timezone, YYYY-MM. */
    periodKey: text("period_key").notNull(),
    invitedAt: integer("invited_at").notNull(),
  },
  (t) => [
    uniqueIndex("google_review_invitations_period_unique").on(t.clientId, t.periodKey),
    index("google_review_invitations_location_idx").on(t.locationId, t.periodKey),
  ],
);

/* ------------------------------------------------------------------ */
/* Referrals (per-merchant option)                                      */
/* ------------------------------------------------------------------ */

/**
 * Referral journal: one row per invited filleul (unique index on
 * referee_client_id enforces "one referral per filleul"). A row starts as
 * `pending` when the filleul signs up with the link; both bonuses are granted
 * and the row becomes `validated` on the filleul's first cashier-credited visit.
 * The bonus columns hold the configured amounts while pending and the actual
 * granted amounts once validated (legacy rows are backfilled as validated).
 */
export const referrals = sqliteTable(
  "referrals",
  {
    id: text("id").primaryKey(),
    locationId: text("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    referrerClientId: text("referrer_client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    refereeClientId: text("referee_client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    referrerBonus: integer("referrer_bonus").notNull(),
    refereeBonus: integer("referee_bonus").notNull(),
    /** `pending` until the filleul's first cashier-credited visit, then `validated`. */
    status: text("status", { enum: ["pending", "validated"] }).notNull().default("validated"),
    /** First credited visit timestamp; null while pending. */
    validatedAt: integer("validated_at"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    uniqueIndex("referrals_referee_unique").on(t.refereeClientId),
    index("referrals_location_idx").on(t.locationId, t.createdAt),
    index("referrals_referrer_idx").on(t.referrerClientId, t.createdAt),
  ],
);

/* ------------------------------------------------------------------ */
/* Team activity log (multi-location journal & security audit)          */
/* ------------------------------------------------------------------ */

export const AUDIT_ACTOR_VALUES = [
  "owner",
  "manager",
  "cashier",
  "device",
  "system",
] as const;

export const auditLogs = sqliteTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    merchantId: text("merchant_id")
      .notNull()
      .references(() => merchants.id, { onDelete: "cascade" }),
    locationId: text("location_id").references(() => locations.id, {
      onDelete: "set null",
    }),
    actorType: text("actor_type", { enum: AUDIT_ACTOR_VALUES }).notNull(),
    actorUserId: text("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    actorLabel: text("actor_label").notNull(),
    actorRole: text("actor_role").notNull(),
    /** Dotted event name, e.g. location.created, member.added, auth.login. */
    action: text("action").notNull(),
    entityType: text("entity_type"),
    entityId: text("entity_id"),
    /** Human-readable French summary shown in the journal. */
    summary: text("summary").notNull(),
    /** Optional JSON payload (never contains secrets or client emails). */
    metadata: text("metadata"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    index("audit_logs_merchant_created_idx").on(t.merchantId, t.createdAt),
    index("audit_logs_location_created_idx").on(t.locationId, t.createdAt),
  ],
);

export type User = typeof users.$inferSelect;
export type Merchant = typeof merchants.$inferSelect;
export type Location = typeof locations.$inferSelect;
export type Program = typeof programs.$inferSelect;
export type Reward = typeof rewards.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type CashierDevice = typeof cashierDevices.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type AutomationRule = typeof automationRules.$inferSelect;
export type AutomationRun = typeof automationRuns.$inferSelect;
export type ClientNotificationPrefs = typeof clientNotificationPrefs.$inferSelect;
export type GoogleReviewInvitation = typeof googleReviewInvitations.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
