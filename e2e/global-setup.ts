import { execSync } from "node:child_process";
import { loadEnvFiles } from "../src/lib/env";

/**
 * Re-seeds the local demo database before the E2E suite.
 *
 * The tests create accounts, clients and devices; seeding first keeps every run
 * reproducible (same 12 clients, same 30-client gate headroom) without deleting
 * the SQLite file that a running `next dev` server may still hold open.
 * Set E2E_SKIP_SEED=1 to keep your current local data.
 */
export default async function globalSetup() {
  loadEnvFiles();
  if (process.env.E2E_SKIP_SEED === "1") return;

  const url = process.env.DATABASE_URL || "file:./data/jaiza.db";
  if (!url.startsWith("file:")) {
    console.warn("[e2e] DATABASE_URL is not a local SQLite file — skipping the demo seed.");
    return;
  }

  console.log("[e2e] Seeding a fresh local demo database…");
  execSync("npm run db:seed", { stdio: "inherit", env: process.env });
}
