import { expect, request, test } from "@playwright/test";
import { loginDemo } from "./helpers";

const COOKIE_URL = "http://localhost:3000/";
const SEEDED_CLIENT = "C-7K2M9Q";

async function assertNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function numericKpi(page: import("@playwright/test").Page, testId: string): Promise<number> {
  const raw = await page.getByTestId(testId).innerText();
  const cleaned = raw.replace(/[^\d]/g, "");
  expect(cleaned.length).toBeGreaterThan(0);
  return Number(cleaned);
}

test.describe("Analytics — charts, retention, top clients and exports", () => {
  test("shows KPIs, SVG charts, retention cohorts and top clients for the seeded data", async ({
    page,
  }) => {
    await loginDemo(page);
    await page.goto("/analytics");

    await expect(page.getByRole("heading", { name: "Analytique", level: 1, exact: true })).toBeVisible();

    // Period selector: 30 days is active by default.
    const selector = page.getByRole("group", { name: "Période analysée" });
    await expect(selector.getByRole("link", { name: "Afficher les 30 derniers jours" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    // KPI cards are real numbers computed from the seeded transactions.
    const visits30 = await numericKpi(page, "kpi-visits");
    expect(visits30).toBeGreaterThan(0);
    const active30 = await numericKpi(page, "kpi-active-clients");
    expect(active30).toBeGreaterThan(0);
    await expect(page.getByTestId("kpi-retention")).toHaveText(/%$/);
    await expect(page.getByTestId("kpi-redemption")).toHaveText(/%$/);

    // Hand-built SVG charts (no charting library): 30 daily bars + 24 hourly bars.
    const dailyChart = page.getByTestId("daily-chart");
    await expect(dailyChart).toBeVisible();
    expect(await dailyChart.locator("rect").count()).toBe(30);
    await expect(page.getByRole("heading", { name: "Visites par jour", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Visites par heure", level: 2 })).toBeVisible();
    const hourlyChart = page.getByTestId("hourly-chart");
    await expect(hourlyChart).toBeVisible();
    expect(await hourlyChart.locator("rect").count()).toBe(24);
    await expect(page.getByText(/^Pic à \d{2}h–\d{2}h : \d+$/)).toBeVisible();

    // Retention cohorts list six months and at least one seeded cohort returned.
    await expect(page.getByRole("heading", { name: "Rétention par cohorte", level: 2 })).toBeVisible();
    expect(await page.locator('div[role="img"][aria-label*="revenus"]').count()).toBe(6);
    await expect(page.locator('div[role="img"][aria-label*="revenus"]').first()).toBeVisible();

    // Top clients: ranked rows linking to client cards.
    await expect(page.getByRole("heading", { name: "Top clients de la période", level: 2 })).toBeVisible();
    const topSection = page.locator("section", {
      has: page.getByRole("heading", { name: "Top clients de la période", level: 2 }),
    });
    const rows = topSection.locator("ul > li");
    expect(await rows.count()).toBeGreaterThan(0);
    await expect(rows.getByRole("link", { name: /Voir la fiche de C-/ }).first()).toBeVisible();
    await expect(rows.getByRole("link", { name: "Voir la fiche de C-9D3W6H" })).toBeVisible();

    // Switching to 90 days widens the window: 90 daily bars and at least as many visits.
    // (The seeded visits all fall in the last 14 days, so the 30-day window already holds them.)
    await selector.getByRole("link", { name: "Afficher les 90 derniers jours" }).click();
    await expect(page).toHaveURL(/\/analytics\?range=90$/);
    await expect(
      selector.getByRole("link", { name: "Afficher les 90 derniers jours" }),
    ).toHaveAttribute("aria-current", "true");
    const visits90 = await numericKpi(page, "kpi-visits");
    expect(visits90).toBeGreaterThanOrEqual(visits30);
    expect(await page.getByTestId("daily-chart").locator("rect").count()).toBe(90);

    // 365 days: a third period with one bar per day.
    await selector.getByRole("link", { name: "Afficher les 365 derniers jours" }).click();
    await expect(page).toHaveURL(/\/analytics\?range=365$/);
    expect(await page.getByTestId("daily-chart").locator("rect").count()).toBe(365);
  });

  test("exports the analytics CSV and the monthly PDF report", async ({ page }) => {
    await loginDemo(page);
    await page.goto("/analytics?range=30");

    // CSV export: attachment with the sections, indicators, daily/hourly series and top clients.
    const [csvDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("link", { name: "Exporter en CSV" }).click(),
    ]);
    expect(csvDownload.suggestedFilename()).toBe("jaiza-analytique-cafe-zellige-30j.csv");
    const csvPath = await csvDownload.path();
    expect(csvPath).not.toBeNull();
    const fs = await import("node:fs");
    const csv = fs.readFileSync(csvPath!, "utf8");
    expect(csv).toContain("section,cle,valeur,detail");
    expect(csv).toContain("periode,jours,30,");
    expect(csv).toMatch(/indicateur,visites,\d+,/);
    expect(csv).toMatch(/indicateur,taux_retention,\d+,%/);
    expect(csv).toMatch(/indicateur,taux_remise,\d+,%/);
    expect(csv).toMatch(/visites_par_jour,\d{4}-\d{2}-\d{2},\d+,/);
    expect(csv).toMatch(/visites_par_heure,\d{2}h,\d+,/);
    expect(csv).toMatch(/meilleur_client,1,C-[A-Z0-9]{6},/);
    expect(csv).toMatch(new RegExp(`meilleur_client,\\d+,${SEEDED_CLIENT},`));
    expect(csv).not.toContain("email");
    expect(csv).not.toContain("@example.ma");

    // PDF export: the form downloads a real PDF from the monthly report endpoint.
    const [pdfDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Télécharger le PDF" }).click(),
    ]);
    expect(pdfDownload.suggestedFilename()).toMatch(/^jaiza-rapport-\d{4}-\d{2}\.pdf$/);
    const pdfPath = await pdfDownload.path();
    expect(pdfPath).not.toBeNull();
    const pdfBytes = fs.readFileSync(pdfPath!);
    expect(pdfBytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdfBytes.subarray(-6).toString("latin1")).toContain("%%EOF");

    // Response headers say application/pdf and the body is not empty.
    const report = await page.request.get("/api/analytics/report?month=2026-13");
    expect(report.status()).toBe(200);
    expect(report.headers()["content-type"]).toContain("application/pdf");
    expect(report.headers()["content-disposition"]).toMatch(/attachment; filename="jaiza-rapport-\d{4}-\d{2}\.pdf"/);
    const body = await report.body();
    expect(body.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(body.length).toBeGreaterThan(2000);

    // An earlier month still produces a valid report (possibly empty).
    const earlier = await page.request.get("/api/analytics/report?month=2025-01");
    expect(earlier.status()).toBe(200);
    expect((await earlier.body()).subarray(0, 5).toString("latin1")).toBe("%PDF-");

    // English report locale also works.
    await page.context().addCookies([{ name: "jaiza-locale", value: "en", url: COOKIE_URL }]);
    const english = await page.request.get("/api/analytics/report");
    expect(english.status()).toBe(200);
    expect((await english.body()).subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });

  test("CSV and PDF exports reject anonymous requests", async () => {
    const anon = await request.newContext({ baseURL: "http://localhost:3000" });
    try {
      const csv = await anon.get("/api/analytics/export");
      expect(csv.status()).toBe(401);
      const pdf = await anon.get("/api/analytics/report");
      expect(pdf.status()).toBe(401);
    } finally {
      await anon.dispose();
    }
  });

  test("renders in English and Arabic (RTL) on desktop and phone without overflow", async ({
    page,
    browser,
  }) => {
    await loginDemo(page);
    await page.context().addCookies([{ name: "jaiza-locale", value: "en", url: COOKIE_URL }]);
    await page.goto("/analytics");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { name: "Analytics", level: 1, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Export CSV" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Visits per day", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Visits per hour", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Retention by cohort", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Top clients this period", level: 2 })).toBeVisible();
    await expect(page.getByRole("button", { name: "Download PDF" })).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.context().addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
    await page.goto("/analytics");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveCSS("direction", "rtl");
    await expect(page.getByRole("heading", { name: "التحليلات", level: 1, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "تصدير CSV" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "الزيارات حسب اليوم", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "الزيارات حسب الساعة", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "الاحتفاظ حسب الدفعة", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "أفضل العملاء خلال الفترة", level: 2 })).toBeVisible();
    await expect(page.getByRole("button", { name: "تحميل PDF" })).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // Arabic phone: charts and top clients fit inside the viewport.
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: "fr-FR",
      timezoneId: "Africa/Casablanca",
    });
    const phone = await context.newPage();
    await loginDemo(phone);
    await context.addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
    await phone.goto("/analytics");
    await expect(phone.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(phone.getByRole("heading", { name: "التحليلات", level: 1, exact: true })).toBeVisible();
    await expect(phone.getByTestId("daily-chart")).toBeVisible();
    await expect(phone.getByTestId("hourly-chart")).toBeVisible();
    await phone.getByRole("button", { name: "فتح القائمة" }).click();
    const dialog = phone.getByRole("dialog", { name: "قائمة التنقل" });
    await expect(dialog.getByRole("link", { name: /التحليلات/ })).toBeVisible();
    await phone.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await assertNoHorizontalOverflow(phone);
    await context.close();
  });
});
