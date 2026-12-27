import { expect, test, type Page } from "@playwright/test";
import { loginDemo, signupAndOnboard } from "./helpers";

const COOKIE_URL = "http://localhost:3000/";

type Clock = { weekday: number; minutes: number; month: number; day: number };

/** Current weekday/time/date in the demo location's timezone (Africa/Casablanca). */
async function casablancaClock(page: Page): Promise<Clock> {
  return page.evaluate(() => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Casablanca",
      weekday: "short",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
    const weekdays: Record<string, number> = {
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
      Sun: 7,
    };
    return {
      weekday: weekdays[get("weekday")] ?? 1,
      minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
      month: Number(get("month")),
      day: Number(get("day")),
    };
  });
}

function formatHm(minutes: number): string {
  const safe = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

type RuleOptions = {
  welcome: number;
  birthday: number;
  happyHour: boolean;
  silverAt: number;
  goldAt: number;
  silverBonus: number;
  goldBonus: number;
};

/** Fills the Programme rules form and saves it. Happy hour, when enabled, wraps "now". */
async function configureRules(page: Page, options: RuleOptions) {
  await page.goto("/program");
  await page.locator("#program-welcome").fill(String(options.welcome));
  await page.locator("#program-birthday").fill(String(options.birthday));
  await page.locator("#program-tier-silver-at").fill(String(options.silverAt));
  await page.locator("#program-tier-gold-at").fill(String(options.goldAt));
  await page.locator("#program-tier-silver-bonus").fill(String(options.silverBonus));
  await page.locator("#program-tier-gold-bonus").fill(String(options.goldBonus));

  const toggle = page.getByRole("switch", { name: "Activer l'heure heureuse ×2" });
  if ((await toggle.getAttribute("aria-checked")) !== String(options.happyHour)) {
    await toggle.click();
  }

  if (options.happyHour) {
    const clock = await casablancaClock(page);
    const start = (clock.minutes - 30 + 1440) % 1440;
    let end = (clock.minutes + 60) % 1440;
    if (start === end) end = (end + 1) % 1440;
    // When the window wraps midnight, also enable the next weekday so it stays active.
    const wraps = start > end;
    const days = [clock.weekday];
    if (wraps) days.push((clock.weekday % 7) + 1);
    for (let day = 1; day <= 7; day++) {
      const box = page.locator(`#program-happy-day-${day}`);
      if (days.includes(day)) await box.check();
      else await box.uncheck();
    }
    await page.locator("#program-happy-start").fill(formatHm(start));
    await page.locator("#program-happy-end").fill(formatHm(end));
  }

  await page.getByRole("button", { name: "Enregistrer les règles" }).click();
  await expect(page.locator(".alert").filter({ hasText: "Programme enregistré." })).toBeVisible();
}

async function assertNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function balanceOf(page: Page): Promise<number> {
  const raw = await page.getByTestId("terminal-balance").innerText();
  const match = raw.match(/\d+/);
  if (!match) throw new Error(`Unexpected balance text: ${raw}`);
  return Number(match[0]);
}

test.describe("Rewards 2.0 — bonuses, happy hour and tiers", () => {
  test("an owner configures bonuses, happy hour and tiers with validation and a live rules recap", async ({
    page,
  }) => {
    await signupAndOnboard(page, "Pâtisserie Règles");

    await page.goto("/program");
    await expect(
      page.getByRole("heading", { name: "Les règles affichées aux clients", level: 2 }),
    ).toBeVisible();
    const recap = page.locator("section", { has: page.locator("#rules-summary-title") });
    // Fresh accounts start with no bonuses, no happy hour and the default tiers.
    await expect(recap).toContainText("Aucun bonus à l'inscription.");
    await expect(recap).toContainText("Anniversaire non activé.");
    await expect(recap).toContainText("Heure heureuse désactivée.");
    await expect(recap).toContainText("Argent : dès 5 visites, +1 tampon par visite.");

    // Validation: Gold threshold must be higher than Silver.
    await page.locator("#program-tier-silver-at").fill("4");
    await page.locator("#program-tier-gold-at").fill("4");
    await page.getByRole("button", { name: "Enregistrer les règles" }).click();
    await expect(
      page.locator(".alert").filter({ hasText: "Vérifiez les champs signalés." }),
    ).toBeVisible();
    await expect(page.getByText("Le seuil Or doit être supérieur au seuil Argent.")).toBeVisible();

    // Validation: an enabled happy hour needs at least one day.
    const toggle = page.getByRole("switch", { name: "Activer l'heure heureuse ×2" });
    await toggle.click();
    for (let day = 1; day <= 7; day++) {
      const box = page.locator(`#program-happy-day-${day}`);
      if (await box.isChecked()) await box.uncheck();
    }
    await page.getByRole("button", { name: "Enregistrer les règles" }).click();
    await expect(page.getByText("Choisissez au moins un jour.")).toBeVisible();

    await configureRules(page, {
      welcome: 2,
      birthday: 1,
      happyHour: true,
      silverAt: 2,
      goldAt: 3,
      silverBonus: 1,
      goldBonus: 2,
    });

    await expect(recap).toContainText("+2 tampons offerts dès la création de la carte.");
    await expect(recap).toContainText("+1 tampon offert une fois par an le jour de l'anniversaire.");
    await expect(recap).toContainText("×2 sur la visite");
    await expect(recap).toContainText("Argent : dès 2 visites, +1 tampon par visite.");
    await expect(recap).toContainText("Or : dès 3 visites, +2 tampons par visite.");

    // Rules persist after a reload.
    await page.reload();
    await expect(page.locator("#program-welcome")).toHaveValue("2");
    await expect(page.locator("#program-birthday")).toHaveValue("1");
    await expect(page.locator("#program-tier-silver-at")).toHaveValue("2");
    await expect(page.locator("#program-tier-gold-at")).toHaveValue("3");
    await expect(
      page.getByRole("heading", { name: "Les règles affichées aux clients", level: 2 }),
    ).toBeVisible();
  });

  test("welcome bonus, birthday stamp, happy hour ×2 and Silver/Gold bonuses apply end to end", async ({
    page,
  }) => {
    await signupAndOnboard(page, "Boulangerie Bonus");
    await configureRules(page, {
      welcome: 2,
      birthday: 1,
      happyHour: true,
      silverAt: 2,
      goldAt: 3,
      silverBonus: 1,
      goldBonus: 2,
    });

    // Find the public join URL through the QR page.
    await page.goto("/qr");
    const joinHref = await page.locator('a[href^="/j/"]').first().getAttribute("href");
    expect(joinHref).toBeTruthy();
    const joinPath = new URL(joinHref!, COOKIE_URL).pathname;

    // Join page lists the active perks and captures the birthday.
    await page.goto(joinPath);
    await expect(page.getByRole("heading", { name: "Vos petits plus." })).toBeVisible();
    await expect(page.getByText("+2 tampons offerts dès l'inscription")).toBeVisible();
    await expect(page.getByText("+1 tampon le jour de votre anniversaire")).toBeVisible();
    await expect(page.getByText(/×2 .+ de \d{2}:\d{2} à \d{2}:\d{2}/).first()).toBeVisible();
    await expect(page.getByText("Palier Argent dès 2 visites : +1 tampon par visite")).toBeVisible();
    await expect(page.getByText("Palier Or dès 3 visites : +2 tampons par visite")).toBeVisible();

    const clock = await casablancaClock(page);
    await page.locator("#join-birthday-month").selectOption(String(clock.month));
    await page.locator("#join-birthday-day").selectOption(String(clock.day));
    await page.locator('input[name="termsAccepted"]').check();
    await page.locator('input[name="privacyAccepted"]').check();
    await page.getByRole("button", { name: "Obtenir ma carte" }).click();
    await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });

    const codeLocator = page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first();
    await expect(codeLocator).toBeVisible();
    const code = (await codeLocator.innerText()).trim();

    // Card page: tier badge, tier progress and the programme rules.
    await expect(page.getByText("Bonus de bienvenue : +2 tampons à l'inscription")).toBeVisible();
    await expect(page.getByText("Anniversaire : +1 tampon le jour J, une fois par an")).toBeVisible();
    await expect(page.getByText(/Heure heureuse : ×2/)).toBeVisible();
    await expect(page.getByText("Palier Bronze · encore 2 visites avant Argent.")).toBeVisible();

    // Terminal: the welcome bonus was credited on card creation (2 stamps, no visit yet).
    await page.goto("/scan");
    await page.locator("#terminal-code").fill(code);
    await page.getByRole("button", { name: "Rechercher" }).click();
    await expect(page.getByTestId("terminal-code")).toHaveText(code);
    await expect.poll(() => balanceOf(page)).toBe(2);
    await expect(page.getByText("Heure heureuse ×2").first()).toBeVisible();
    const panel = page.getByTestId("terminal-code").locator("xpath=ancestor::section[1]");
    await expect(panel.getByText("Bronze").first()).toBeVisible();

    // Visit 1: happy hour ×2 (2) + birthday stamp (1) = 3 → balance 5.
    await expect(page.getByRole("button", { name: /Ajouter \+2 tampons/ })).toBeVisible();
    await page.getByRole("button", { name: /Ajouter \+2 tampons/ }).click();
    await expect(page.getByTestId("terminal-flash")).toContainText(`+3 tampons pour ${code}`);
    await expect(page.getByTestId("terminal-flash")).toContainText("nouveau solde : 5 tampons");
    await expect.poll(() => balanceOf(page)).toBe(5);

    // Visit 2: still Bronze before the visit, birthday is once a year → +2 → balance 7.
    await page.getByRole("button", { name: /Ajouter \+2 tampons/ }).click();
    await expect(page.getByTestId("terminal-flash")).toContainText(`+2 tampons pour ${code}`);
    await expect.poll(() => balanceOf(page)).toBe(7);
    // The 2nd visit unlocks Silver: +1 per visit, preview becomes ×2 + 1 = 3.
    await expect(panel.getByText("Argent").first()).toBeVisible();
    await expect(panel.getByText(/encore 1 visite avant Or/)).toBeVisible();
    await expect(page.getByRole("button", { name: /Ajouter \+3 tampons/ })).toBeVisible();

    // Visit 3: Silver bonus → 2 + 1 = 3 → balance 10, and Gold is unlocked.
    await page.getByRole("button", { name: /Ajouter \+3 tampons/ }).click();
    await expect(page.getByTestId("terminal-flash")).toContainText(`+3 tampons pour ${code}`);
    await expect.poll(() => balanceOf(page)).toBe(10);
    await expect(panel.getByText("Or").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Ajouter \+4 tampons/ })).toBeVisible();

    // Visit 4: Gold bonus → 2 + 2 = 4 → balance 14.
    await page.getByRole("button", { name: /Ajouter \+4 tampons/ }).click();
    await expect(page.getByTestId("terminal-flash")).toContainText(`+4 tampons pour ${code}`);
    await expect.poll(() => balanceOf(page)).toBe(14);

    // Client record: tier, birthday and bonus history.
    await page.goto(`/clients/${code}`);
    await expect(page.getByText("Palier de fidélité")).toBeVisible();
    await expect(page.getByText("Palier maximal atteint")).toBeVisible();
    await expect(page.getByText("Bonus de bienvenue · +2 tampons")).toBeVisible();
    await expect(
      page.getByText("Visite · +3 tampons (heure heureuse ×2, anniversaire)"),
    ).toBeVisible();
    await expect(page.getByText("Heure heureuse ×2, palier Argent").first()).toBeVisible();
    await expect(page.getByText("palier Or").first()).toBeVisible();
  });

  test("rules read well in English and Arabic (RTL) without overflow", async ({ page, browser }) => {
    await loginDemo(page);
    await page.context().addCookies([{ name: "jaiza-locale", value: "en", url: COOKIE_URL }]);

    await page.goto("/program");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("heading", { name: "The rules shown to customers", level: 2 }),
    ).toBeVisible();
    const recapEn = page.locator("section", { has: page.locator("#rules-summary-title") });
    await expect(recapEn).toContainText("Birthday stamp");
    await expect(recapEn).toContainText("+1 stamp once a year on the customer's birthday.");
    await expect(recapEn).toContainText("Silver: from 30 visits, +1 stamp per visit.");
    await expect(recapEn).toContainText("Gold: from 60 visits, +2 stamps per visit.");

    await page.goto("/j/cafe-zellige");
    await expect(page.getByText("Little extras.")).toBeVisible();
    await expect(page.getByText("+1 stamp on your birthday")).toBeVisible();
    await expect(page.getByText("Silver tier from 30 visits: +1 stamp per visit")).toBeVisible();

    await page.context().addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
    await page.goto("/program");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(
      page.getByRole("heading", { name: "القواعد المعروضة على العملاء", level: 2 }),
    ).toBeVisible();
    const recapAr = page.locator("section", { has: page.locator("#rules-summary-title") });
    await expect(recapAr).toContainText("طابع عيد الميلاد");
    await expect(recapAr).toContainText("+1 طابع مرة واحدة في السنة يوم عيد ميلاد العميل.");
    await expect(recapAr).toContainText("فضي: من 30 زيارة، +1 طابع لكل زيارة.");
    await assertNoHorizontalOverflow(page);

    // Phone, Arabic: join page with the birthday fields and the rules list.
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    await context.addCookies([{ name: "jaiza-locale", value: "ar", url: COOKIE_URL }]);
    const phone = await context.newPage();
    try {
      await phone.goto("/j/cafe-zellige");
      await expect(phone.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(phone.getByText("لمسات إضافية.")).toBeVisible();
      await expect(phone.getByText("+1 طابع يوم عيد ميلادك")).toBeVisible();
      await expect(phone.locator("#join-birthday-month")).toBeVisible();
      await expect(phone.locator("#join-birthday-day")).toBeVisible();
      await assertNoHorizontalOverflow(phone);
    } finally {
      await context.close();
    }
  });
});
