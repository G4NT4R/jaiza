import { expect, test } from "@playwright/test";
import { loginDemo, signupAndOnboard } from "./helpers";

test.describe("Authentication", () => {
  test("protected merchant pages redirect to login and return after sign-in", async ({ page }) => {
    await page.goto("/clients");
    await expect(page).toHaveURL(/\/login/);

    // Signing in from a ?next= link (e.g. an expired session) returns to that page.
    await loginDemo(page, "/clients");
    await expect(page.getByRole("heading", { name: "Clients", exact: true })).toBeVisible();
  });

  test("wrong credentials show a clear error", async ({ page }) => {
    await page.goto("/login");
    await page.locator("#login-email").fill("demo@jaiza.app");
    await page.locator('input[name="password"]').fill("not-the-password");
    await page.getByRole("button", { name: "Se connecter" }).click();

    await expect(page.locator(".alert").filter({ hasText: "E-mail ou mot de passe incorrect." })).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("a new owner can sign up and complete onboarding", async ({ page }) => {
    const { businessName } = await signupAndOnboard(page, "Boulangerie Test");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("Test");
    await expect(page.getByText(businessName).first()).toBeVisible();

    // The new program starts with its first reward and a join page ready to share.
    await page.goto("/rewards");
    await expect(page.getByRole("heading", { name: "Récompenses", exact: true })).toBeVisible();
    await expect(page.getByText("Café maison offert").first()).toBeVisible();

    await page.goto("/qr");
    await expect(page.getByRole("heading", { name: "QR & affiche" })).toBeVisible();
    await expect(page.getByText(/\/j\//).first()).toBeVisible();
  });

  test("signing out ends the session", async ({ page }) => {
    await loginDemo(page);
    await page.getByRole("button", { name: "Se déconnecter" }).first().click();
    await page.waitForURL((url) => url.pathname === "/login", { timeout: 20_000 });

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
