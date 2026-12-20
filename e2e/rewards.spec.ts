import { expect, test } from "@playwright/test";
import { loginDemo, uniqueSuffix } from "./helpers";

test.describe("Rewards management", () => {
  test("an owner can add, edit, pause and delete a reward", async ({ page }) => {
    const suffix = uniqueSuffix();
    const title = `Test récompense ${suffix}`;
    const editedTitle = `${title} modifiée`;

    await loginDemo(page);
    await page.goto("/rewards");
    await expect(page.getByRole("heading", { name: "Récompenses", exact: true })).toBeVisible();
    // Seeded rewards are listed.
    await expect(page.getByText("Café offert").first()).toBeVisible();

    // Create
    await page.getByRole("button", { name: "Ajouter une récompense", exact: true }).click();
    await page.locator("#reward-title").fill(title);
    await page.locator("#reward-cost").fill("9");
    await page.locator("#reward-description").fill("Créée par le test end-to-end.");
    await page.getByRole("button", { name: "Ajouter la récompense" }).click();

    await expect(page.locator(".alert").filter({ hasText: "Récompense ajoutée" })).toBeVisible();
    const card = page.locator("li", { hasText: title }).first();
    await expect(card).toBeVisible();
    await expect(card).toContainText("9 tampons");

    // Edit
    await card.getByRole("button", { name: "Modifier" }).click();
    await expect(page.getByRole("heading", { name: "Modifier la récompense" })).toBeVisible();
    await page.locator("#reward-title").fill(editedTitle);
    await page.locator("#reward-cost").fill("11");
    await page.getByRole("button", { name: "Enregistrer les modifications" }).click();

    await expect(page.locator(".alert").filter({ hasText: "Récompense mise à jour" })).toBeVisible();
    const editedCard = page.locator("li", { hasText: editedTitle }).first();
    await expect(editedCard).toBeVisible();
    await expect(editedCard).toContainText("11 tampons");

    // Pause / reactivate
    await editedCard.getByRole("button", { name: "Mettre en pause" }).click();
    await expect(editedCard.getByText("En pause")).toBeVisible();
    await editedCard.getByRole("button", { name: "Réactiver" }).click();
    await expect(editedCard.getByText("Active", { exact: true })).toBeVisible();

    // Delete (confirm dialog), which also restores the seeded list.
    page.once("dialog", (dialog) => dialog.accept());
    await editedCard.getByRole("button", { name: `Supprimer ${editedTitle}` }).click();
    await expect(page.locator("li", { hasText: editedTitle })).toHaveCount(0);
    await expect(page.getByText("Café offert").first()).toBeVisible();
  });
});
