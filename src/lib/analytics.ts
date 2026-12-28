import "server-only";

import { and, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { clients, transactions, type Location } from "@/db/schema";
import { dayKey, monthKey } from "./format";

const DAY = 24 * 60 * 60 * 1000;

export const ANALYTICS_RANGES = [30, 90, 365] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

export function parseAnalyticsRange(raw: string | null | undefined): AnalyticsRange {
  const value = Number(raw);
  return (ANALYTICS_RANGES as readonly number[]).includes(value) ? (value as AnalyticsRange) : 30;
}

export type AnalyticsKpis = {
  visits: number;
  unitsCredited: number;
  activeClients: number;
  newClients: number;
  totalClients: number;
  retainedClients: number;
  retentionRate: number;
  rewardsRedeemed: number;
  redeemers: number;
  redemptionRate: number;
};

export type DailyVisitPoint = { key: string; count: number };
export type HourlyVisitPoint = { hour: number; count: number };
export type RetentionCohort = { month: string; joined: number; retained: number; rate: number };

export type TopClient = {
  code: string;
  visitsPeriod: number;
  visitsTotal: number;
  balance: number;
  lastVisitAt: number | null;
};

export type AnalyticsData = {
  range: AnalyticsRange;
  since: number;
  kpis: AnalyticsKpis;
  daily: DailyVisitPoint[];
  hourly: HourlyVisitPoint[];
  peakHour: number | null;
  cohorts: RetentionCohort[];
  topClients: TopClient[];
};

export type MonthReport = {
  month: string;
  kpis: AnalyticsKpis;
  daily: DailyVisitPoint[];
  hourly: HourlyVisitPoint[];
  peakHour: number | null;
  topClients: TopClient[];
};

type ClientRow = {
  id: string;
  code: string;
  balance: number;
  visitsCount: number;
  createdAt: number;
  lastVisitAt: number | null;
};

type TxRow = {
  type: "credit" | "redeem" | "adjust";
  amount: number;
  clientId: string;
  createdAt: number;
};

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Shifts a YYYY-MM-DD calendar key by whole days (pure calendar math, no timezone drift). */
function addDaysToKey(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + delta, 12)).toISOString().slice(0, 10);
}

function shiftMonthKey(key: string, delta: number): string {
  const [year, month] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}`;
}

function localHour(ts: number, timeZone: string): number {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    hourCycle: "h23",
    timeZone,
  }).format(new Date(ts));
  return Number(formatted) % 24;
}

function estimateMonthRange(month: string): { from: number; to: number } {
  const [year, monthNumber] = month.split("-").map(Number);
  return {
    from: Date.UTC(year, monthNumber - 1, 1) - 2 * DAY,
    to: Date.UTC(year, monthNumber, 1) + 2 * DAY,
  };
}

async function loadClients(locationId: string): Promise<ClientRow[]> {
  return db
    .select({
      id: clients.id,
      code: clients.code,
      balance: clients.balance,
      visitsCount: clients.visitsCount,
      createdAt: clients.createdAt,
      lastVisitAt: clients.lastVisitAt,
    })
    .from(clients)
    .where(eq(clients.locationId, locationId));
}

function computeKpis(
  clientRows: ClientRow[],
  txRows: TxRow[],
  isNewClient: (client: ClientRow) => boolean,
): AnalyticsKpis {
  const credits = txRows.filter((tx) => tx.type === "credit");
  const redemptions = txRows.filter((tx) => tx.type === "redeem");
  const activeClientIds = new Set(credits.map((tx) => tx.clientId));
  const redeemerIds = new Set(redemptions.map((tx) => tx.clientId));

  const totalClients = clientRows.length;
  const retainedClients = clientRows.filter((client) => client.visitsCount >= 2).length;
  const activeClients = activeClientIds.size;
  const newClients = clientRows.filter(isNewClient).length;
  const redeemers = redeemerIds.size;

  return {
    visits: credits.length,
    unitsCredited: credits.reduce((sum, tx) => sum + tx.amount, 0),
    activeClients,
    newClients,
    totalClients,
    retainedClients,
    retentionRate: totalClients > 0 ? Math.round((retainedClients / totalClients) * 100) : 0,
    rewardsRedeemed: redemptions.length,
    redeemers,
    redemptionRate: activeClients > 0 ? Math.round((redeemers / activeClients) * 100) : 0,
  };
}

function buildDaily(dayKeys: string[], credits: TxRow[], timeZone: string): DailyVisitPoint[] {
  const counts = new Map<string, number>();
  for (const tx of credits) {
    const key = dayKey(tx.createdAt, timeZone);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return dayKeys.map((key) => ({ key, count: counts.get(key) ?? 0 }));
}

function buildHourly(credits: TxRow[], timeZone: string): { hourly: HourlyVisitPoint[]; peakHour: number | null } {
  const counts = new Array<number>(24).fill(0);
  for (const tx of credits) {
    counts[localHour(tx.createdAt, timeZone)] += 1;
  }
  let peakHour: number | null = null;
  let peakCount = 0;
  for (let hour = 0; hour < 24; hour++) {
    if (counts[hour] > peakCount) {
      peakCount = counts[hour];
      peakHour = hour;
    }
  }
  return { hourly: counts.map((count, hour) => ({ hour, count })), peakHour };
}

function buildCohorts(
  clientRows: ClientRow[],
  now: number,
  timeZone: string,
  months = 6,
): RetentionCohort[] {
  const currentKey = monthKey(now, timeZone);
  const keys: string[] = [];
  for (let offset = months - 1; offset >= 0; offset--) {
    keys.push(shiftMonthKey(currentKey, -offset));
  }
  const buckets = new Map(keys.map((key) => [key, { joined: 0, retained: 0 }]));
  for (const client of clientRows) {
    const bucket = buckets.get(monthKey(client.createdAt, timeZone));
    if (!bucket) continue;
    bucket.joined += 1;
    if (client.visitsCount >= 2) bucket.retained += 1;
  }
  return keys.map((month) => {
    const bucket = buckets.get(month)!;
    return {
      month,
      joined: bucket.joined,
      retained: bucket.retained,
      rate: bucket.joined > 0 ? Math.round((bucket.retained / bucket.joined) * 100) : 0,
    };
  });
}

function buildTopClients(clientRows: ClientRow[], credits: TxRow[], limit: number): TopClient[] {
  const counts = new Map<string, number>();
  for (const tx of credits) {
    counts.set(tx.clientId, (counts.get(tx.clientId) ?? 0) + 1);
  }
  return clientRows
    .filter((client) => (counts.get(client.id) ?? 0) > 0)
    .map((client) => ({
      code: client.code,
      visitsPeriod: counts.get(client.id) ?? 0,
      visitsTotal: client.visitsCount,
      balance: client.balance,
      lastVisitAt: client.lastVisitAt,
    }))
    .sort(
      (a, b) =>
        b.visitsPeriod - a.visitsPeriod ||
        b.visitsTotal - a.visitsTotal ||
        a.code.localeCompare(b.code),
    )
    .slice(0, limit);
}

/** Full analytics payload for the selected rolling period (in the location's timezone). */
export async function getAnalyticsData(
  location: Location,
  range: AnalyticsRange,
  now = Date.now(),
): Promise<AnalyticsData> {
  const timeZone = location.timezone;
  const todayKey = dayKey(now, timeZone);
  const dayKeys: string[] = [];
  for (let offset = range - 1; offset >= 0; offset--) {
    dayKeys.push(addDaysToKey(todayKey, -offset));
  }
  const keySet = new Set(dayKeys);
  const sinceApprox = now - (range + 2) * DAY;

  const [clientRows, rawTx] = await Promise.all([
    loadClients(location.id),
    db
      .select({
        type: transactions.type,
        amount: transactions.amount,
        clientId: transactions.clientId,
        createdAt: transactions.createdAt,
      })
      .from(transactions)
      .where(and(eq(transactions.locationId, location.id), gte(transactions.createdAt, sinceApprox))),
  ]);

  const txRows = rawTx.filter((tx) => keySet.has(dayKey(tx.createdAt, timeZone)));
  const credits = txRows.filter((tx) => tx.type === "credit");
  const kpis = computeKpis(clientRows, txRows, (client) =>
    keySet.has(dayKey(client.createdAt, timeZone)),
  );
  const { hourly, peakHour } = buildHourly(credits, timeZone);

  return {
    range,
    since: now - (range - 1) * DAY,
    kpis,
    daily: buildDaily(dayKeys, credits, timeZone),
    hourly,
    peakHour,
    cohorts: buildCohorts(clientRows, now, timeZone),
    topClients: buildTopClients(clientRows, credits, 8),
  };
}

export function currentReportMonth(location: Location, now = Date.now()): string {
  return monthKey(now, location.timezone);
}

export function parseReportMonth(
  raw: string | null | undefined,
  location: Location,
  now = Date.now(),
): string {
  const current = currentReportMonth(location, now);
  if (!raw || !/^\d{4}-(0[1-9]|1[0-2])$/.test(raw)) return current;
  return raw > current ? current : raw;
}

/** Monthly report payload used by the PDF endpoint (all figures scoped to one calendar month). */
export async function getMonthlyReport(
  location: Location,
  rawMonth?: string | null,
  now = Date.now(),
): Promise<MonthReport> {
  const timeZone = location.timezone;
  const month = parseReportMonth(rawMonth, location, now);
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const dayKeys: string[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    dayKeys.push(`${month}-${pad2(day)}`);
  }
  const range = estimateMonthRange(month);

  const [clientRows, rawTx] = await Promise.all([
    loadClients(location.id),
    db
      .select({
        type: transactions.type,
        amount: transactions.amount,
        clientId: transactions.clientId,
        createdAt: transactions.createdAt,
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.locationId, location.id),
          gte(transactions.createdAt, range.from),
          lte(transactions.createdAt, range.to),
        ),
      ),
  ]);

  const txRows = rawTx.filter((tx) => monthKey(tx.createdAt, timeZone) === month);
  const credits = txRows.filter((tx) => tx.type === "credit");
  const kpis = computeKpis(clientRows, txRows, (client) => monthKey(client.createdAt, timeZone) === month);
  const { hourly, peakHour } = buildHourly(credits, timeZone);

  return {
    month,
    kpis,
    daily: buildDaily(dayKeys, credits, timeZone),
    hourly,
    peakHour,
    topClients: buildTopClients(clientRows, credits, 5),
  };
}
