/**
 * Captures the README / portfolio screenshots with Playwright.
 *
 * Usage:
 *   npm run dev            (in one terminal)
 *   npm run screenshots    (in another; set BASE_URL to target another server)
 *
 * The script re-seeds the local demo database before and after the run, so the
 * captured data is always the pristine demo dataset (Café Zellige, 12 clients…)
 * and your local demo is left in a clean state afterwards.
 */
import fs from "node:fs";
import path from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
import { loadEnvFiles } from "../src/lib/env";
import { seedDemoData } from "./seed";

loadEnvFiles();

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const OUT = path.join(process.cwd(), "docs", "screenshots");
const DEMO_EMAIL = process.env.DEMO_EMAIL || "demo@jaiza.app";
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "demo1234";
const SEEDED_CLIENT = "C-7K2M9Q";

async function settle(page: Page) {
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  // Let CSS entrance animations finish before taking the picture.
  await page.waitForTimeout(800);
}

async function capture(page: Page, filename: string, options: { fullPage?: boolean } = {}) {
  await settle(page);
  const file = path.join(OUT, filename);
  await page.screenshot({
    path: file,
    fullPage: options.fullPage ?? false,
    animations: "disabled",
  });
  const kb = Math.round(fs.statSync(file).size / 1024);
  console.log(`  ✓ ${filename} (${kb} Ko)`);
}

async function open(page: Page, pathname: string) {
  await page.goto(`${BASE}${pathname}`, { waitUntil: "load", timeout: 60_000 });
}

async function ensureServer() {
  try {
    const response = await fetch(`${BASE}/api/health`);
    if (!response.ok) throw new Error(`health check returned ${response.status}`);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Impossible de joindre ${BASE}/api/health (${reason}). Lancez « npm run dev » dans un autre terminal, ou définissez BASE_URL.`,
    );
  }
}

async function seedFresh(label: string) {
  console.log(`• ${label}`);
  await seedDemoData();
  const { closeDb } = await import("../src/db/index");
  await closeDb();
}

async function loginOwner(page: Page) {
  await open(page, "/login");
  await page.locator("#login-email").fill(DEMO_EMAIL);
  await page.locator('input[name="password"]').fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL((url) => url.pathname === "/dashboard", { timeout: 30_000 });
}

async function takeClaimLink(page: Page): Promise<string> {
  const panel = page.locator("section", { hasText: "Lien à usage unique" });
  await panel.waitFor({ state: "visible", timeout: 15_000 });
  const href = await panel.getByRole("link", { name: "Ouvrir" }).getAttribute("href");
  if (!href) throw new Error("Le panneau du lien caissier n'a pas de lien « Ouvrir ».");
  const url = new URL(href, BASE);
  return url.pathname;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  await ensureServer();
  await seedFresh("Préparation des données de démonstration…");

  // The "chromium" channel uses the full Chromium build Playwright installs (new headless mode).
  const browser: Browser = await chromium.launch({ channel: "chromium" });
  try {
    /* ---------------------------- Public (desktop) --------------------------- */
    const publicContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
    });
    const publicPage = await publicContext.newPage();
    publicPage.setDefaultTimeout(30_000);

    await open(publicPage, "/");
    await capture(publicPage, "01-landing.png");

    // Scrolled once so the floating glass pill is seen over the content.
    await publicPage.evaluate(() => window.scrollTo(0, 720));
    await capture(publicPage, "22-glass-header.png");

    // Accueil & acquisition: guided tour (real GIF) and interactive calculator.
    await publicPage
      .locator("#visite")
      .evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 8 }));
    await publicPage.waitForTimeout(700);
    await capture(publicPage, "41-landing-tour.png");

    await publicPage
      .locator("#calculateur")
      .evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 8 }));
    await publicPage.waitForTimeout(900);
    await capture(publicPage, "42-landing-calculator.png");

    await open(publicPage, "/offline");
    await publicPage.getByRole("heading", { name: "Vous êtes hors ligne." }).waitFor();
    await capture(publicPage, "35-offline.png");

    /* ------------------------------ Owner space ------------------------------ */
    const ownerContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
    });
    const owner = await ownerContext.newPage();
    owner.setDefaultTimeout(30_000);
    await loginOwner(owner);

    await open(owner, "/dashboard");
    await owner.getByRole("heading", { level: 1 }).waitFor();
    await capture(owner, "02-dashboard.png");

    await open(owner, "/clients");
    await owner.getByRole("heading", { name: "Clients", exact: true }).waitFor();
    await capture(owner, "03-clients.png");

    await open(owner, `/clients/${SEEDED_CLIENT}`);
    await owner.getByRole("heading", { level: 1 }).waitFor();
    await capture(owner, "04-client-detail.png");

    await open(owner, "/rewards");
    await owner.getByRole("heading", { name: "Récompenses", exact: true }).waitFor();
    await capture(owner, "05-rewards.png");

    await open(owner, "/program");
    await owner.getByRole("heading", { name: "Règles du programme" }).waitFor();
    await capture(owner, "06-program.png");

    // Scrolled to the customer-facing recap: bonuses, happy hour and tiers.
    await owner.locator("#rules-summary-title").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await capture(owner, "36-program-rules.png");

    await open(owner, "/branding");
    await owner.getByRole("heading", { name: "Identité de la carte" }).waitFor();
    await capture(owner, "07-branding.png");

    await open(owner, "/analytics");
    await owner.getByRole("heading", { name: "Analytique", level: 1 }).waitFor();
    await owner.getByTestId("daily-chart").waitFor();
    await capture(owner, "37-analytics.png");

    await open(owner, "/qr");
    await owner.getByRole("heading", { name: "QR & affiche" }).waitFor();
    await capture(owner, "08-qr.png");

    // Show the one-time claim link panel so the screenshot explains the device flow.
    await open(owner, "/cashiers");
    await owner.getByRole("heading", { name: "Caissiers" }).waitFor();
    await owner.getByRole("button", { name: /Nouveau lien|Régénérer le lien/ }).first().click();
    const claimPath = await takeClaimLink(owner);
    await capture(owner, "09-cashiers.png");

    await open(owner, "/subscription");
    await owner.getByRole("heading", { name: "Abonnement", exact: true }).waitFor();
    await capture(owner, "10-subscription.png");

    // The demo account is Free by default: unlock Pro (simulated) to capture the
    // automations manager with its seeded rules and send log. The seed is replayed
    // at the end of this script, so the demo returns to the Free plan.
    await owner.getByRole("button", { name: "Activer Pro mensuel" }).click();
    await owner
      .locator(".alert")
      .filter({ hasText: "Bienvenue dans Jaiza Pro" })
      .waitFor({ state: "visible" });
    await open(owner, "/automations");
    await owner.getByRole("heading", { name: "Automatisations", exact: true }).waitFor();
    await owner.getByTestId("automation-rule-card").first().waitFor();
    await capture(owner, "38-automations.png");

    await open(owner, "/settings");
    await owner.getByRole("heading", { name: "Réglages", exact: true }).waitFor();
    await capture(owner, "27-settings-language.png");

    // Google reviews: enable the option for the demo merchant (the seed reset at the end
    // turns it back off) and capture the client-facing prompt on a seeded card.
    await owner.getByTestId("settings-google-reviews").scrollIntoViewIfNeeded();
    await owner.locator("#settings-google-review-url").fill("https://www.google.com/maps/place/Cafe+Zellige");
    await owner.locator("#settings-google-review-enabled").check();
    await owner.getByRole("button", { name: "Enregistrer les avis Google" }).click();
    await owner
      .locator(".alert")
      .filter({ hasText: "Avis Google activés." })
      .waitFor({ state: "visible" });
    const links = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "data", "demo-links.json"), "utf8"),
    ) as { cardPaths: Record<string, string> };
    const seededCardPath = links.cardPaths[SEEDED_CLIENT];
    await owner.goto(`${BASE}${seededCardPath}`, { waitUntil: "load", timeout: 60_000 });
    await owner.getByTestId("card-google-review").waitFor({ state: "visible" });
    await owner.getByTestId("card-google-review").scrollIntoViewIfNeeded();
    await capture(owner, "39-google-reviews.png");

    // Referral: enable the option in programme rules (the seed reset at the end turns it
    // back off) and capture the share section on the same seeded card.
    await open(owner, "/program");
    await owner.getByRole("heading", { name: "Règles du programme" }).waitFor();
    const referralSection = owner.getByTestId("program-referral");
    await referralSection.scrollIntoViewIfNeeded();
    await referralSection.getByRole("switch", { name: "Activer le parrainage" }).click();
    await owner.locator("#program-referral-referrer").fill("2");
    await owner.locator("#program-referral-referee").fill("1");
    await owner.locator("#program-referral-cap").fill("10");
    await owner.getByRole("button", { name: "Enregistrer les règles" }).click();
    await owner
      .locator(".alert")
      .filter({ hasText: "Programme enregistré." })
      .waitFor({ state: "visible" });
    await owner.goto(`${BASE}${seededCardPath}`, { waitUntil: "load", timeout: 60_000 });
    await owner.getByTestId("card-referral").waitFor({ state: "visible" });
    await owner.getByTestId("card-referral").scrollIntoViewIfNeeded();
    await capture(owner, "40-referral.png");

    // Multi-location, team roles and activity journal.
    await open(owner, "/locations");
    await owner.getByRole("heading", { name: "Points de vente", level: 1 }).waitFor();
    await capture(owner, "44-locations.png");

    await open(owner, "/team");
    await owner.getByRole("heading", { name: "Équipe", level: 1 }).waitFor();
    await capture(owner, "45-team.png");

    await open(owner, "/activity");
    await owner.getByRole("heading", { name: "Journal d'activité", level: 1 }).waitFor();
    await capture(owner, "46-activity.png");

    await ownerContext.close();

    /* ---------------------------- Arabic RTL (desktop) ------------------------ */
    const arabicContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
    });
    const arabic = await arabicContext.newPage();
    arabic.setDefaultTimeout(30_000);
    await loginOwner(arabic);
    await arabicContext.addCookies([{ name: "jaiza-locale", value: "ar", url: BASE }]);

    await open(arabic, "/dashboard");
    await arabic.getByRole("heading", { name: "جاهزون للمكافأة" }).waitFor();
    await capture(arabic, "28-arabic-dashboard.png");

    await open(arabic, "/clients");
    await arabic.getByRole("heading", { name: "العملاء", exact: true }).waitFor();
    await capture(arabic, "29-arabic-clients.png");
    await arabicContext.close();

    /* ------------------------------ Cashier phone ---------------------------- */
    const cashierContext = await browser.newContext({
      viewport: { width: 1360, height: 1040 },
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
    });
    const cashier = await cashierContext.newPage();
    cashier.setDefaultTimeout(30_000);

    await open(cashier, claimPath);
    await cashier.getByRole("heading", { name: /Bonjour, Comptoir 1/ }).waitFor();
    await capture(cashier, "11-cashier-claim.png");

    await cashier.getByRole("button", { name: /Activer « Comptoir 1 »/ }).click();
    await cashier.waitForURL((url) => url.pathname === "/cashier", { timeout: 30_000 });
    await cashier.getByRole("heading", { name: "Enregistrer une visite" }).waitFor();

    await cashier.getByTestId("scanner-mode-toggle").click();
    await cashier.locator("#terminal-code").fill(SEEDED_CLIENT);
    await cashier.getByRole("button", { name: "Rechercher" }).click();
    await cashier.getByTestId("terminal-code").waitFor();
    await capture(cashier, "12-cashier-terminal.png");

    await cashier.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
    await cashier.getByTestId("terminal-undo").waitFor();
    await cashier.evaluate(() => window.scrollTo(0, 0));
    await capture(cashier, "43-cashier-undo.png");
    await cashier.getByTestId("terminal-undo").click();
    await cashier.getByTestId("terminal-undo-bar").waitFor({ state: "detached" });

    // Same device terminal in Arabic (RTL).
    await cashierContext.addCookies([{ name: "jaiza-locale", value: "ar", url: BASE }]);
    await open(cashier, "/cashier");
    await cashier.getByRole("heading", { name: "تسجيل زيارة" }).waitFor();
    await cashier.locator("#terminal-code").fill(SEEDED_CLIENT);
    await cashier.getByRole("button", { name: "ابحث" }).click();
    await cashier.getByTestId("terminal-code").waitFor();
    await capture(cashier, "33-arabic-cashier.png");
    await cashierContext.close();

    /* ----------------------------- Join → web card --------------------------- */
    await open(publicPage, "/j/cafe-zellige");
    await publicPage.getByRole("heading", { name: "Obtenez votre carte" }).waitFor();
    await capture(publicPage, "13-join.png");

    await publicPage.locator("#join-email").fill("amina.benali@example.ma");
    await publicPage.locator('input[name="termsAccepted"]').check();
    await publicPage.locator('input[name="privacyAccepted"]').check();
    await publicPage.getByRole("button", { name: "Obtenir ma carte" }).click();
    await publicPage.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 30_000 });
    await publicPage.getByText("Bienvenue ! Votre carte est prête.").waitFor();
    const cardUrl = publicPage.url();
    await capture(publicPage, "14-card.png");
    await publicContext.close();

    /* --------------------------- Arabic RTL (public) ------------------------- */
    const arabicPublicContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
    });
    const arabicPublic = await arabicPublicContext.newPage();
    arabicPublic.setDefaultTimeout(30_000);
    await arabicPublicContext.addCookies([{ name: "jaiza-locale", value: "ar", url: BASE }]);

    await open(arabicPublic, "/");
    await arabicPublic.getByRole("heading", { level: 1 }).waitFor();
    await capture(arabicPublic, "31-arabic-landing.png");

    await arabicPublic.goto(cardUrl, { waitUntil: "load", timeout: 60_000 });
    await arabicPublic.getByText("مرحباً! بطاقتك جاهزة.").waitFor();
    await capture(arabicPublic, "32-arabic-card.png");
    await arabicPublicContext.close();

    /* --------------------------------- Mobile -------------------------------- */
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
    });
    const mobile = await mobileContext.newPage();
    mobile.setDefaultTimeout(30_000);

    await open(mobile, "/");
    await capture(mobile, "15-mobile-landing.png");

    await mobile.goto(cardUrl, { waitUntil: "load", timeout: 60_000 });
    await mobile.getByText("Bienvenue ! Votre carte est prête.").waitFor();
    await capture(mobile, "16-mobile-card.png");

    // Merchant space on a phone: glass pill top bar, then the menu panel open.
    await loginOwner(mobile);
    await open(mobile, "/dashboard");
    await mobile.getByRole("heading", { level: 1 }).waitFor();
    await capture(mobile, "24-mobile-merchant.png");
    await mobile.getByRole("button", { name: "Ouvrir le menu" }).click();
    await mobile.getByRole("dialog", { name: "Menu de navigation" }).waitFor();
    await mobile.waitForTimeout(450);
    await capture(mobile, "25-mobile-menu.png");

    // Arabic RTL merchant dashboard on a phone.
    await mobileContext.addCookies([{ name: "jaiza-locale", value: "ar", url: BASE }]);
    await open(mobile, "/dashboard");
    await mobile.getByRole("heading", { name: "جاهزون للمكافأة" }).waitFor();
    await capture(mobile, "30-mobile-arabic-dashboard.png");

    await open(mobile, "/");
    await mobile.getByRole("heading", { level: 1 }).waitFor();
    await capture(mobile, "34-mobile-arabic-landing.png");
    await mobileContext.close();

    /* -------------------------------- Dark mode ------------------------------ */
    // The preference is stored in localStorage under "jaiza-theme"; the inline
    // script in the root layout applies it before first paint.
    const darkContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
      colorScheme: "dark",
    });
    await darkContext.addInitScript(() => {
      try {
        localStorage.setItem("jaiza-theme", "dark");
      } catch {
        /* ignore */
      }
    });
    const dark = await darkContext.newPage();
    dark.setDefaultTimeout(30_000);

    await open(dark, "/");
    await capture(dark, "17-dark-landing.png");

    await dark.evaluate(() => window.scrollTo(0, 720));
    await capture(dark, "23-dark-glass-header.png");

    await loginOwner(dark);
    await open(dark, "/dashboard");
    await dark.getByRole("heading", { level: 1 }).waitFor();
    await capture(dark, "18-dark-dashboard.png");

    // The QR poster keeps its always-light surface so it prints as intended.
    await open(dark, "/qr");
    await dark.getByRole("heading", { name: "QR & affiche" }).waitFor();
    await capture(dark, "19-dark-qr.png");

    await open(dark, "/clients");
    await dark.getByRole("heading", { name: "Clients", exact: true }).waitFor();
    await capture(dark, "20-dark-clients.png");

    await dark.goto(cardUrl, { waitUntil: "load", timeout: 60_000 });
    await dark.getByText("Bienvenue ! Votre carte est prête.").waitFor();
    await capture(dark, "21-dark-card.png");
    await darkContext.close();

    const darkMobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
      colorScheme: "dark",
    });
    await darkMobileContext.addInitScript(() => {
      try {
        localStorage.setItem("jaiza-theme", "dark");
      } catch {
        /* ignore */
      }
    });
    const darkMobile = await darkMobileContext.newPage();
    darkMobile.setDefaultTimeout(30_000);
    await loginOwner(darkMobile);
    await open(darkMobile, "/dashboard");
    await darkMobile.getByRole("heading", { level: 1 }).waitFor();
    await darkMobile.getByRole("button", { name: "Ouvrir le menu" }).click();
    await darkMobile.getByRole("dialog", { name: "Menu de navigation" }).waitFor();
    await darkMobile.waitForTimeout(450);
    await capture(darkMobile, "26-dark-mobile-menu.png");
    await darkMobileContext.close();
  } finally {
    await browser.close();
  }

  // Leave the demo database pristine (the screenshot run claimed a device and added a client).
  await seedFresh("Remise à zéro des données de démonstration…");
  console.log(`✓ ${fs.readdirSync(OUT).filter((f) => f.endsWith(".png")).length} captures enregistrées dans docs/screenshots/`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
