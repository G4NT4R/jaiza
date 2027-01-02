import { expect, test, type Page } from "@playwright/test";
import { loginDemo } from "./helpers";

const COOKIE_URL = "http://localhost:3000/";
const SEEDED_CLIENT = "C-7K2M9Q";

type PageCase = {
  path: string;
  heading: string;
  level: 1 | 2;
  extra?: string[];
};

async function chooseLocale(page: Page, locale: "en" | "ar") {
  await page.context().addCookies([{ name: "jaiza-locale", value: locale, url: COOKIE_URL }]);
}

async function assertNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

test.describe("Merchant space — English and Arabic translations + RTL", () => {
  test("translates every merchant page to English and keeps the URLs stable", async ({ page }) => {
    await loginDemo(page);
    await chooseLocale(page, "en");

    const html = page.locator("html");
    const cases: PageCase[] = [
      { path: "/dashboard", heading: "Ready to reward", level: 2, extra: ["Latest activity"] },
      { path: "/analytics", heading: "Analytics", level: 1, extra: ["Visits per day", "Visits per hour"] },
      { path: "/automations", heading: "Automations", level: 1, extra: ["Proximity and geofencing"] },
      { path: "/clients", heading: "Clients", level: 1 },
      { path: `/clients/${SEEDED_CLIENT}`, heading: `Card ${SEEDED_CLIENT}`, level: 1 },
      { path: "/rewards", heading: "Rewards", level: 1 },
      { path: "/program", heading: "Programme rules", level: 1 },
      { path: "/cashiers", heading: "Cashiers", level: 1 },
      { path: "/branding", heading: "Card identity", level: 1 },
      { path: "/qr", heading: "QR & poster", level: 1 },
      { path: "/subscription", heading: "Subscription", level: 1 },
      { path: "/locations", heading: "Locations", level: 1 },
      { path: "/team", heading: "Team", level: 1 },
      { path: "/activity", heading: "Activity log", level: 1 },
      { path: "/settings", heading: "Settings", level: 1 },
      { path: "/scan", heading: "Scan a card", level: 1 },
    ];

    for (const item of cases) {
      await page.goto(item.path);
      await expect(html).toHaveAttribute("lang", "en");
      await expect(html).toHaveAttribute("dir", "ltr");
      await expect(page).toHaveURL(new RegExp(`${item.path.replace(/\//g, "\\/")}$`));
      await expect(
        page.getByRole("heading", { name: item.heading, level: item.level, exact: true }),
      ).toBeVisible();
      for (const extra of item.extra ?? []) {
        await expect(page.getByRole("heading", { name: extra, exact: true })).toBeVisible();
      }
    }

    // English unit labels, dates and plan copy follow the locale too.
    await page.goto("/program");
    await expect(page.getByText(/stamps added per visit/i).first()).toBeVisible();
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Appearance", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Language", level: 2 })).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "Interface language" })).toBeVisible();
    await page.goto("/subscription");
    await expect(
      page.getByText("The same card and the same identity, Jaiza signature included").first(),
    ).toBeVisible();
    await page.goto("/branding");
    await expect(page.getByText(/Jaiza brand stays in the card footer on every plan/i)).toBeVisible();
    await page.goto("/qr");
    await expect(page.getByRole("button", { name: "Print the poster" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeVisible();
  });

  test("renders every merchant page in Arabic with dir=rtl, no overflow and stable URLs", async ({
    page,
  }) => {
    await loginDemo(page);
    await chooseLocale(page, "ar");

    const html = page.locator("html");
    const sidebar = page.locator('aside[aria-label="مساحة التاجر"]');
    const cases: PageCase[] = [
      { path: "/dashboard", heading: "جاهزون للمكافأة", level: 2, extra: ["آخر العمليات"] },
      { path: "/analytics", heading: "التحليلات", level: 1, extra: ["الزيارات حسب اليوم", "الزيارات حسب الساعة"] },
      { path: "/automations", heading: "الأتمتة", level: 1, extra: ["القرب والتحديد الجغرافي"] },
      { path: "/clients", heading: "العملاء", level: 1 },
      { path: `/clients/${SEEDED_CLIENT}`, heading: `البطاقة ${SEEDED_CLIENT}`, level: 1 },
      { path: "/rewards", heading: "المكافآت", level: 1 },
      { path: "/program", heading: "قواعد البرنامج", level: 1 },
      { path: "/cashiers", heading: "أمناء الصندوق", level: 1 },
      { path: "/branding", heading: "هوية البطاقة", level: 1 },
      { path: "/qr", heading: "رمز QR والملصق", level: 1 },
      { path: "/subscription", heading: "الاشتراك", level: 1 },
      { path: "/locations", heading: "نقاط البيع", level: 1 },
      { path: "/team", heading: "الفريق", level: 1 },
      { path: "/activity", heading: "سجل النشاط", level: 1 },
      { path: "/settings", heading: "الإعدادات", level: 1 },
      { path: "/scan", heading: "مسح بطاقة", level: 1 },
    ];

    for (const item of cases) {
      await page.goto(item.path);
      await expect(html).toHaveAttribute("lang", "ar");
      await expect(html).toHaveAttribute("dir", "rtl");
      await expect(html).toHaveCSS("direction", "rtl");
      await expect(page).toHaveURL(new RegExp(`${item.path.replace(/\//g, "\\/")}$`));
      await expect(sidebar).toBeVisible();
      await expect(
        page.getByRole("heading", { name: item.heading, level: item.level, exact: true }),
      ).toBeVisible();
      for (const extra of item.extra ?? []) {
        await expect(page.getByRole("heading", { name: extra, exact: true })).toBeVisible();
      }
      await assertNoHorizontalOverflow(page);
    }

    // Arabic settings, subscription and branding copy (including the Jaiza signature rule).
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "المظهر", level: 2 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "اللغة", level: 2 })).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "لغة الواجهة" })).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "سمة العرض" })).toBeVisible();
    await page.goto("/subscription");
    await expect(
      page.getByText("نفس البطاقة ونفس الهوية، مع توقيع Jaiza").first(),
    ).toBeVisible();
    await page.goto("/branding");
    await expect(page.getByText(/تبقى علامة Jaiza ظاهرة في تذييل البطاقة/)).toBeVisible();
    await page.goto("/qr");
    await expect(page.getByRole("button", { name: "طباعة الملصق" })).toBeVisible();
    await expect(page.getByRole("button", { name: "نسخ", exact: true })).toBeVisible();

    // Locale-aware formatting: the Arabic stamp unit and the localized card-type copy render.
    await page.goto("/program");
    await expect(page.getByText(/\+1 طابع/).first()).toBeVisible();
    await expect(page.getByText(/طوابع · 8 خانات/).first()).toBeVisible();
  });

  test("keeps the Arabic merchant space usable on a phone: right-anchored drawer, no overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginDemo(page);
    await chooseLocale(page, "ar");
    await page.goto("/dashboard");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "ar");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: "جاهزون للمكافأة", level: 2 })).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.getByRole("button", { name: "فتح القائمة" }).click();
    const dialog = page.getByRole("dialog", { name: "قائمة التنقل" });
    await expect(dialog).toBeVisible();
    // The link also carries the client-count badge, so match without exact.
    await expect(dialog.getByRole("link", { name: /العملاء/ })).toBeVisible();

    // In RTL the drawer opens from the right edge of the viewport (start-3 = right: 12px).
    await page.waitForTimeout(450); // let the slide-in animation finish
    const box = await dialog.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(Math.abs(box!.x + box!.width - (viewport!.width - 12))).toBeLessThan(2);
    expect(box!.x + box!.width / 2).toBeGreaterThan(viewport!.width / 2);
    expect(box!.x).toBeGreaterThan(0);

    await dialog.getByRole("link", { name: /العملاء/ }).click();
    await expect(page).toHaveURL(/\/clients$/);
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("heading", { name: "العملاء", level: 1 })).toBeVisible();
    await assertNoHorizontalOverflow(page);
  });
});
