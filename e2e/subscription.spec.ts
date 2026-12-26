import { expect, test } from "@playwright/test";
import { signupAndOnboard } from "./helpers";

test.describe("Subscription (simulated billing)", () => {
  test("a new owner subscribes, cancels, resumes and switches plan", async ({ page }) => {
    await signupAndOnboard(page, "Salon Test");

    await page.goto("/subscription");
    await expect(page.getByRole("heading", { name: "Abonnement", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Offre gratuite", exact: true })).toBeVisible();
    await expect(page.getByText("Jusqu'à 30 clients").first()).toBeVisible();
    await expect(page.getByText(/paiement est simulé/i).first()).toBeVisible();
    // Pro keeps the same card identity and Jaiza signature — no discreet-brand perk.
    await expect(
      page.getByText("La même carte et la même identité, signature Jaiza comprise").first(),
    ).toBeVisible();
    await expect(page.getByText(/marque Jaiza reste discrète/i)).toHaveCount(0);

    // Monthly Pro
    await page.getByRole("button", { name: "Activer Pro mensuel" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Bienvenue dans Jaiza Pro — formule mensuelle." })).toBeVisible();
    await expect(page.locator(".alert").filter({ hasText: "Bienvenue dans Jaiza Pro" })).toContainText("Paiement simulé");
    await expect(page.getByRole("heading", { name: "Jaiza Pro · mensuel", exact: true })).toBeVisible();

    // Cancel at period end, then resume
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Résilier à la fin de la période" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Résiliation enregistrée." })).toBeVisible();
    await expect(page.getByRole("button", { name: "Reprendre mon abonnement" })).toBeVisible();
    // Access is kept until the end of the paid period.
    await expect(page.getByRole("heading", { name: "Jaiza Pro · mensuel", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Reprendre mon abonnement" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Résiliation annulée." })).toBeVisible();
    await expect(page.getByRole("button", { name: "Résilier à la fin de la période" })).toBeVisible();

    // Switch to the annual plan (2 months offered)
    await page.getByRole("button", { name: "Passer à l'annuel" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Bienvenue dans Jaiza Pro — formule annuelle." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Jaiza Pro · annuel", exact: true })).toBeVisible();
  });
});
