/**
 * Environment helpers.
 *
 * Next.js loads .env.local automatically for the app. Standalone scripts (migrate,
 * seed, reset) call loadEnvFiles() explicitly before touching the database.
 */

let envLoaded = false;

export function loadEnvFiles() {
  if (envLoaded) return;
  envLoaded = true;
  const files = [".env.local", ".env"];
  for (const file of files) {
    try {
      // Node >= 20.12 built-in, does not override variables that already exist
      // except when override is requested. We keep any variable already set.
      const before = { ...process.env };
      process.loadEnvFile(file);
      // Restore variables that were explicitly present before loading.
      for (const key of Object.keys(before)) {
        if (before[key] !== undefined) process.env[key] = before[key];
      }
    } catch {
      // File missing or older runtime: ignore.
    }
  }
}

export function getEnv(key: string, fallback = ""): string {
  const value = process.env[key];
  return value && value.length > 0 ? value : fallback;
}

export function isProduction() {
  return process.env.NODE_ENV === "production";
}

export function getAuthSecret(): string {
  return getEnv("AUTH_SECRET", "jaiza-development-auth-secret-do-not-use-in-production");
}

export function getDemoCredentials() {
  return {
    email: getEnv("DEMO_EMAIL", "demo@jaiza.app"),
    password: getEnv("DEMO_PASSWORD", "demo1234"),
  };
}
