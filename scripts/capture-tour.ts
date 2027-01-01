/**
 * Captures the raw mobile frames used to build the guided-tour animation
 * (public/demo/guided-tour.gif + poster). Runs against a local dev server and
 * a freshly seeded database (`npm run db:seed`), then writes PNG frames and a
 * frames.json manifest to the output folder.
 *
 * Usage: tsx scripts/capture-tour.ts
 */
import { chromium, type Page } from "@playwright/test";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const BASE = (process.env.TOUR_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const OUT =
  process.env.TOUR_FRAMES_DIR ?? path.join(os.tmpdir(), "jaiza-tour-frames");

type Frame = { file: string; duration: number; step: number };

const frames: Frame[] = [];

async function settle(page: Page, ms = 500) {
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(ms);
}

/**
 * The floating header sits 12px below the top edge, so scrolled content peeks
 * through the gap above it. A small page-coloured band hides that sliver in
 * the captured frames (purely visual, removed when the browser closes).
 */
async function maskHeaderGap(page: Page) {
  await page.addStyleTag({
    content:
      "body::before{content:'';position:fixed;inset:0 0 auto 0;height:12px;background:var(--jaiza-ivory);z-index:40;pointer-events:none}",
  });
}

async function snap(page: Page, file: string, duration: number, step: number) {
  await page.screenshot({ path: path.join(OUT, file), animations: "allow" });
  frames.push({ file, duration, step });
  console.log(`frame ${file} (${duration}ms, step ${step + 1})`);
}

async function scrollToTop(page: Page, selector: string, offset = 76) {
  await page.locator(selector).first().evaluate((el, gap) => {
    const top = el.getBoundingClientRect().top + window.scrollY - gap;
    window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
  }, offset);
}

async function readBalance(page: Page): Promise<number> {
  const raw = (await page.getByTestId("terminal-balance").innerText()).trim();
  const match = raw.match(/\d+/);
  return match ? Number(match[0]) : -1;
}

async function main() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const links = JSON.parse(
    await readFile(path.join(process.cwd(), "data", "demo-links.json"), "utf8"),
  ) as { cashierClaimPath: string };

  const browser = await chromium.launch();
  const mobile = {
    viewport: { width: 480, height: 960 },
    deviceScaleFactor: 2,
    locale: "fr-FR",
    colorScheme: "light" as const,
    reducedMotion: "no-preference" as const,
  };

  try {
    /* ---------- 1. Customer joins from the QR page ---------- */
    const customerContext = await browser.newContext(mobile);
    const customer = await customerContext.newPage();

    await customer.goto(`${BASE}/j/cafe-zellige`, { waitUntil: "networkidle" });
    await maskHeaderGap(customer);
    await settle(customer, 700);
    await snap(customer, "01-join-hero.png", 1500, 0);

    await scrollToTop(customer, "#rejoindre");
    await settle(customer, 450);
    await snap(customer, "02-join-form.png", 1000, 0);

    await customer.locator("#join-first-name").fill("Salma");
    await settle(customer, 350);
    await snap(customer, "03-join-name.png", 900, 0);

    await customer.locator('input[name="termsAccepted"]').check();
    await customer.locator('input[name="privacyAccepted"]').check();
    await customer.locator("#rejoindre button[type=submit]").scrollIntoViewIfNeeded();
    await customer.evaluate(() => window.scrollBy(0, 120));
    await settle(customer, 400);
    await snap(customer, "04-join-consent.png", 1000, 0);

    await Promise.all([
      customer.waitForURL(/\/card\/[^/]+/, { timeout: 25_000 }),
      customer.locator("#rejoindre button[type=submit]").click(),
    ]);
    await customer.waitForLoadState("networkidle");
    const cardUrl = customer.url();
    const bodyText = await customer.locator("body").innerText();
    const codeMatch = bodyText.match(/C-[A-Z0-9]{6}/);
    if (!codeMatch) throw new Error("Could not read the new client code on the card page");
    const clientCode = codeMatch[0];

    /* ---------- 2. Their web card opens ---------- */
    await settle(customer, 800);
    await snap(customer, "05-card-new.png", 1900, 1);

    /* ---------- 3. Cashier stamps the visits ---------- */
    const cashierContext = await browser.newContext(mobile);
    const cashier = await cashierContext.newPage();
    await cashier.goto(`${BASE}${links.cashierClaimPath}`, { waitUntil: "networkidle" });
    await settle(cashier, 300);
    await cashier.getByRole("button", { name: /Activer/ }).click();
    await cashier.waitForURL((url) => url.pathname === "/cashier", { timeout: 25_000 });
    await cashier.locator("#terminal-code").waitFor();
    await maskHeaderGap(cashier);
    await settle(cashier, 500);

    await cashier.locator("#terminal-code").fill(clientCode);
    await cashier.getByRole("button", { name: "Rechercher" }).click();
    await cashier.getByTestId("terminal-code").filter({ hasText: clientCode }).waitFor();

    const clientPanel = cashier.locator("section", { has: cashier.getByTestId("terminal-balance") });
    async function alignPanel() {
      await clientPanel.evaluate((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
      });
    }
    await alignPanel();
    await settle(cashier, 450);
    await snap(cashier, "06-terminal-start.png", 1100, 2);

    const stampButton = cashier.getByRole("button", { name: /Ajouter \+1 tampon/ });
    for (let visit = 1; visit <= 8; visit += 1) {
      await stampButton.evaluate((el) => (el as HTMLButtonElement).click());
      await cashier.waitForFunction(
        (expected) => {
          const node = document.querySelector('[data-testid="terminal-balance"]');
          const digits = node?.textContent?.match(/\d+/)?.[0];
          return digits !== undefined && Number(digits) === expected;
        },
        visit,
        { timeout: 15_000 },
      );
      await alignPanel();
      await settle(cashier, visit === 8 ? 450 : 280);
      if (visit === 8 && (await readBalance(cashier)) !== 8) {
        throw new Error("Balance did not reach 8 stamps");
      }
      await snap(
        cashier,
        `07-stamp-${visit}.png`,
        visit === 8 ? 1600 : 320,
        2,
      );
    }

    /* ---------- 4. The customer's card shows the unlocked reward ---------- */
    await customer.goto(cardUrl, { waitUntil: "networkidle" });
    await maskHeaderGap(customer);
    await settle(customer, 900);
    await scrollToTop(customer, "main .card-pattern");
    await settle(customer, 450);
    await snap(customer, "08-card-reward.png", 2400, 3);

    await writeFile(
      path.join(OUT, "frames.json"),
      JSON.stringify({ code: clientCode, frames }, null, 2),
      "utf8",
    );
    console.log(`Done: ${frames.length} frames for ${clientCode} in ${OUT}`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
