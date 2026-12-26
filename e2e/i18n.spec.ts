import { expect, test } from "@playwright/test";
import { loginDemo } from "./helpers";

const COOKIE_URL = "http://localhost:3000/";

test.describe("Languages — cookie preference, selector & RTL direction", () => {
  test("defaults to French and switches to English from the landing header, then persists", async ({
    page,
  }) => {
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "fr");
    await expect(html).toHaveAttribute("dir", "ltr");

    const header = page.locator("header.glass-header").first();
    await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Créer mon programme" })).toBeVisible();

    const toggle = header.locator("[data-locale-toggle]");
    await expect(toggle).toContainText("FR");
    await expect(toggle).toHaveAttribute("aria-label", "Langue de l'affichage");

    await toggle.click();
    const menu = page.getByRole("menu", { name: "Langue de l'interface" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("menuitemradio")).toHaveCount(3);
    await expect(menu.getByRole("menuitemradio", { name: /Français/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await menu.getByRole("menuitemradio", { name: /English/ }).click();
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");
    await expect(menu).toBeHidden();
    expect((await page.context().cookies()).find((cookie) => cookie.name === "jaiza-locale")?.value).toBe(
      "en",
    );

    // Client labels switch immediately; server-rendered labels follow the refresh.
    await expect(toggle).toContainText("EN");
    await expect(toggle).toHaveAttribute("aria-label", "Display language");
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
    await expect(header.getByRole("link", { name: "Create my programme" })).toBeVisible();

    // The URL is unchanged and the cookie keeps the choice after a full reload.
    await page.reload();
    await expect(page).toHaveURL(/\/$/);
    await expect(html).toHaveAttribute("lang", "en");
    await expect(toggle).toContainText("EN");
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  });

  test("reads the Arabic cookie on the server, sets dir=rtl and translates the landing header", async ({
    page,
  }) => {
    await page.context().addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "ar");
    await expect(html).toHaveAttribute("dir", "rtl");

    const toggle = page.locator("[data-locale-toggle]").first();
    await expect(toggle).toContainText("AR");
    await expect(toggle).toHaveAttribute("aria-label", "لغة العرض");
    // The desktop nav is display:none at 390px, so include hidden nodes in the query.
    await expect(
      page.getByRole("navigation", { name: "التنقل الرئيسي", includeHidden: true }),
    ).toBeAttached();

    const header = page.locator("header.glass-header").first();
    await expect(header.getByRole("link", { name: "أنشئ برنامجي" })).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("direction", "rtl");

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });

  test("switches from the settings picker, localises the merchant shell and keeps URLs stable", async ({
    page,
  }) => {
    await loginDemo(page);
    await page.goto("/settings");

    const html = page.locator("html");
    const picker = page.locator("[data-locale-picker]");
    await expect(page.getByRole("radiogroup", { name: "Langue de l'interface" })).toBeVisible();
    await expect(picker.getByRole("radio", { name: /Français/ })).toHaveAttribute("aria-checked", "true");
    await expect(picker.getByRole("radio")).toHaveCount(3);

    await picker.getByRole("radio", { name: /English/ }).click();
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("radiogroup", { name: "Interface language" })).toBeVisible();
    await expect(picker.getByRole("radio", { name: /English/ })).toHaveAttribute("aria-checked", "true");
    await expect(picker.getByRole("radio", { name: /Français/ })).toHaveAttribute("aria-checked", "false");
    expect((await page.context().cookies()).find((cookie) => cookie.name === "jaiza-locale")?.value).toBe(
      "en",
    );

    // Server-rendered copy on the page refreshes in the new language…
    await expect(page.getByRole("heading", { name: "Language", level: 2 })).toBeVisible();
    // …and the merchant shell (sidebar + header controls) follows the cookie.
    const sidebar = page.locator('aside[aria-label="Merchant space"]');
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("navigation", { name: "Merchant navigation" })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Dashboard", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Settings", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByRole("button", { name: "Display theme" }).first()).toHaveAttribute(
      "data-theme-toggle",
      "",
    );

    // A regular navigation stays on the same URL and keeps English.
    await sidebar.getByRole("link", { name: "Dashboard", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(html).toHaveAttribute("lang", "en");
    await expect(page.locator('aside[aria-label="Merchant space"]')).toBeVisible();

    // Switch to Arabic from the desktop sidebar header menu.
    const localeToggle = page.locator("[data-locale-toggle]:visible").first();
    await expect(localeToggle).toContainText("EN");
    await localeToggle.click();
    await page.getByRole("menu", { name: "Interface language" }).getByRole("menuitemradio", { name: /العربية/ }).click();
    await expect(html).toHaveAttribute("lang", "ar");
    await expect(html).toHaveAttribute("dir", "rtl");
    const arabicSidebar = page.locator('aside[aria-label="مساحة التاجر"]');
    await expect(arabicSidebar).toBeVisible();
    await expect(arabicSidebar.getByRole("link", { name: "لوحة التحكم", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("language menu is keyboard accessible, invalid cookie falls back to French, and public headers expose it", async ({
    page,
  }) => {
    await page.goto("/");
    const toggle = page.locator("header [data-locale-toggle]").first();
    await toggle.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu", { name: "Langue de l'interface" });
    await expect(menu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();

    for (const pathname of ["/login", "/conditions", "/j/cafe-zellige"]) {
      await page.goto(pathname);
      await expect(page.locator("[data-locale-toggle]").first()).toBeVisible();
    }

    await page.context().addCookies([{ name: "jaiza-locale", value: "de", url: COOKIE_URL }]);
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "fr");
    await expect(html).toHaveAttribute("dir", "ltr");
    await expect(page.locator("header [data-locale-toggle]").first()).toContainText("FR");
  });
});
