import fs from "node:fs";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

type Database = LibSQLDatabase<typeof schema>;

const DEFAULT_URL = "file:./data/jaiza.db";

declare global {
  var __jaizaDb: Database | undefined;
  var __jaizaClient: Client | undefined;
}

export function databaseUrl(): string {
  return process.env.DATABASE_URL || DEFAULT_URL;
}

function ensureLocalDirectory(url: string) {
  if (!url.startsWith("file:")) return;
  const raw = url.slice("file:".length).replace(/^\/\//, "");
  if (!raw || raw === ":memory:") return;
  const absolute = path.isAbsolute(raw)
    ? raw
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), raw);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
}

export function getClient(): Client {
  if (!globalThis.__jaizaClient) {
    const url = databaseUrl();
    ensureLocalDirectory(url);
    globalThis.__jaizaClient = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
      intMode: "number",
    });
  }
  return globalThis.__jaizaClient;
}

export function getDb(): Database {
  if (!globalThis.__jaizaDb) {
    globalThis.__jaizaDb = drizzle(getClient(), { schema });
  }
  return globalThis.__jaizaDb;
}

export async function closeDb() {
  if (globalThis.__jaizaClient) {
    globalThis.__jaizaClient.close();
    globalThis.__jaizaClient = undefined;
    globalThis.__jaizaDb = undefined;
  }
}

/**
 * Lazy proxy so importing `db` in modules does not open the SQLite file until
 * the first query (important for `next build` and for scripts loading env first).
 */
export const db = new Proxy({} as Database, {
  get(_target, prop) {
    const instance = getDb() as unknown as Record<string | symbol, unknown>;
    const value = instance[prop];
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export { schema };
