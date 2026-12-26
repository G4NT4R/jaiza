import { expect, test } from "@playwright/test";

async function readHeaderStyles(page: import("@playwright/test").Page) {
  return page.locator("header.glass-header").first().evaluate((el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      position: style.position,
      radius: parseFloat(style.borderTopLeftRadius),
      background: style.backgroundColor,
      backdrop: style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter"),
      borderWidth: parseFloat(style.borderTopWidth),
      shadow: style.boxShadow,
      top: Math.round(rect.top),
      width: Math.round(rect.width),
      viewport: document.documentElement.clientWidth,
    };
  });
}

test.describe("Floating glass header", () => {
  test("landing header is a sticky rounded glass pill that stays on screen", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const header = page.locator("header.glass-header").first();
    await expect(header).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();

    const styles = await readHeaderStyles(page);
    expect(styles.position).toBe("sticky");
    expect(styles.radius).toBeGreaterThan(999);
    expect(styles.borderWidth).toBe(1);
    expect(styles.shadow).not.toBe("none");
    expect(styles.backdrop).toContain("blur");
    // Translucent fill, not an opaque bar.
    expect(styles.background).toMatch(/^rgba\(.+,\s*0\.\d+\)$/);
    expect(styles.top).toBe(12);

    // The pill floats: it is narrower than the viewport and keeps its 12px gap while scrolling.
    expect(styles.width).toBeLessThan(styles.viewport);

    await page.evaluate(() => window.scrollTo(0, 900));
    await expect.poll(async () => (await readHeaderStyles(page)).top).toBe(12);
    await expect(header).toBeInViewport();

    // Anchor links land below the floating pill, not underneath it.
    await page.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: "Tarifs" }).click();
    await expect(page).toHaveURL(/#tarifs$/);
    await expect
      .poll(async () => {
        const headerBottom = await header.evaluate((el) => el.getBoundingClientRect().bottom);
        const sectionTop = await page.locator("#tarifs").evaluate((el) => el.getBoundingClientRect().top);
        return sectionTop >= headerBottom;
      })
      .toBe(true);
  });

  test("falls back to a solid surface when transparency is reduced", async ({ page }) => {
    await page.emulateMedia({ contrast: "more" });
    await page.goto("/");

    const styles = await readHeaderStyles(page);
    expect(styles.background).toBe("rgb(255, 255, 255)");
    expect(styles.backdrop).toBe("none");
  });

  test("has a dark variant with its own translucent surface", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("jaiza-theme", "dark");
      } catch {
        /* ignore */
      }
    });
    await page.goto("/");

    const styles = await readHeaderStyles(page);
    expect(styles.background).toBe("rgba(28, 26, 22, 0.72)");
    expect(styles.backdrop).toContain("blur");
    expect(styles.radius).toBeGreaterThan(999);
  });

  test("stays compact on mobile and keeps its CTA reachable", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const header = page.locator("header.glass-header").first();
    await expect(header).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeHidden();

    const cta = header.getByRole("link", { name: "Créer mon programme" });
    await expect(cta).toBeVisible();
    await expect(page.locator('[data-theme-toggle][data-ready="true"]').first()).toBeVisible();

    // The pill and its content fit the viewport without horizontal scroll.
    const metrics = await page.evaluate(() => {
      const el = document.querySelector("header.glass-header");
      const rect = el?.getBoundingClientRect();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        left: Math.round(rect?.left ?? -1),
        right: Math.round(rect?.right ?? -1),
      };
    });
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
    expect(metrics.left).toBeGreaterThanOrEqual(12);
    expect(metrics.right).toBeLessThanOrEqual(390 - 12);

    await cta.click();
    await expect(page).toHaveURL(/\/signup$/);
    await expect(page.locator("header.glass-header").first()).toBeVisible();
  });

  test("public join and card pages use the same glass pill", async ({ page }) => {
    await page.goto("/j/cafe-zellige");
    const joinStyles = await readHeaderStyles(page);
    expect(joinStyles.radius).toBeGreaterThan(999);
    expect(joinStyles.backdrop).toContain("blur");
    expect(joinStyles.position).toBe("sticky");

    await page.locator('input[name="termsAccepted"]').check();
    await page.locator('input[name="privacyAccepted"]').check();
    await page.getByRole("button", { name: "Obtenir ma carte" }).click();
    await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });

    const cardHeader = page.locator("header.glass-header").first();
    await expect(cardHeader).toBeVisible();
    const cardStyles = await readHeaderStyles(page);
    expect(cardStyles.radius).toBeGreaterThan(999);
    expect(cardStyles.backdrop).toContain("blur");
    expect(cardStyles.position).toBe("sticky");
    expect(cardStyles.background).toMatch(/^rgba\(.+,\s*0\.\d+\)$/);
  });
});
