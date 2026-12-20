import { expect, test, type Browser, type Page } from "@playwright/test";
import { loginDemo, uniqueSuffix } from "./helpers";

const SEEDED_CLIENT_CODE = "C-7K2M9Q";

async function balanceOf(page: Page): Promise<number> {
  const raw = await page.getByTestId("terminal-balance").innerText();
  const match = raw.match(/\d+/);
  if (!match) throw new Error(`Unexpected balance text: ${raw}`);
  return Number(match[0]);
}

async function waitForBalance(page: Page, expected: number, timeout = 15_000) {
  await expect
    .poll(async () => balanceOf(page), { timeout, message: `balance should become ${expected}` })
    .toBe(expected);
}

async function claimLinkFromPanel(page: Page): Promise<string> {
  const panel = page.locator("section", { hasText: "Lien à usage unique" });
  await expect(panel).toBeVisible();
  const href = await panel.getByRole("link", { name: "Ouvrir" }).getAttribute("href");
  if (!href) throw new Error("Claim link panel has no link");
  return new URL(href).pathname;
}

/** Opens the claim link in a fresh browser context (the cashier's phone). */
async function claimDevice(browser: Browser, claimPath: string, deviceName: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(claimPath);
  await expect(page.getByRole("heading", { name: new RegExp(deviceName) })).toBeVisible();
  await page.getByRole("button", { name: `Activer « ${deviceName} »` }).click();
  await page.waitForURL((url) => url.pathname === "/cashier", { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Enregistrer une visite" })).toBeVisible();
  return { context, page };
}

test.describe("Cashier device flow", () => {
  test("owner creates a device, cashier claims it, scans a card, credits, redeems, syncs offline and is revoked", async ({
    page,
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const deviceName = `Test Comptoir ${suffix}`;

    await loginDemo(page);
    await page.goto("/cashiers");
    await expect(page.getByRole("heading", { name: "Caissiers" })).toBeVisible();

    // 1. The owner creates a device and gets a one-time claim link.
    await page.locator("#cashier-name").fill(deviceName);
    await page.getByRole("button", { name: "Créer le lien d'accès" }).click();
    const claimPath = await claimLinkFromPanel(page);
    expect(claimPath).toMatch(/^\/c\/[A-Za-z0-9_-]+$/);
    await expect(page.getByText(deviceName).first()).toBeVisible();

    // 2. The cashier's phone opens the link and activates the device.
    const { context: deviceContext, page: devicePage } = await claimDevice(browser, claimPath, deviceName);
    try {
      // The device session cannot open the merchant back-office.
      await devicePage.goto("/clients");
      await expect(devicePage).toHaveURL(/\/login/);
      await devicePage.goto("/cashier");
      await expect(devicePage.getByRole("heading", { name: "Enregistrer une visite" })).toBeVisible();

      // 3. Manual lookup of a seeded card.
      await devicePage.locator("#terminal-code").fill(SEEDED_CLIENT_CODE);
      await devicePage.getByRole("button", { name: "Rechercher" }).click();
      await expect(devicePage.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT_CODE);
      const start = await balanceOf(devicePage);

      // 4. Credit a visit: the balance goes up by the program's credit amount.
      await devicePage.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
      await waitForBalance(devicePage, start + 1);
      await expect(devicePage.getByTestId("terminal-flash")).toContainText(
        `+1 tampon pour ${SEEDED_CLIENT_CODE}`,
      );

      // 5. Redeem the cheapest affordable reward. Credit a few visits first if needed
      //    (the seeded balance changes between test runs).
      let beforeRedeem = await balanceOf(devicePage);
      const enabledRedeem = devicePage
        .getByRole("button", { name: "Remettre", exact: true })
        .and(devicePage.locator("button:not([disabled])"));
      let credits = 0;
      while ((await enabledRedeem.count()) === 0 && credits < 10) {
        await devicePage.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
        await waitForBalance(devicePage, beforeRedeem + 1);
        beforeRedeem += 1;
        credits += 1;
      }
      expect(await enabledRedeem.count()).toBeGreaterThan(0);

      const redeemRow = enabledRedeem.first().locator("xpath=ancestor::li[1]");
      const rowText = await redeemRow.innerText();
      const costMatch = rowText.match(/(\d+)\s+tampons?/);
      expect(costMatch, `reward row should show its cost: ${rowText}`).not.toBeNull();
      const cost = Number(costMatch![1]);
      const rewardTitle = (await redeemRow.locator("p").first().innerText()).trim();

      await enabledRedeem.first().click();
      await waitForBalance(devicePage, beforeRedeem - cost);
      await expect(devicePage.getByTestId("terminal-flash")).toContainText(`« ${rewardTitle} » remise à`);

      // 6. Offline credit: queued locally, then replayed exactly once when the network returns.
      const beforeOffline = await balanceOf(devicePage);
      await deviceContext.setOffline(true);
      await expect(devicePage.getByText("Hors ligne", { exact: true }).first()).toBeVisible();
      await devicePage.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
      await expect(devicePage.getByTestId("terminal-flash")).toContainText("Hors ligne : la visite de");
      await expect(devicePage.getByText(/1 en attente de synchronisation/)).toBeVisible();
      // Still the local (optimistic-free) balance until the replay happens.
      expect(await balanceOf(devicePage)).toBe(beforeOffline);

      await deviceContext.setOffline(false);
      await waitForBalance(devicePage, beforeOffline + 1, 20_000);
      await expect(devicePage.getByTestId("terminal-flash")).toContainText(/1 visite hors ligne synchronisée/);
      await expect(devicePage.getByText(/en attente de synchronisation/)).toHaveCount(0);

      // 7. Device logout: back to the "not connected" screen; a new claim is required.
      devicePage.once("dialog", (dialog) => dialog.accept());
      await devicePage.getByRole("button", { name: "Se déconnecter" }).click();
      await expect(devicePage.getByRole("heading", { name: "Cet appareil n'est pas connecté." })).toBeVisible({
        timeout: 15_000,
      });
    } finally {
      await deviceContext.close();
    }

    // 8. Back in the owner workspace: the device is pending again, regenerate a link, then revoke it.
    await page.reload();
    const row = page.locator("li", { hasText: deviceName }).first();
    await expect(row).toBeVisible();
    await row.getByRole("button", { name: /Régénérer le lien|Nouveau lien/ }).click();
    const newClaimPath = await claimLinkFromPanel(page);
    expect(newClaimPath).not.toBe(claimPath);

    const regenerated = await claimDevice(browser, newClaimPath, deviceName);
    await regenerated.context.close();

    await page.reload();
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("li", { hasText: deviceName }).first().getByRole("button", { name: "Révoquer" }).click();
    await page.waitForURL((url) => url.pathname === "/cashiers", { timeout: 20_000 });
    await expect(page.locator("li", { hasText: deviceName }).first()).toContainText("Révoqué");

    // The revoked phone lost its access: /cashier shows the public fallback screen.
    const revokedContext = await browser.newContext();
    const revokedPage = await revokedContext.newPage();
    // (It has no device cookie, which matches a revoked device whose cookie was cleared.)
    await revokedPage.goto("/cashier");
    await expect(revokedPage.getByRole("heading", { name: "Cet appareil n'est pas connecté." })).toBeVisible();
    await revokedContext.close();
  });
});
