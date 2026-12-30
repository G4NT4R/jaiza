import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { loginDemo, signupAndOnboard } from "./helpers";

const COOKIE_URL = "http://localhost:3000/";
const CLIENT_CODE_RE = /C-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}/;
const GOOGLE_URL = "https://www.google.com/maps/place/Cafe+Zellige+Test";

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
}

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

async function joinOnProgram(
  page: Page,
  slug: string,
  firstName: string,
): Promise<{ cardPath: string; code: string }> {
  await page.goto(`/j/${slug}`);
  await page.locator("#join-first-name").fill(firstName);
  await page.locator('input[name="termsAccepted"]').check();
  await page.locator('input[name="privacyAccepted"]').check();
  await page.getByRole("button", { name: "Obtenir ma carte" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });
  const cardPath = new URL(page.url()).pathname;
  const code = (await page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first().innerText()).trim();
  expect(code).toMatch(CLIENT_CODE_RE);
  return { cardPath, code };
}

async function openGoogleReviewSettings(page: Page) {
  await page.goto("/settings");
  const section = page.getByTestId("settings-google-reviews");
  await section.scrollIntoViewIfNeeded();
  return section;
}

test.describe("Google reviews (per-merchant option)", () => {
  test("is off by default for the demo merchant and hidden on the client card", async ({ page }) => {
    await loginDemo(page);
    const section = await openGoogleReviewSettings(page);

    await expect(section.getByRole("heading", { name: "Avis Google", level: 2 })).toBeVisible();
    await expect(section.locator("#settings-google-review-enabled")).not.toBeChecked();
    await expect(section.locator("#settings-google-review-url")).toHaveValue("");

    const links = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "data", "demo-links.json"), "utf8"),
    ) as { cardPaths: Record<string, string> };
    const demoCardPath = links.cardPaths["C-7K2M9Q"];
    expect(demoCardPath).toMatch(/^\/card\//);

    await page.goto(demoCardPath);
    await expect(page.getByTestId("card-google-review")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Laisser un avis sur Google" })).toHaveCount(0);

    // A disabled option refuses direct review requests and records no invitation.
    const response = await page.request.post(`${demoCardPath}/review`, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });

  test("enables, validates, redirects to Google, limits one invitation per period and hides when disabled", async ({
    page,
  }) => {
    const owner = await signupAndOnboard(page, "Café Avis Google");
    const slug = slugify(owner.businessName);
    const client = await joinOnProgram(page, slug, "Nora");

    // Fresh merchants start with the option off: nothing on the card and nothing on the form.
    await page.goto(client.cardPath);
    await expect(page.getByTestId("card-google-review")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Laisser un avis sur Google" })).toHaveCount(0);

    const section = await openGoogleReviewSettings(page);
    const enabled = section.locator("#settings-google-review-enabled");
    const urlInput = section.locator("#settings-google-review-url");
    const save = section.getByRole("button", { name: "Enregistrer les avis Google" });
    await expect(enabled).not.toBeChecked();
    await expect(urlInput).toHaveValue("");

    // Enabling without a URL is rejected.
    await enabled.check();
    await save.click();
    await expect(section.getByText("Renseignez l'URL de votre fiche Google pour activer les avis.")).toBeVisible();

    // Non-Google and non-https URLs are rejected.
    await urlInput.fill("https://example.com/maps/place/cafe");
    await save.click();
    await expect(section.getByText(/Saisissez une URL de fiche Google valide/)).toBeVisible();

    await urlInput.fill("http://www.google.com/maps/place/cafe");
    await save.click();
    await expect(section.getByText(/Saisissez une URL de fiche Google valide/)).toBeVisible();

    // Invalid attempts never expose the option on the client card.
    await page.goto(client.cardPath);
    await expect(page.getByTestId("card-google-review")).toHaveCount(0);

    // Valid listing URL enables the prompt.
    const section2 = await openGoogleReviewSettings(page);
    await section2.locator("#settings-google-review-enabled").check();
    await section2.locator("#settings-google-review-url").fill(GOOGLE_URL);
    await section2.getByRole("button", { name: "Enregistrer les avis Google" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Avis Google activés." })).toBeVisible();

    await page.goto(client.cardPath);
    const reviewSection = page.getByTestId("card-google-review");
    await expect(reviewSection).toBeVisible();
    await expect(
      reviewSection.getByRole("heading", { name: "Votre avis sur Google", level: 2 }),
    ).toBeVisible();
    await expect(
      reviewSection.getByText("Aucun avantage n'est lié à votre note : votre avis reste libre."),
    ).toBeVisible();
    const reviewForm = reviewSection.locator("form");
    await expect(reviewForm).toHaveAttribute("method", /post/i);
    await expect(reviewForm).toHaveAttribute("target", "_blank");
    await expect(reviewForm).toHaveAttribute("action", `${client.cardPath}/review`);
    const reviewButton = reviewSection.getByRole("button", { name: "Laisser un avis sur Google" });
    await expect(reviewButton).toBeVisible();

    // Clicking opens the Google listing in a new tab; close the tab as soon as it navigates
    // so the test does not depend on Google's page contents.
    const [popup] = await Promise.all([page.waitForEvent("popup"), reviewButton.click()]);
    await popup.waitForURL(
      (url) => url.href.startsWith("https://www.google.com/maps/place/Cafe"),
      { timeout: 15_000 },
    );
    expect(popup.url()).toBe(GOOGLE_URL);
    await popup.close();

    // The invitation is recorded once for this calendar month.
    await page.goto(client.cardPath);
    const invitedSection = page.getByTestId("card-google-review");
    await expect(invitedSection).toBeVisible();
    const invited = page.getByTestId("card-google-review-invited");
    await expect(invited).toBeVisible();
    await expect(
      invited.getByText(/Vous avez déjà été invité·e à laisser un avis ce mois-ci/),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Laisser un avis sur Google" })).toHaveCount(0);

    // A second request in the same period is refused (one invitation per client and per period).
    const duplicate = await page.request.post(`${client.cardPath}/review`, { maxRedirects: 0 });
    expect(duplicate.status()).toBe(429);

    // No rating or reward is involved: the client's balance and history stay untouched.
    await page.goto(`/clients/${client.code}`);
    await expect(page.getByRole("heading", { name: `Carte ${client.code}`, level: 1 })).toBeVisible();
    await expect(page.getByText("Aucune visite pour l'instant.")).toBeVisible();

    // Disabling hides the prompt on the card and refuses review requests, keeping the URL saved.
    const disabledSection = await openGoogleReviewSettings(page);
    await expect(disabledSection.locator("#settings-google-review-enabled")).toBeChecked();
    await expect(disabledSection.locator("#settings-google-review-url")).toHaveValue(GOOGLE_URL);
    await disabledSection.locator("#settings-google-review-enabled").uncheck();
    await disabledSection.getByRole("button", { name: "Enregistrer les avis Google" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Avis Google désactivés." })).toBeVisible();

    await page.goto(client.cardPath);
    await expect(page.getByTestId("card-google-review")).toHaveCount(0);
    const disabledRequest = await page.request.post(`${client.cardPath}/review`, { maxRedirects: 0 });
    expect(disabledRequest.status()).toBe(404);

    // Re-enabling in the same month remembers the invitation (still one per period), for this client only.
    const other = await joinOnProgram(page, slug, "Yasmine");
    const reenabledSection = await openGoogleReviewSettings(page);
    await expect(reenabledSection.locator("#settings-google-review-url")).toHaveValue(GOOGLE_URL);
    await reenabledSection.locator("#settings-google-review-enabled").check();
    await reenabledSection.getByRole("button", { name: "Enregistrer les avis Google" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Avis Google activés." })).toBeVisible();

    await page.goto(client.cardPath);
    await expect(page.getByTestId("card-google-review-invited")).toBeVisible();
    await expect(page.getByRole("button", { name: "Laisser un avis sur Google" })).toHaveCount(0);

    await page.goto(other.cardPath);
    await expect(page.getByTestId("card-google-review")).toBeVisible();
    await expect(page.getByRole("button", { name: "Laisser un avis sur Google" })).toBeVisible();

    // The review endpoint itself returns a 303 redirect to the merchant's Google listing.
    const direct = await joinOnProgram(page, slug, "Imane");
    const redirectResponse = await page.request.post(`${direct.cardPath}/review`, {
      maxRedirects: 0,
    });
    expect(redirectResponse.status()).toBe(303);
    expect(redirectResponse.headers()["location"]).toBe(GOOGLE_URL);
    await page.goto(direct.cardPath);
    await expect(page.getByTestId("card-google-review-invited")).toBeVisible();
  });

  test("renders the setting and the client prompt in English and Arabic with RTL and no overflow", async ({
    page,
  }) => {
    const owner = await signupAndOnboard(page, "Salon Avis Google");
    const slug = slugify(owner.businessName);
    const client = await joinOnProgram(page, slug, "Salma");

    const section = await openGoogleReviewSettings(page);
    await section.locator("#settings-google-review-url").fill(GOOGLE_URL);
    await section.locator("#settings-google-review-enabled").check();
    await section.getByRole("button", { name: "Enregistrer les avis Google" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Avis Google activés." })).toBeVisible();

    await chooseLocale(page, "en");
    const html = page.locator("html");
    const enSection = await openGoogleReviewSettings(page);
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");
    await expect(enSection.getByRole("heading", { name: "Google reviews", level: 2 })).toBeVisible();
    await expect(enSection.getByText("Your Google listing URL")).toBeVisible();
    await expect(
      enSection.getByText("Show “Leave a Google review” on client cards"),
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.goto(client.cardPath);
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");
    const enReview = page.getByTestId("card-google-review");
    await expect(enReview.getByRole("heading", { name: "Your review on Google", level: 2 })).toBeVisible();
    await expect(enReview.getByRole("button", { name: "Leave a Google review" })).toBeVisible();
    await expect(
      enReview.getByText("No reward is tied to your rating: your review stays independent."),
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await chooseLocale(page, "ar");
    const arSection = await openGoogleReviewSettings(page);
    await expect(html).toHaveAttribute("lang", "ar");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(html).toHaveCSS("direction", "rtl");
    await expect(arSection.getByRole("heading", { name: "تقييمات Google", level: 2 })).toBeVisible();
    await expect(arSection.getByText("رابط صفحتك على Google")).toBeVisible();
    await expect(
      arSection.getByText("إظهار «اترك تقييمًا على Google» على بطاقات العملاء"),
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.goto(client.cardPath);
    await expect(html).toHaveAttribute("lang", "ar");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(html).toHaveCSS("direction", "rtl");
    const arReview = page.getByTestId("card-google-review");
    await expect(arReview.getByRole("heading", { name: "تقييمك على Google", level: 2 })).toBeVisible();
    await expect(arReview.getByRole("button", { name: "اترك تقييمًا على Google" })).toBeVisible();
    await expect(
      arReview.getByText("لا ترتبط أي مكافأة بتقييمك: يبقى رأيك حرًا."),
    ).toBeVisible();
    const fontFamily = await arReview
      .getByRole("heading", { name: "تقييمك على Google", level: 2 })
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(fontFamily).toContain("Cairo");
    await assertNoHorizontalOverflow(page);
  });
});
