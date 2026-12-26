import { expect, test } from "@playwright/test";

test.describe("Landing page", () => {
  test("presents the offer, the pricing and the FAQ", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Jaiza/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Chaque visite a sa récompense");

    // Pricing: free up to 30 clients, Pro at 249 MAD/month or 2 490 MAD/year.
    const pricing = page.locator("#tarifs");
    await expect(pricing).toContainText(/Gratuit/);
    await expect(pricing).toContainText(/249\s*MAD/);
    await expect(pricing).toContainText(/2\s*490\s*MAD/);
    await expect(pricing).toContainText(/simulé/i);

    // The card keeps the Jaiza signature on every plan, including Pro.
    await expect(page.getByText(/reste sur la carte, sur toutes les formules/)).toBeVisible();
    await expect(pricing).not.toContainText(/discrète/i);

    // The FAQ answers the counter questions.
    const faq = page.locator("#faq");
    await expect(faq).toContainText(/30 clients/);
    await expect(faq.locator("details").first()).toBeVisible();
  });

  test("the demo button opens the merchant dashboard", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Essayer la démo" }).first().click();

    await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 20_000 });
    await expect(page).toHaveTitle(/Tableau de bord|Jaiza/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Yassine");
    // No password was requested: the demo session is active.
    await expect(page.getByRole("link", { name: "Tableau de bord" }).first()).toBeVisible();
  });
});
