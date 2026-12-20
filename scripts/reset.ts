import fs from "node:fs";
import path from "node:path";
import { loadEnvFiles } from "../src/lib/env";

loadEnvFiles();

/** Deletes the local SQLite database (plus WAL/journal files) and reseeds it. */
function removeLocalDb() {
  const url = process.env.DATABASE_URL || "file:./data/jaiza.db";
  if (!url.startsWith("file:")) {
    console.error("db:reset only targets a local file: database. Refusing to touch a remote database.");
    process.exit(1);
  }
  const raw = url.slice("file:".length).replace(/^\/\//, "");
  const absolute = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw);
  for (const suffix of ["", "-wal", "-shm", "-journal"]) {
    const file = absolute + suffix;
    if (fs.existsSync(file)) {
      fs.rmSync(file);
      console.log(`Removed ${path.relative(process.cwd(), file)}`);
    }
  }
}

removeLocalDb();

async function main() {
  const { seedDemoData } = await import("./seed");
  await seedDemoData();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
