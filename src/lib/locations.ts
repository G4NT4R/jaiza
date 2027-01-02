import "server-only";

import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  cashierDevices,
  clients,
  locations,
  merchantMembers,
  merchants,
  transactions,
} from "@/db/schema";
import { slugify } from "./crypto";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Builds a public join slug that is unique across every location and merchant slug. */
export async function uniqueLocationSlug(merchantSlug: string, name: string): Promise<string> {
  const base = slugify(name) || "point-de-vente";
  const root = (base === merchantSlug ? `${merchantSlug}-2` : base).slice(0, 48);
  for (let i = 0; i < 100; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`.slice(0, 64);
    const [locationHit, merchantHit] = await Promise.all([
      db.select({ id: locations.id }).from(locations).where(eq(locations.slug, candidate)).limit(1),
      db.select({ id: merchants.id }).from(merchants).where(eq(merchants.slug, candidate)).limit(1),
    ]);
    if (!locationHit[0] && !merchantHit[0]) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`.slice(0, 64);
}

export type LocationStats = {
  clients: number;
  visits30d: number;
  rewards30d: number;
  activeDevices: number;
  assignedMembers: number;
};

/**
 * Aggregated per-location counters for the locations page.
 * Every query is scoped to the given merchant and accessible location ids.
 */
export async function getLocationStats(
  merchantId: string,
  locationIds: string[],
  now = Date.now(),
): Promise<Map<string, LocationStats>> {
  const result = new Map<string, LocationStats>();
  if (locationIds.length === 0) return result;
  for (const id of locationIds) {
    result.set(id, { clients: 0, visits30d: 0, rewards30d: 0, activeDevices: 0, assignedMembers: 0 });
  }

  // Ensure the requested ids belong to this merchant before aggregating.
  const owned = await db
    .select({ id: locations.id })
    .from(locations)
    .where(and(eq(locations.merchantId, merchantId), inArray(locations.id, locationIds)));
  const ownedIds = owned.map((row) => row.id);
  if (ownedIds.length === 0) return result;
  for (const id of [...result.keys()]) {
    if (!ownedIds.includes(id)) result.delete(id);
  }

  const since = now - 30 * DAY_MS;
  const [clientRows, txRows, deviceRows, memberRows] = await Promise.all([
    db
      .select({ locationId: clients.locationId, value: sql<number>`count(*)` })
      .from(clients)
      .where(inArray(clients.locationId, ownedIds))
      .groupBy(clients.locationId),
    db
      .select({
        locationId: transactions.locationId,
        visits: sql<number>`sum(case when ${transactions.type} = 'credit' then 1 else 0 end)`,
        rewards: sql<number>`sum(case when ${transactions.type} = 'redeem' then 1 else 0 end)`,
      })
      .from(transactions)
      .where(and(inArray(transactions.locationId, ownedIds), gte(transactions.createdAt, since)))
      .groupBy(transactions.locationId),
    db
      .select({ locationId: cashierDevices.locationId, value: sql<number>`count(*)` })
      .from(cashierDevices)
      .where(
        and(inArray(cashierDevices.locationId, ownedIds), eq(cashierDevices.status, "active")),
      )
      .groupBy(cashierDevices.locationId),
    db
      .select({ locationId: merchantMembers.locationId, value: sql<number>`count(*)` })
      .from(merchantMembers)
      .where(
        and(
          eq(merchantMembers.merchantId, merchantId),
          inArray(merchantMembers.locationId, ownedIds),
        ),
      )
      .groupBy(merchantMembers.locationId),
  ]);

  for (const row of clientRows) {
    const stats = result.get(row.locationId);
    if (stats) stats.clients = Number(row.value ?? 0);
  }
  for (const row of txRows) {
    const stats = result.get(row.locationId);
    if (stats) {
      stats.visits30d = Number(row.visits ?? 0);
      stats.rewards30d = Number(row.rewards ?? 0);
    }
  }
  for (const row of deviceRows) {
    const stats = result.get(row.locationId);
    if (stats) stats.activeDevices = Number(row.value ?? 0);
  }
  for (const row of memberRows) {
    if (!row.locationId) continue;
    const stats = result.get(row.locationId);
    if (stats) stats.assignedMembers = Number(row.value ?? 0);
  }
  return result;
}
