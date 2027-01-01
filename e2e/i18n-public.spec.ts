import { expect, test, type Page } from "@playwright/test";
import { loginDemo, uniqueSuffix } from "./helpers";

const COOKIE_URL = "http://localhost:3000/";
const SEEDED_CLIENT = "C-7K2M9Q";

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

async function claimLinkFromPanel(page: Page): Promise<string> {
  const panel = page.locator("section", { hasText: "Lien à usage unique" });
  await expect(panel).toBeVisible();
  const href = await panel.getByRole("link", { name: "Ouvrir" }).getAttribute("href");
  if (!href) throw new Error("Claim link panel has no link");
  return new URL(href, COOKIE_URL).pathname;
}

test.describe("Public pages, card and cashier — English and Arabic translations + RTL", () => {
  test("translates the public pages to English and keeps the URLs stable", async ({ page }) => {
    await chooseLocale(page, "en");

    // Landing: hero, pricing and FAQ.
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");
    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle(/Every visit earns a reward/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Every visit earns its");
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await expect(page.locator("#tarifs")).toContainText(/249\s*MAD/);
    await expect(page.locator("#faq").locator("details").first()).toBeVisible();

    // Join page.
    await page.goto("/j/cafe-zellige");
    await expect(page).toHaveURL(/\/j\/cafe-zellige$/);
    await expect(page.getByRole("heading", { name: "Get your card" })).toBeVisible();
    await expect(page.getByText("1 visit = 1 stamp").first()).toBeVisible();

    // Legal pages (their URLs stay French, only the content changes).
    const legal: Array<[string, string]> = [
      ["/conditions", "Terms of use"],
      ["/confidentialite", "Privacy policy"],
      ["/mentions-legales", "Legal notice"],
    ];
    for (const [path, title] of legal) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${path.replace(/\//g, "\\/")}$`));
      await expect(page.getByRole("heading", { name: title, level: 1, exact: true })).toBeVisible();
    }

    // Auth pages.
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Good to see you again.", level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();

    await page.goto("/signup");
    await expect(
      page.getByRole("heading", { name: "Open your counter to loyalty.", level: 1 }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Create my account" })).toBeVisible();

    await page.goto("/forgot-password");
    await expect(page.getByRole("heading", { name: "Forgot password?", level: 1 })).toBeVisible();

    // Cashier guest + invalid claim screens.
    await page.goto("/cashier");
    await expect(
      page.getByRole("heading", { name: "This device is not connected.", level: 1 }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "I am the business owner" })).toBeVisible();

    await page.goto("/c/invalid-token-0000000000000000");
    await expect(
      page.getByRole("heading", { name: "This link is no longer valid.", level: 1 }),
    ).toBeVisible();
  });

  test("renders the public pages and onboarding in Arabic with dir=rtl and no overflow", async ({
    page,
    browser,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await chooseLocale(page, "ar");
    const html = page.locator("html");

    const pages: Array<{ path: string; heading: string; extra?: string[] }> = [
      { path: "/", heading: "كل زيارة لها مكافأتها.", extra: ["الأسعار"] },
      { path: "/j/cafe-zellige", heading: "احصل على بطاقتك", extra: ["زيارة واحدة = 1 طابع"] },
      { path: "/conditions", heading: "شروط الاستخدام" },
      { path: "/confidentialite", heading: "سياسة الخصوصية" },
      { path: "/mentions-legales", heading: "المعلومات القانونية" },
      { path: "/login", heading: "يسعدنا أن نراك مجدداً." },
      { path: "/signup", heading: "افتح منضدتك للوفاء." },
      { path: "/forgot-password", heading: "نسيت كلمة المرور؟" },
      { path: "/cashier", heading: "هذا الجهاز غير متصل." },
      { path: "/c/invalid-token-0000000000000000", heading: "هذا الرابط لم يعد صالحاً." },
    ];

    for (const item of pages) {
      await page.goto(item.path);
      await expect(html).toHaveAttribute("lang", "ar");
      await expect(html).toHaveAttribute("dir", "rtl");
      await expect(html).toHaveCSS("direction", "rtl");
      await expect(page).toHaveURL(
        new RegExp(`${item.path === "/" ? "\\/$" : `${item.path.replace(/\//g, "\\/")}$`}`),
      );
      await expect(page.getByRole("heading", { name: item.heading, exact: true }).first()).toBeVisible();
      for (const extra of item.extra ?? []) {
        await expect(page.getByText(extra).first()).toBeVisible();
      }
      await assertNoHorizontalOverflow(page);
    }

    // Landing sections stay localized and usable in RTL.
    await page.goto("/");
    await expect(page.locator("#tarifs")).toContainText(/249/);
    await expect(page.locator("#faq").locator("details").first()).toBeVisible();
    await expect(page.getByRole("navigation", { name: "التنقل الرئيسي" })).toBeVisible();

    // Auth CTA labels.
    await page.goto("/login");
    await expect(page.getByRole("button", { name: "تسجيل الدخول", exact: true })).toBeVisible();
    await page.goto("/signup");
    await expect(page.getByRole("button", { name: "أنشئ حسابي" })).toBeVisible();

    // Onboarding in Arabic: fresh account so onboarding is reachable, with localized defaults.
    const freshContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const fresh = await freshContext.newPage();
    try {
      const suffix = uniqueSuffix();
      await fresh.goto("/signup");
      await fresh.locator("#signup-name").fill("Test Owner AR");
      await fresh.locator("#signup-email").fill(`ar.${suffix}@jaiza.test`);
      await fresh.locator('input[name="password"]').fill("Testpass123");
      await fresh.getByRole("button", { name: "Créer mon compte" }).click();
      await fresh.waitForURL((url) => url.pathname === "/onboarding", { timeout: 20_000 });

      await fresh.context().addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
      await fresh.goto("/onboarding");
      await expect(fresh.locator("html")).toHaveAttribute("lang", "ar");
      await expect(fresh.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(fresh.getByRole("heading", { level: 1 })).toContainText(
        "لنضع برنامج الوفاء الخاص بك.",
      );
      await expect(fresh.locator("#locationName")).toHaveValue("المنضدة الرئيسية");
      await expect(fresh.locator("#rewardTitle")).toHaveValue("مشروب مجاني");
      await expect(fresh.getByText("معاينة مباشرة")).toBeVisible();
      await assertNoHorizontalOverflow(fresh);
    } finally {
      await freshContext.close();
    }
  });

  test("renders the Arabic join and card flow on a phone with dir=rtl and no overflow", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await context.addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
    const page = await context.newPage();
    try {
      await page.goto("/j/cafe-zellige");
      await expect(page.locator("html")).toHaveAttribute("lang", "ar");
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.getByRole("heading", { name: "احصل على بطاقتك" })).toBeVisible();
      await assertNoHorizontalOverflow(page);

      await page.locator('input[name="termsAccepted"]').check();
      await page.locator('input[name="privacyAccepted"]').check();
      await page.getByRole("button", { name: "احصل على بطاقتي" }).click();
      await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });

      await expect(page.getByText("مرحباً! بطاقتك جاهزة.")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

      const codeLocator = page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first();
      await expect(codeLocator).toBeVisible();
      const code = (await codeLocator.innerText()).trim();
      await expect(page.getByRole("img", { name: `رمز QR لبطاقتك ${code}` })).toBeVisible();
      await expect(page.getByText("رمز العميل").first()).toBeVisible();
      await expect(page.getByText("مكافآتك").first()).toBeVisible();
      await assertNoHorizontalOverflow(page);

      // The Arabic landing page is also usable on a phone.
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.getByRole("heading", { level: 1 })).toContainText("كل زيارة لها");
      await assertNoHorizontalOverflow(page);
    } finally {
      await context.close();
    }
  });

  test("renders the cashier claim and terminal in Arabic then English with RTL", async ({
    page,
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const deviceName = `Comptoir ${suffix}`;

    // Owner (default French) creates a one-time claim link.
    await loginDemo(page);
    await page.goto("/cashiers");
    await page.locator("#cashier-name").fill(deviceName);
    await page.getByRole("button", { name: "Créer le lien d'accès" }).click();
    const claimPath = await claimLinkFromPanel(page);

    const cashierContext = await browser.newContext({
      viewport: { width: 1360, height: 1040 },
    });
    try {
      await cashierContext.addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
      const cashier = await cashierContext.newPage();

      // Claim page in Arabic.
      await cashier.goto(claimPath);
      await expect(cashier.locator("html")).toHaveAttribute("lang", "ar");
      await expect(cashier.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(cashier.getByRole("heading", { name: new RegExp(`مرحباً، ${deviceName}`) })).toBeVisible();
      const activate = cashier.getByRole("button", { name: new RegExp(`تفعيل.*${deviceName}`) });
      await expect(activate).toBeVisible();
      await assertNoHorizontalOverflow(cashier);

      // Terminal in Arabic: headings, status, search and credit feedback.
      await activate.click();
      await cashier.waitForURL((url) => url.pathname === "/cashier", { timeout: 20_000 });
      await expect(cashier.getByRole("heading", { name: "تسجيل زيارة", level: 1 })).toBeVisible();
      await expect(cashier.getByRole("button", { name: "تسجيل الخروج" })).toBeVisible();
      await expect(cashier.getByText("زيارة واحدة = +1 طابع")).toBeVisible();
      await expect(cashier.getByText("المنضدة", { exact: true }).first()).toBeVisible();
      await expect(cashier.getByTestId("terminal-day-stats")).toBeVisible();
      await expect(cashier.getByText("زيارات اليوم")).toBeVisible();
      await expect(cashier.getByTestId("scanner-mode-toggle")).toContainText("وضع الماسح");
      await expect(cashier.getByTestId("terminal-feedback")).toContainText("تنبيه المنضدة");
      await expect(cashier.getByTestId("feedback-sound-toggle")).toContainText("الصوت");
      await expect(cashier.getByTestId("feedback-haptic-toggle")).toContainText("الاهتزاز");

      await cashier.locator("#terminal-code").fill(SEEDED_CLIENT);
      await cashier.getByRole("button", { name: "ابحث" }).click();
      await expect(cashier.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT);
      await expect(cashier.getByRole("button", { name: /أضف \+1 طابع/ })).toBeVisible();
      await assertNoHorizontalOverflow(cashier);

      await cashier.getByRole("button", { name: /أضف \+1 طابع/ }).click();
      await expect(cashier.getByTestId("terminal-flash")).toContainText(
        `+1 طابع للبطاقة ${SEEDED_CLIENT}`,
      );
      await expect(cashier.getByTestId("terminal-undo")).toContainText("إلغاء آخر طابع");
      await assertNoHorizontalOverflow(cashier);

      // Same device session in English.
      await cashierContext.addCookies([{ name: "jaiza-locale", value: "en", url: COOKIE_URL }]);
      await cashier.goto("/cashier");
      await expect(cashier.locator("html")).toHaveAttribute("lang", "en");
      await expect(cashier.locator("html")).toHaveAttribute("dir", "ltr");
      await expect(cashier.getByRole("heading", { name: "Record a visit", level: 1 })).toBeVisible();
      await expect(cashier.getByRole("button", { name: "Sign out" })).toBeVisible();
      await expect(cashier.getByText("1 visit = +1 stamp")).toBeVisible();
      await expect(cashier.getByText("Visits today")).toBeVisible();
      await expect(cashier.getByTestId("scanner-mode-toggle")).toContainText("USB scanner");
      await expect(cashier.getByTestId("terminal-feedback")).toContainText("Counter feedback");
      await expect(cashier.getByTestId("feedback-sound-toggle")).toContainText("Sound");
      await expect(cashier.getByTestId("feedback-haptic-toggle")).toContainText("Vibration");

      await cashier.locator("#terminal-code").fill(SEEDED_CLIENT);
      await cashier.getByRole("button", { name: "Search" }).click();
      await expect(cashier.getByTestId("terminal-code")).toHaveText(SEEDED_CLIENT);
      await expect(cashier.getByRole("button", { name: /Add \+1 stamp/ })).toBeVisible();
      await assertNoHorizontalOverflow(cashier);
    } finally {
      await cashierContext.close();
    }
  });
});
