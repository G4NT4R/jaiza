import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";

const COOKIE_URL = "http://localhost:3000/";

async function chooseLocale(context: BrowserContext, locale: "fr" | "en" | "ar") {
  await context.addCookies([{ name: "jaiza-locale", value: locale, url: COOKIE_URL }]);
}

async function setRange(page: Page, testId: string, value: number) {
  const input = page.getByTestId(testId);
  await input.scrollIntoViewIfNeeded();
  await input.evaluate((el, next) => {
    const range = el as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    setter?.call(range, String(next));
    range.dispatchEvent(new Event("input", { bubbles: true }));
    range.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}

async function expectCount(page: Page, testId: string, value: number) {
  const locator = page.getByTestId(testId);
  await expect(locator).toHaveAttribute("data-value", String(value));
  await expect(locator).toHaveAttribute("data-countup-state", "done");
  await expect
    .poll(async () => (await locator.innerText()).replace(/[^\d]/g, ""))
    .toBe(String(value));
}

async function expectNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function normalizedText(locator: Locator): Promise<string> {
  return (await locator.innerText()).replace(/\s+/g, " ").trim();
}

test.describe("Landing page — acquisition", () => {
  test("the calculator turns customers and visits into visits, rewards and a plan", async ({ page }) => {
    await page.goto("/");
    const calculator = page.locator("#calculateur");
    await calculator.scrollIntoViewIfNeeded();
    await expect(calculator.getByRole("heading", { level: 2 })).toContainText(
      "Ce que votre comptoir peut générer.",
    );

    // Defaults: 200 customers × 4 visits = 800 visits/month.
    await expect(page.getByTestId("calc-clients")).toHaveValue("200");
    await expect(page.getByTestId("calc-visits")).toHaveValue("4");
    await expect(page.getByTestId("calc-clients-value")).toHaveText("200");
    await expect(page.getByTestId("calc-visits-value")).toHaveText("4");
    expect(await normalizedText(page.getByTestId("calc-formula"))).toBe(
      "200 clients × 4 visites = 800 visites / mois",
    );
    await expectCount(page, "calc-visits-month", 800);
    await expectCount(page, "calc-visits-year", 9600);
    await expectCount(page, "calc-rewards", 100);
    await expect(page.getByTestId("calc-plan")).toHaveAttribute("data-plan", "pro");
    await expect(page.getByTestId("calc-plan")).toContainText("Jaiza Pro");
    await expectCount(page, "calc-plan-price", 249);

    // Free plan ceiling: 30 customers stays free.
    await setRange(page, "calc-clients", 30);
    await expect(page.getByTestId("calc-clients-value")).toHaveText("30");
    expect(await normalizedText(page.getByTestId("calc-formula"))).toBe(
      "30 clients × 4 visites = 120 visites / mois",
    );
    await expectCount(page, "calc-visits-month", 120);
    await expectCount(page, "calc-visits-year", 1440);
    await expectCount(page, "calc-rewards", 15);
    await expect(page.getByTestId("calc-plan")).toHaveAttribute("data-plan", "free");
    await expect(page.getByTestId("calc-plan")).toContainText("Gratuit");
    await expectCount(page, "calc-plan-price", 0);

    // Above 30 customers the recommended plan switches to Pro.
    await setRange(page, "calc-clients", 40);
    await expect(page.getByTestId("calc-plan")).toHaveAttribute("data-plan", "pro");
    await expectCount(page, "calc-visits-month", 160);
    await expectCount(page, "calc-visits-year", 1920);
    await expectCount(page, "calc-rewards", 20);
    await expectCount(page, "calc-plan-price", 249);

    // More visits per month raises the totals too.
    await setRange(page, "calc-visits", 8);
    await expect(page.getByTestId("calc-visits-value")).toHaveText("8");
    expect(await normalizedText(page.getByTestId("calc-formula"))).toBe(
      "40 clients × 8 visites = 320 visites / mois",
    );
    await expectCount(page, "calc-visits-month", 320);
    await expectCount(page, "calc-visits-year", 3840);
    await expectCount(page, "calc-rewards", 40);
    await expect(page.getByTestId("calc-plan")).toHaveAttribute("data-plan", "pro");
  });

  test("animates the key figures and shows the guided-tour GIF", async ({ page, request }) => {
    await page.goto("/");

    const stats = page.locator("#chiffres");
    await stats.scrollIntoViewIfNeeded();
    await expect(stats.getByRole("heading", { level: 2 })).toContainText(
      "Simple à lancer, pensé pour le comptoir.",
    );
    for (const [id, value] of [
      ["clients", 30],
      ["minutes", 5],
      ["qr", 1],
      ["apps", 0],
    ] as const) {
      await expectCount(page, `stat-${id}`, value);
    }

    const tour = page.locator("#visite");
    await tour.scrollIntoViewIfNeeded();
    await expect(tour.getByRole("heading", { level: 2 })).toContainText(
      "Du QR scanné à la récompense, en quatre gestes.",
    );
    await expect(tour.locator("ol > li")).toHaveCount(4);

    const gif = tour.locator('img[src="/demo/guided-tour.gif"]');
    await expect(gif).toBeVisible();
    await expect(gif).toHaveAttribute("alt", /Démo animée/);
    await expect(tour.locator('img[src="/demo/guided-tour-poster.png"]')).toBeHidden();
    await expect
      .poll(() => gif.evaluate((node: HTMLImageElement) => (node.complete ? node.naturalWidth : 0)))
      .toBeGreaterThan(0);

    const gifResponse = await request.get("/demo/guided-tour.gif");
    expect(gifResponse.status()).toBe(200);
    expect(gifResponse.headers()["content-type"]).toContain("image/gif");
    const gifBytes = await gifResponse.body();
    expect(["GIF89a", "GIF87a"]).toContain(gifBytes.subarray(0, 6).toString("ascii"));
    expect(gifBytes.length).toBeLessThan(4_000_000);

    const posterResponse = await request.get("/demo/guided-tour-poster.png");
    expect(posterResponse.status()).toBe(200);
    expect(posterResponse.headers()["content-type"]).toContain("image/png");
    const posterBytes = await posterResponse.body();
    expect(posterBytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  });

  test("honours prefers-reduced-motion with final figures and a static poster", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    // No count-up: the final values are shown straight away, even before scrolling.
    for (const [id, value] of [
      ["clients", 30],
      ["minutes", 5],
      ["qr", 1],
      ["apps", 0],
    ] as const) {
      const stat = page.getByTestId(`stat-${id}`);
      await expect(stat).toHaveAttribute("data-countup-state", "done");
      await expect(stat).toHaveAttribute("data-value", String(value));
      await expect(stat).toHaveText(String(value));
    }

    const tour = page.locator("#visite");
    await expect(tour.locator('img[src="/demo/guided-tour.gif"]')).toBeHidden();
    await expect(tour.locator('img[src="/demo/guided-tour-poster.png"]')).toBeVisible();
    await expect(tour.locator('img[src="/demo/guided-tour-poster.png"]')).toHaveAttribute(
      "alt",
      /Démo animée/,
    );

    await page.locator("#calculateur").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("calc-visits-month")).toHaveAttribute("data-countup-state", "done");
    await expect(page.getByTestId("calc-visits-month")).toHaveText("800");
    await setRange(page, "calc-clients", 30);
    await expect(page.getByTestId("calc-plan")).toHaveAttribute("data-plan", "free");
    await expect(page.getByTestId("calc-plan-price")).toHaveText("0");
  });

  test("serves a localized Open Graph image, sitemap.xml and robots.txt", async ({ page, request }) => {
    await page.goto("/");
    const origin = new URL(page.url()).origin;

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(ogImage).toContain("/opengraph-image");
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "fr_MA");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      /\/twitter-image/,
    );

    const pngSize = (buffer: Buffer) => ({
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    });

    const frResponse = await request.get("/opengraph-image");
    expect(frResponse.status()).toBe(200);
    expect(frResponse.headers()["content-type"]).toContain("image/png");
    const frBytes = await frResponse.body();
    expect(frBytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(pngSize(frBytes)).toEqual({ width: 1200, height: 630 });

    const enResponse = await request.get("/opengraph-image", {
      headers: { cookie: "jaiza-locale=en" },
    });
    expect(enResponse.status()).toBe(200);
    const enBytes = await enResponse.body();
    expect(pngSize(enBytes)).toEqual({ width: 1200, height: 630 });
    expect(enBytes.equals(frBytes)).toBe(false);

    const arResponse = await request.get("/opengraph-image", {
      headers: { cookie: "jaiza-locale=ar" },
    });
    expect(arResponse.status()).toBe(200);
    const arBytes = await arResponse.body();
    expect(pngSize(arBytes)).toEqual({ width: 1200, height: 630 });
    expect(arBytes.equals(frBytes)).toBe(false);
    expect(arBytes.equals(enBytes)).toBe(false);

    const twitterResponse = await request.get("/twitter-image");
    expect(twitterResponse.status()).toBe(200);
    expect(twitterResponse.headers()["content-type"]).toContain("image/png");
    expect(pngSize(await twitterResponse.body())).toEqual({ width: 1200, height: 630 });

    // English visitors get English metadata and locale.
    await page.context().addCookies([{ name: "jaiza-locale", value: "en", url: COOKIE_URL }]);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "en_US");
    await expect(page).toHaveTitle(/Every visit earns a reward/);

    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.status()).toBe(200);
    expect(sitemapResponse.headers()["content-type"]).toContain("xml");
    const sitemap = await sitemapResponse.text();
    for (const path of ["/", "/j/cafe-zellige", "/conditions", "/confidentialite", "/mentions-legales"]) {
      expect(sitemap).toContain(`<loc>${origin}${path}</loc>`);
    }
    expect(sitemap).not.toContain("/dashboard");
    expect(sitemap).not.toContain("/card/");
    expect(sitemap).not.toContain("/cashier");

    const robotsResponse = await request.get("/robots.txt");
    expect(robotsResponse.status()).toBe(200);
    const robots = await robotsResponse.text();
    expect(robots).toContain("User-Agent: *");
    expect(robots).toContain("Allow: /");
    for (const path of ["/dashboard", "/clients", "/cashier", "/card/", "/api/"]) {
      expect(robots).toContain(`Disallow: ${path}`);
    }
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  test("new sections work in English, Arabic RTL, dark mode and on a phone", async ({ browser }) => {
    // English desktop.
    const enContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await chooseLocale(enContext, "en");
    const en = await enContext.newPage();
    try {
      await en.goto("/");
      await expect(en.locator("html")).toHaveAttribute("lang", "en");
      await expect(en.locator("#calculateur")).toContainText("What your counter can generate.");
      await en.locator("#calculateur").scrollIntoViewIfNeeded();
      expect(await normalizedText(en.getByTestId("calc-formula"))).toBe(
        "200 customers × 4 visits = 800 visits / month",
      );
      await expectCount(en, "calc-visits-month", 800);
      const enTour = en.locator("#visite");
      await enTour.scrollIntoViewIfNeeded();
      await expect(enTour).toContainText("From scanned QR to reward, in four moves.");
      await expect(enTour.locator("ol > li")).toHaveCount(4);
      await expect(enTour.getByRole("img", { name: /Animated demo/ }).first()).toBeVisible();
      await expectNoHorizontalOverflow(en);
    } finally {
      await enContext.close();
    }

    // Arabic phone in dark mode: RTL, localized copy and working calculator.
    const arContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      colorScheme: "dark",
    });
    await chooseLocale(arContext, "ar");
    const ar = await arContext.newPage();
    try {
      await ar.goto("/");
      await expect(ar.locator("html")).toHaveAttribute("lang", "ar");
      await expect(ar.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(ar.locator("html")).toHaveClass(/dark/);
      await expectNoHorizontalOverflow(ar);

      const calculator = ar.locator("#calculateur");
      await calculator.scrollIntoViewIfNeeded();
      await expect(calculator).toContainText("ما يمكن أن تحققه منضدتك.");
      await expect(ar.getByTestId("calc-plan")).toHaveAttribute("data-plan", "pro");
      await expectCount(ar, "calc-visits-month", 800);
      await setRange(ar, "calc-clients", 30);
      await expect(ar.getByTestId("calc-plan")).toHaveAttribute("data-plan", "free");
      await expectCount(ar, "calc-visits-month", 120);
      await expectNoHorizontalOverflow(ar);

      const tour = ar.locator("#visite");
      await tour.scrollIntoViewIfNeeded();
      await expect(tour).toContainText("من مسح رمز QR إلى المكافأة، في أربع حركات.");
      await expect(tour.locator("ol > li")).toHaveCount(4);
      await expect(tour.getByRole("img", { name: /عرض متحرك/ }).first()).toBeVisible();
      await expectNoHorizontalOverflow(ar);
    } finally {
      await arContext.close();
    }

    // French phone in light mode.
    const phoneContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const phone = await phoneContext.newPage();
    try {
      await phone.goto("/");
      const calculator = phone.locator("#calculateur");
      await calculator.scrollIntoViewIfNeeded();
      await expect(calculator).toContainText("Ce que votre comptoir peut générer.");
      await setRange(phone, "calc-clients", 40);
      await expect(phone.getByTestId("calc-plan")).toHaveAttribute("data-plan", "pro");
      await expectCount(phone, "calc-visits-month", 160);
      await expectNoHorizontalOverflow(phone);

      const tour = phone.locator("#visite");
      await tour.scrollIntoViewIfNeeded();
      await expect(tour).toContainText("Du QR scanné à la récompense, en quatre gestes.");
      await expect(tour.locator("ol > li")).toHaveCount(4);
      await expect(tour.getByRole("img", { name: /Démo animée/ }).first()).toBeVisible();
      await expectNoHorizontalOverflow(phone);
    } finally {
      await phoneContext.close();
    }
  });
});
