import { expect, test } from "@playwright/test";
import { uniqueSuffix } from "./helpers";

const CLIENT_CODE_RE = /C-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}/;

async function submitJoin(page: import("@playwright/test").Page, email?: string) {
  if (email) {
    const emailField = page.locator("#join-email");
    if (await emailField.count()) await emailField.fill(email);
  }
  await page.locator('input[name="termsAccepted"]').check();
  await page.locator('input[name="privacyAccepted"]').check();
  await page.getByRole("button", { name: "Obtenir ma carte" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });
}

async function readCode(page: import("@playwright/test").Page): Promise<string> {
  const codeLocator = page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first();
  await expect(codeLocator).toBeVisible();
  const code = (await codeLocator.innerText()).trim();
  expect(code).toMatch(CLIENT_CODE_RE);
  return code;
}

test.describe("Client join flow", () => {
  test("a visitor gets a web card with a QR and a unique code", async ({ page }) => {
    await page.goto("/j/cafe-zellige");
    await expect(page.getByRole("heading", { name: "Obtenez votre carte" })).toBeVisible();
    await expect(page.locator("#rejoindre")).toContainText("1 visite = 1 tampon");

    await submitJoin(page);

    await expect(page).toHaveURL(/\/card\/.+\?new=1/);
    await expect(page.getByText("Bienvenue ! Votre carte est prête.")).toBeVisible();

    const code = await readCode(page);
    // The QR that the cashier scans encodes the card code.
    await expect(page.getByRole("img", { name: `QR code de votre carte ${code}` })).toBeVisible();

    // The rewards from the program are listed on the card.
    await expect(page.getByText("Vos récompenses")).toBeVisible();
    await expect(page.getByText("Café offert").first()).toBeVisible();
    await expect(page.getByText("Pâtisserie maison").first()).toBeVisible();
  });

  test("the same email finds the same card again", async ({ page }) => {
    const email = `client.${uniqueSuffix()}@jaiza.test`;

    await page.goto("/j/cafe-zellige");
    await submitJoin(page, email);
    expect(page.url()).toContain("new=1");
    const firstCode = await readCode(page);

    await page.goto("/j/cafe-zellige");
    await submitJoin(page, email);
    await expect(page).toHaveURL(/returning=1/);
    await expect(page.getByText("Nous avons retrouvé votre carte.")).toBeVisible();
    const secondCode = await readCode(page);
    expect(secondCode).toBe(firstCode);
  });

  test("consents are required before a card is created", async ({ page }) => {
    await page.goto("/j/cafe-zellige");
    await page.getByRole("button", { name: "Obtenir ma carte" }).click();

    // Without both consents the server refuses to create a card and explains why.
    await expect(page.locator(".alert").filter({ hasText: "Merci d'accepter les conditions" })).toBeVisible();
    await expect(page).toHaveURL(/\/j\/cafe-zellige/);
  });
});
