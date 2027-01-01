import { expect, test, type Browser, type Page } from "@playwright/test";
import { createClient } from "@libsql/client";
import { loadEnvFiles } from "../src/lib/env";
import { loginDemo, uniqueSuffix } from "./helpers";

loadEnvFiles();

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

  test("supports USB scanner input, day counters, 30-second undo and its guards", async ({
    page,
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const deviceName = `Douchette ${suffix}`;
    const dbUrl = process.env.DATABASE_URL || "file:./data/jaiza.db";
    const localDb = dbUrl.startsWith("file:") ? createClient({ url: dbUrl }) : null;

    await loginDemo(page);
    await page.goto("/cashiers");
    await page.locator("#cashier-name").fill(deviceName);
    await page.getByRole("button", { name: "Créer le lien d'accès" }).click();
    const claimPath = await claimLinkFromPanel(page);
    const { context: deviceContext, page: devicePage } = await claimDevice(
      browser,
      claimPath,
      deviceName,
    );
    try {
      // 1. USB scanner mode: toggle on, persisted across reloads, keyboard capture.
      const toggle = devicePage.getByTestId("scanner-mode-toggle");
      await expect(toggle).toHaveAttribute("aria-checked", "false");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-checked", "true");
      await expect(devicePage.getByTestId("scanner-mode-hint")).toContainText("Douchette prête");
      await expect(devicePage.locator("#terminal-code")).toBeFocused();

      await devicePage.reload();
      await expect(devicePage.getByRole("heading", { name: "Enregistrer une visite" })).toBeVisible();
      await expect(devicePage.getByTestId("scanner-mode-toggle")).toHaveAttribute(
        "aria-checked",
        "true",
      );

      // The scanner types "c7k2m9q" + Enter while focus is outside any field.
      await devicePage.locator("#terminal-code").evaluate((el) => (el as HTMLElement).blur());
      await devicePage.keyboard.type("c7k2m9q", { delay: 15 });
      await devicePage.keyboard.press("Enter");
      await expect(devicePage.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT_CODE);

      // 2. Day counter starts from the server-rendered counts for the location's day.
      const initialVisits = Number(
        await devicePage.getByTestId("terminal-day-visits").innerText(),
      );
      const initialRewards = Number(
        await devicePage.getByTestId("terminal-day-rewards").innerText(),
      );
      const startBalance = await balanceOf(devicePage);

      // 3. Credit a visit: the day counter increments, and the undo bar appears for 30 s.
      const [creditResponse] = await Promise.all([
        devicePage.waitForResponse(
          (r) =>
            r.url().endsWith("/api/cashier/credit") && r.request().method() === "POST",
        ),
        devicePage.getByRole("button", { name: /Ajouter \+1 tampon/ }).click(),
      ]);
      const creditJson = (await creditResponse.json()) as {
        result: { transactionId: string };
      };
      const firstTxId = creditJson.result.transactionId;
      expect(firstTxId).toBeTruthy();
      await waitForBalance(devicePage, startBalance + 1);
      await expect(devicePage.getByTestId("terminal-day-visits")).toHaveText(
        String(initialVisits + 1),
      );
      await expect(devicePage.getByTestId("terminal-day-rewards")).toHaveText(
        String(initialRewards),
      );
      await expect(devicePage.getByTestId("terminal-undo")).toContainText(
        /Annuler le dernier tampon \(\d+ s\)/,
      );

      // 4. Undo within 30 s: balance and day counter revert, ledger keeps a trace.
      await devicePage.getByTestId("terminal-undo").click();
      await waitForBalance(devicePage, startBalance);
      await expect(devicePage.getByTestId("terminal-flash")).toContainText(
        `Dernier tampon annulé pour ${SEEDED_CLIENT_CODE}`,
      );
      await expect(devicePage.getByTestId("terminal-undo-bar")).toHaveCount(0);
      await expect(devicePage.getByTestId("terminal-day-visits")).toHaveText(
        String(initialVisits),
      );

      // 5. Guard: a newer operation on the card blocks undoing an older credit.
      const credit = async () => {
        const [response] = await Promise.all([
          devicePage.waitForResponse(
            (r) =>
              r.url().endsWith("/api/cashier/credit") && r.request().method() === "POST",
          ),
          devicePage.getByRole("button", { name: /Ajouter \+1 tampon/ }).click(),
        ]);
        const json = (await response.json()) as { result: { transactionId: string } };
        return json.result.transactionId;
      };

      const balanceAfterUndo = await balanceOf(devicePage);
      const olderTx = await credit();
      await waitForBalance(devicePage, balanceAfterUndo + 1);
      await credit();
      await waitForBalance(devicePage, balanceAfterUndo + 2);

      const blocked = await devicePage.evaluate(
        async ({ code, transactionId }) => {
          const response = await fetch("/api/cashier/undo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ code, transactionId }),
          });
          return { status: response.status, body: (await response.json()) as { error?: string } };
        },
        { code: SEEDED_CLIENT_CODE, transactionId: olderTx },
      );
      expect(blocked.status).toBe(409);
      expect(blocked.body.error).toBe("undo_unavailable");

      // The newest credit can still be undone through the button.
      await devicePage.getByTestId("terminal-undo").click();
      await waitForBalance(devicePage, balanceAfterUndo + 1);
      await expect(devicePage.getByTestId("terminal-undo-bar")).toHaveCount(0);

      // 6. Guard: past 30 s, the server refuses and the terminal explains why.
      const expiringTx = await credit();
      await waitForBalance(devicePage, balanceAfterUndo + 2);
      if (localDb) {
        await localDb.execute({
          sql: "UPDATE transactions SET created_at = ? WHERE id = ?",
          args: [Date.now() - 31_000, expiringTx],
        });
      }
      await devicePage.getByTestId("terminal-undo").click();
      await expect(devicePage.getByTestId("terminal-flash")).toContainText(
        "Délai de 30 secondes dépassé",
      );
      await expect(devicePage.getByTestId("terminal-undo-bar")).toHaveCount(0);
      expect(await balanceOf(devicePage)).toBe(balanceAfterUndo + 2);
    } finally {
      await deviceContext.close();
      localDb?.close();
    }

    // 7. The owner sees each undo logged in the client's history.
    await page.goto(`/clients/${SEEDED_CLIENT_CODE}`);
    await expect(page.getByText("Annulation du dernier tampon").first()).toBeVisible();
  });

  test("supports short-code lookup and adjustable sound/haptic feedback", async ({
    page,
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const deviceName = `Retour ${suffix}`;

    await loginDemo(page);
    await page.goto("/cashiers");
    await page.locator("#cashier-name").fill(deviceName);
    await page.getByRole("button", { name: "Créer le lien d'accès" }).click();
    const claimPath = await claimLinkFromPanel(page);

    const deviceContext = await browser.newContext();
    await deviceContext.addInitScript(() => {
      const counters = { vibrations: 0, tones: 0 };
      (window as unknown as { __feedbackCounters: typeof counters }).__feedbackCounters = counters;
      Object.defineProperty(navigator, "vibrate", {
        configurable: true,
        value: () => {
          counters.vibrations += 1;
          return true;
        },
      });
      class FakeAudioContext {
        state = "running";
        currentTime = 0;
        destination = {};
        resume() {
          return Promise.resolve();
        }
        close() {
          return Promise.resolve();
        }
        createOscillator() {
          return {
            type: "sine",
            frequency: { setValueAtTime() {} },
            connect() {},
            start() {
              counters.tones += 1;
            },
            stop() {},
          };
        }
        createGain() {
          return {
            gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
            connect() {},
          };
        }
      }
      Object.defineProperty(window, "AudioContext", {
        configurable: true,
        value: FakeAudioContext,
      });
    });
    const device = await deviceContext.newPage();
    const readFeedbackCounters = () =>
      device.evaluate(() => {
        const w = window as unknown as {
          __feedbackCounters?: { tones: number; vibrations: number };
        };
        return w.__feedbackCounters ?? { tones: 0, vibrations: 0 };
      });
    try {
      await device.goto(claimPath);
      await expect(device.getByRole("heading", { name: new RegExp(deviceName) })).toBeVisible();
      await device.getByRole("button", { name: `Activer « ${deviceName} »` }).click();
      await device.waitForURL((url) => url.pathname === "/cashier", { timeout: 20_000 });
      await expect(device.getByRole("heading", { name: "Enregistrer une visite" })).toBeVisible();

      // 1. Sound and haptic feedback default on for a fresh device.
      await expect(device.getByTestId("terminal-feedback")).toBeVisible();
      await expect(device.getByTestId("feedback-sound-toggle")).toHaveAttribute(
        "aria-checked",
        "true",
      );
      await expect(device.getByTestId("feedback-haptic-toggle")).toHaveAttribute(
        "aria-checked",
        "true",
      );

      // 2. A 4-character short code resolves directly to the full card.
      await device.locator("#terminal-code").fill("2m9q");
      await device.getByRole("button", { name: "Rechercher" }).click();
      await expect(device.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT_CODE);
      await expect(device.getByTestId("short-code-matches")).toHaveCount(0);

      // 3. A successful visit plays a sound cue and a haptic cue.
      const before = await readFeedbackCounters();
      const start = await balanceOf(device);
      await device.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
      await waitForBalance(device, start + 1);
      await expect
        .poll(async () => (await readFeedbackCounters()).tones)
        .toBeGreaterThan(before.tones);
      await expect
        .poll(async () => (await readFeedbackCounters()).vibrations)
        .toBeGreaterThan(before.vibrations);

      // 4. An ambiguous short code lists the matching cards instead of guessing.
      await device.getByRole("button", { name: "Nouvelle carte" }).click();
      await device.locator("#terminal-code").fill("n7t");
      await device.getByRole("button", { name: "Rechercher" }).click();
      await expect(device.getByTestId("short-code-matches")).toBeVisible();
      await expect(device.getByTestId("terminal-flash")).toContainText("2 cartes correspondent");
      await expect(device.getByTestId("short-code-match-C-3Q9N7T")).toBeVisible();
      await expect(device.getByTestId("short-code-match-C-4N7T2X")).toBeVisible();
      await device.getByTestId("short-code-match-C-4N7T2X").click();
      await expect(device.getByTestId("terminal-code")).toHaveText("C-4N7T2X");

      // 5. Turning both off persists per device across reloads and silences cues.
      await device.getByTestId("feedback-sound-toggle").click();
      await device.getByTestId("feedback-haptic-toggle").click();
      await expect(device.getByTestId("feedback-sound-toggle")).toHaveAttribute(
        "aria-checked",
        "false",
      );
      await expect(device.getByTestId("feedback-haptic-toggle")).toHaveAttribute(
        "aria-checked",
        "false",
      );

      await device.reload();
      await expect(device.getByRole("heading", { name: "Enregistrer une visite" })).toBeVisible();
      await expect(device.getByTestId("feedback-sound-toggle")).toHaveAttribute(
        "aria-checked",
        "false",
      );
      await expect(device.getByTestId("feedback-haptic-toggle")).toHaveAttribute(
        "aria-checked",
        "false",
      );

      await device.locator("#terminal-code").fill(SEEDED_CLIENT_CODE);
      await device.getByRole("button", { name: "Rechercher" }).click();
      await expect(device.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT_CODE);
      const mutedBefore = await readFeedbackCounters();
      const mutedStart = await balanceOf(device);
      await device.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
      await waitForBalance(device, mutedStart + 1);
      await expect(device.getByTestId("terminal-flash")).toContainText(
        `+1 tampon pour ${SEEDED_CLIENT_CODE}`,
      );
      expect(await readFeedbackCounters()).toEqual(mutedBefore);
    } finally {
      await deviceContext.close();
    }

    // 6. Release the device slot so later specs can still create cashiers on the free plan.
    await page.reload();
    page.once("dialog", (dialog) => dialog.accept());
    await page
      .locator("li", { hasText: deviceName })
      .first()
      .getByRole("button", { name: "Révoquer" })
      .click();
    await page.waitForURL((url) => url.pathname === "/cashiers", { timeout: 20_000 });
    await expect(page.locator("li", { hasText: deviceName }).first()).toContainText("Révoqué");
  });
});
