import { expect, test, type Page } from "@playwright/test";
import { loginDemo } from "./helpers";

const MENU_ID = "merchant-mobile-menu";

async function openMenu(page: Page) {
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Menu de navigation" });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe("Merchant shell — mobile header, menu panel & a11y", () => {
  test("top bar is a glass pill and the menu panel traps focus, closes on Escape and restores it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginDemo(page);

    const header = page.locator("header.glass-header").first();
    await expect(header).toBeVisible();
    await expect(page.locator('aside[aria-label="Espace commerçant"]')).toBeHidden();

    const headerStyles = await header.evaluate((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        position: style.position,
        radius: parseFloat(style.borderTopLeftRadius),
        backdrop: style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter"),
        background: style.backgroundColor,
        top: Math.round(rect.top),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
      };
    });
    expect(headerStyles.position).toBe("sticky");
    expect(headerStyles.radius).toBeGreaterThan(999);
    expect(headerStyles.backdrop).toContain("blur");
    expect(headerStyles.background).toMatch(/^rgba\(.+,\s*0\.\d+\)$/);
    expect(headerStyles.top).toBe(12);
    expect(headerStyles.left).toBe(12);
    expect(headerStyles.right).toBe(390 - 12);

    const trigger = page.getByRole("button", { name: "Ouvrir le menu" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");

    const dialog = await openMenu(page);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAttribute("aria-controls", MENU_ID);
    await expect(dialog).toHaveAttribute("aria-modal", "true");

    // Wait for the slide-in animation to settle before measuring the panel.
    await dialog.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((animation) => animation.finished));
    });

    // The panel floats inset from the edges and slides in; the page behind is inert and locked.
    const panel = await dialog.evaluate((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        radius: parseFloat(style.borderTopLeftRadius),
        top: Math.round(rect.top),
        left: Math.round(rect.left),
        width: Math.round(rect.width),
        animation: style.animationName,
      };
    });
    expect(panel.radius).toBeGreaterThanOrEqual(24);
    expect(panel.top).toBe(12);
    expect(panel.left).toBe(12);
    expect(panel.width).toBeLessThan(390 - 12);
    expect(panel.animation).toContain("jaiza-drawer-in");

    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    expect(await page.locator("#merchant-main").evaluate((el) => Boolean(el.closest("[inert]")))).toBe(true);
    await expect(dialog.getByRole("button", { name: "Fermer le menu" })).toBeFocused();

    // Focus stays inside the panel both forwards and backwards.
    const focusableCount = await dialog
      .locator('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      .count();
    for (let i = 0; i < focusableCount + 2; i += 1) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest("#merchant-mobile-menu")))).toBe(true);
    }
    await page.keyboard.press("Shift+Tab");
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest("#merchant-mobile-menu")))).toBe(true);

    // Escape closes the panel, unlocks scrolling and gives focus back to the trigger.
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Menu de navigation" })).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    expect(await page.locator("#merchant-main").evaluate((el) => Boolean(el.closest("[inert]")))).toBe(false);

    // Navigating from the panel closes it and lands on the chosen page.
    await openMenu(page);
    await page
      .getByRole("dialog", { name: "Menu de navigation" })
      .getByRole("link", { name: "Réglages" })
      .click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.getByRole("heading", { name: "Réglages", exact: true })).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Menu de navigation" })).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  });

  test("menu closes when the viewport grows to desktop", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginDemo(page);
    await openMenu(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator('aside[aria-label="Espace commerçant"]')).toBeVisible();
    await expect(page.locator("header.glass-header").first()).toBeHidden();
    await expect(page.getByRole("dialog", { name: "Menu de navigation" })).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  });

  test("desktop sidebar marks the active page and the skip link reaches the main content", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await loginDemo(page);

    const sidebar = page.locator('aside[aria-label="Espace commerçant"]');
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("navigation", { name: "Navigation de l'espace commerçant" })).toBeVisible();
    const active = sidebar.locator('a[aria-current="page"]');
    await expect(active).toHaveCount(1);
    await expect(active).toContainText("Tableau de bord");

    await page.goto("/dashboard");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Aller au contenu principal" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#merchant-main$/);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("merchant-main");
  });

  test("keeps the dark variant for the mobile top bar and drawer", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("jaiza-theme", "dark");
      } catch {
        /* ignore */
      }
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await loginDemo(page);

    const header = page.locator("header.glass-header").first();
    await expect(header).toBeVisible();
    expect(await header.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(28, 26, 22, 0.72)");

    const dialog = await openMenu(page);
    expect(await dialog.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(28, 26, 22)");
    await expect(dialog.getByRole("link", { name: "Tableau de bord" })).toHaveAttribute("aria-current", "page");
  });
});
