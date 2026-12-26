import { chromium } from "@playwright/test";

const BASE = "https://jaiza-six.vercel.app";
const browser = await chromium.launch({ channel: "chromium" });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "fr-FR" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load", timeout: 60_000 });
  const html = page.locator("html");
  console.log("initial", await html.getAttribute("lang"), await html.getAttribute("dir"));
  const toggle = page.locator("header [data-locale-toggle]").first();
  console.log("toggle", (await toggle.textContent())?.trim());
  await toggle.click();
  await page.getByRole("menu", { name: "Langue de l'interface" }).getByRole("menuitemradio", { name: /English/ }).click();
  await page.getByRole("navigation", { name: "Main navigation" }).waitFor({ state: "attached", timeout: 20_000 });
  console.log("english", await html.getAttribute("lang"), await html.getAttribute("dir"), (await toggle.textContent())?.trim());
  console.log("cookie", (await ctx.cookies()).find((c) => c.name === "jaiza-locale")?.value);
  await page.reload({ waitUntil: "load" });
  console.log("reload", await html.getAttribute("lang"), (await page.locator("header [data-locale-toggle]").first().textContent())?.trim());

  // Login and check the settings picker + merchant shell in English, then Arabic.
  await page.goto(BASE + "/login", { waitUntil: "load", timeout: 60_000 });
  await page.locator("#login-email").fill("demo@jaiza.app");
  await page.locator('input[name="password"]').fill("demo1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((u) => u.pathname === "/dashboard", { timeout: 30_000 });
  console.log("shell en", await page.locator('aside[aria-label="Merchant space"]').isVisible());
  await page.goto(BASE + "/settings", { waitUntil: "load", timeout: 60_000 });
  const picker = page.locator("[data-locale-picker]");
  await picker.waitFor({ state: "visible" });
  await picker.getByRole("radio", { name: /العربية/ }).click();
  await html.waitFor();
  await page.waitForFunction(() => document.documentElement.lang === "ar" && document.documentElement.dir === "rtl", null, { timeout: 20_000 });
  console.log("arabic", await html.getAttribute("lang"), await html.getAttribute("dir"));
  console.log("ar sidebar", await page.locator('aside[aria-label="مساحة التاجر"]').isVisible());
  console.log("ar heading", await page.getByRole("heading", { name: "اللغة", level: 2 }).isVisible());
} finally {
  await browser.close();
}
