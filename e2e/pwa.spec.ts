import { expect, test } from "@playwright/test";

const CLIENT_CODE_RE = /C-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}/;

type InstallPromptStub = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

test.describe("PWA — installable card and offline shell", () => {
  test("exposes a valid manifest, icons and the install prompt on public pages", async ({ page }) => {
    await page.goto("/");

    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
    expect(manifestHref).toBeTruthy();
    const manifestResponse = await page.request.get(new URL(manifestHref!, page.url()).toString());
    expect(manifestResponse.ok()).toBe(true);
    const manifest = await manifestResponse.json();

    expect(manifest.name).toContain("Jaiza");
    expect(manifest.short_name).toBe("Jaiza");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(manifest.theme_color).toBe("#0D5C4B");
    expect(manifest.background_color).toBe("#fbf7f0");

    const icons: Array<{ src: string; sizes: string; type: string; purpose?: string }> = manifest.icons;
    expect(icons.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    expect(icons.some((icon) => icon.purpose === "maskable")).toBe(true);
    for (const icon of icons) {
      const iconResponse = await page.request.get(new URL(icon.src, page.url()).toString());
      expect(iconResponse.ok()).toBe(true);
      expect(iconResponse.headers()["content-type"]).toContain("image/png");
      expect((await iconResponse.body()).length).toBeGreaterThan(1000);
    }

    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      "/icons/apple-touch-icon.png",
    );
    await expect(page.locator('meta[name="mobile-web-app-capable"]')).toHaveAttribute(
      "content",
      "yes",
    );
    await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute(
      "content",
      "Jaiza",
    );

    // Wait until the service worker registration and the install listener are ready.
    await expect(page.locator("html")).toHaveAttribute("data-pwa-ready", "true");

    await page.evaluate(() => {
      const event = new Event("beforeinstallprompt", { cancelable: true }) as InstallPromptStub;
      event.prompt = () => {
        (window as unknown as { __installPrompted?: boolean }).__installPrompted = true;
        return Promise.resolve();
      };
      event.userChoice = Promise.resolve({ outcome: "accepted", platform: "web" });
      window.dispatchEvent(event);
    });

    const prompt = page.getByRole("region", { name: "Installer l'application" });
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText("Installer Jaiza");
    await prompt.getByRole("button", { name: "Installer", exact: true }).click();
    await expect(prompt).toBeHidden();
    expect(
      await page.evaluate(() => (window as unknown as { __installPrompted?: boolean }).__installPrompted),
    ).toBe(true);

    // A fresh page load offers installation again; "Plus tard" remembers the dismissal for the session.
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-pwa-ready", "true");
    await page.evaluate(() => {
      const event = new Event("beforeinstallprompt", { cancelable: true }) as InstallPromptStub;
      event.prompt = () => Promise.resolve();
      event.userChoice = Promise.resolve({ outcome: "dismissed", platform: "web" });
      window.dispatchEvent(event);
    });
    await expect(prompt).toBeVisible();
    await prompt.getByRole("button", { name: "Plus tard" }).click();
    await expect(prompt).toBeHidden();
    await page.evaluate(() => {
      const event = new Event("beforeinstallprompt", { cancelable: true }) as InstallPromptStub;
      event.prompt = () => Promise.resolve();
      event.userChoice = Promise.resolve({ outcome: "dismissed", platform: "web" });
      window.dispatchEvent(event);
    });
    await expect(prompt).toBeHidden();
  });

  test("keeps a visited client card offline and serves the offline shell for uncached pages", async ({
    page,
    context,
  }) => {
    await page.goto("/j/cafe-zellige");
    await expect(page.locator("html")).toHaveAttribute("data-pwa-ready", "true");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    // Reload while online so the join page and its chunks go through the service worker.
    await page.reload();
    await page.locator('input[name="termsAccepted"]').check();
    await page.locator('input[name="privacyAccepted"]').check();
    await page.getByRole("button", { name: "Obtenir ma carte" }).click();
    await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });
    const cardUrl = page.url();

    // A full navigation through the worker caches the card document and its assets.
    await page.goto(cardUrl);
    await expect(page.getByText("Bienvenue ! Votre carte est prête.")).toBeVisible();
    const codeLocator = page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first();
    const code = (await codeLocator.innerText()).trim();
    expect(code).toMatch(CLIENT_CODE_RE);

    const cacheKeys = await page.evaluate(async () => (await caches.keys()).filter((key) => key.startsWith("jaiza-")));
    expect(cacheKeys.length).toBeGreaterThan(0);

    // Offline reload of the card: same code and QR from the cache.
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText("Bienvenue ! Votre carte est prête.")).toBeVisible();
    await expect(page.getByRole("img", { name: `QR code de votre carte ${code}` })).toBeVisible();

    // An unvisited page falls back to the precached offline shell.
    await page.goto("/conditions");
    await expect(page.getByRole("heading", { name: "Vous êtes hors ligne." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Retour à l'accueil" })).toBeVisible();

    // Back online, the retry action reloads the requested page.
    await context.setOffline(false);
    await page.getByRole("button", { name: "Réessayer" }).click();
    await expect(page.getByRole("heading", { name: "Conditions d'utilisation", exact: true })).toBeVisible();
  });
});
