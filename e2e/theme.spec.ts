import { expect, test } from "@playwright/test";
import { loginDemo } from "./helpers";

async function waitForToggle(page: import("@playwright/test").Page) {
  await expect(page.locator('[data-theme-toggle][data-ready="true"]').first()).toBeVisible();
}

async function openThemeMenu(page: import("@playwright/test").Page) {
  await waitForToggle(page);
  await page.getByRole("button", { name: "Thème d'affichage" }).first().click();
  await expect(page.getByRole("menu", { name: "Thème d'affichage" })).toBeVisible();
}

test.describe("Dark mode & theme toggle", () => {
  test("switches light / dark / system from the header and persists the choice", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).not.toHaveClass(/dark/);
    await expect(html).toHaveAttribute("data-theme-mode", "system");

    // Dark
    await openThemeMenu(page);
    await page.getByRole("menuitemradio", { name: "Sombre" }).click();
    await expect(html).toHaveClass(/dark/);
    await expect(html).toHaveAttribute("data-theme-mode", "dark");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("jaiza-theme"))).toBe("dark");
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
      .toBe("rgb(18, 17, 14)");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#12110e");

    // Persisted across a full reload
    await page.reload();
    await expect(html).toHaveClass(/dark/);
    await expect(html).toHaveAttribute("data-theme-mode", "dark");

    // Light
    await openThemeMenu(page);
    await expect(page.getByRole("menuitemradio", { name: "Sombre" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("menuitemradio", { name: "Clair" }).click();
    await expect(html).not.toHaveClass(/dark/);
    await expect(html).toHaveAttribute("data-theme-mode", "light");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("jaiza-theme"))).toBe("light");
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
      .toBe("rgb(251, 247, 240)");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#fbf7f0");

    // System follows the OS preference live and stays saved as "system"
    await openThemeMenu(page);
    await page.getByRole("menuitemradio", { name: "Système" }).click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem("jaiza-theme"))).toBe("system");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(html).toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(html).not.toHaveClass(/dark/);
  });

  test("applies a stored dark preference before hydration (no flash)", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("jaiza-theme", "dark");
      } catch {
        /* ignore */
      }
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const state = await page.evaluate(() => {
      const root = document.documentElement;
      const meta = document.querySelector('meta[name="theme-color"]');
      return {
        dark: root.classList.contains("dark"),
        mode: root.dataset.themeMode,
        bg: getComputedStyle(document.body).backgroundColor,
        themeColor: meta?.getAttribute("content"),
      };
    });

    expect(state).toEqual({
      dark: true,
      mode: "dark",
      bg: "rgb(18, 17, 14)",
      themeColor: "#12110e",
    });
  });

  test("defaults to the system preference and reacts to OS changes", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);
    await expect(html).toHaveAttribute("data-theme-mode", "system");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("jaiza-theme"))).toBeNull();

    await openThemeMenu(page);
    await expect(page.getByRole("menuitemradio", { name: "Système" })).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu", { name: "Thème d'affichage" })).toBeHidden();

    await page.emulateMedia({ colorScheme: "light" });
    await expect(html).not.toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(html).toHaveClass(/dark/);
  });

  test("keeps the printable QR poster light when the app is dark", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("jaiza-theme", "dark");
      } catch {
        /* ignore */
      }
    });

    await loginDemo(page, "/qr");
    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);

    const poster = page.locator(".theme-light").first();
    await expect(poster).toBeVisible();
    const colors = await poster.evaluate((el) => {
      const style = getComputedStyle(el);
      const ink = el.querySelector("footer, p");
      return {
        ivory: style.getPropertyValue("--jaiza-ivory").trim(),
        ink: style.getPropertyValue("--jaiza-ink").trim(),
        text: ink ? getComputedStyle(ink).color : null,
      };
    });
    expect(colors.ivory).toBe("#fbf7f0");
    expect(colors.ink).toBe("#1c1b18");
    expect(colors.text).not.toBe("rgb(244, 239, 228)");
  });
});
