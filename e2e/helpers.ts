import type { Page } from "@playwright/test";

export const DEMO_EMAIL = process.env.DEMO_EMAIL || "demo@jaiza.app";
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "demo1234";

/** Short unpredictable suffix so repeated test runs never collide on unique fields. */
export function uniqueSuffix(): string {
  return `${Date.now().toString(36)}${Math.floor(Math.random() * 40_000).toString(36)}`;
}

/** Signs in with the seeded demo merchant account. */
export async function loginDemo(page: Page, next?: string) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  await page.locator("#login-email").fill(DEMO_EMAIL);
  await page.locator('input[name="password"]').fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL((url) => url.pathname === (next ?? "/dashboard"), { timeout: 20_000 });
}

/**
 * Creates a brand-new owner account and completes onboarding, so tests that
 * change account-level settings (like the subscription) never touch the demo merchant.
 */
export async function signupAndOnboard(page: Page, label = "Atelier Test") {
  const suffix = uniqueSuffix();
  const email = `test.${suffix}@jaiza.test`;
  const password = "Testpass123";
  const businessName = `${label} ${suffix}`;

  await page.goto("/signup");
  await page.locator("#signup-name").fill("Test Owner");
  await page.locator("#signup-email").fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await page.waitForURL((url) => url.pathname === "/onboarding", { timeout: 20_000 });

  await page.locator("#businessName").fill(businessName);
  await page.locator("#rewardTitle").fill("Café maison offert");
  await page.getByRole("button", { name: "Créer mon programme" }).click();
  await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 20_000 });

  return { email, password, businessName };
}
