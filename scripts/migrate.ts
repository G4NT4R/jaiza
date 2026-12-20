import { loadEnvFiles } from "../src/lib/env";

loadEnvFiles();

async function main() {
  const { runMigrations } = await import("../src/db/migrate");
  const { closeDb } = await import("../src/db/index");
  await runMigrations();
  console.log("Migrations applied.");
  await closeDb();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
