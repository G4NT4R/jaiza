import { expect, test, type Page } from "@playwright/test";
import { signupAndOnboard, uniqueSuffix } from "./helpers";

const COOKIE_URL = "http://localhost:3000/";
const CLIENT_CODE_RE = /C-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}/;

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
  options: { ref?: string; email?: string } = {},
): Promise<{ cardPath: string; code: string }> {
  const query = options.ref ? `?ref=${encodeURIComponent(options.ref)}` : "";
  await page.goto(`/j/${slug}${query}`);
  if (options.email) await page.locator("#join-email").fill(options.email);
  await page.locator("#join-first-name").fill(firstName);
  await page.locator('input[name="termsAccepted"]').check();
  await page.locator('input[name="privacyAccepted"]').check();
  await page.getByRole("button", { name: "Obtenir ma carte" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });
  const cardPath = new URL(page.url()).pathname;
  const code = (
    await page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first().innerText()
  ).trim();
  expect(code).toMatch(CLIENT_CODE_RE);
  return { cardPath, code };
}

async function openReferralSettings(page: Page) {
  await page.goto("/program");
  const section = page.getByTestId("program-referral");
  await section.scrollIntoViewIfNeeded();
  return section;
}

async function saveReferral(
  page: Page,
  options: {
    enabled: boolean;
    referrer: number;
    referee: number;
    cap: number;
    toggleName?: string;
  },
) {
  const section = await openReferralSettings(page);
  const toggle = section.getByRole("switch", {
    name: options.toggleName ?? "Activer le parrainage",
  });
  const checked = (await toggle.getAttribute("aria-checked")) === "true";
  if (checked !== options.enabled) await toggle.click();
  if (options.enabled) {
    await section.locator("#program-referral-referrer").fill(String(options.referrer));
    await section.locator("#program-referral-referee").fill(String(options.referee));
    await section.locator("#program-referral-cap").fill(String(options.cap));
  }
}

async function balanceText(page: Page): Promise<string> {
  return (
    await page
      .locator("dt", { hasText: "Solde actuel" })
      .locator("xpath=following-sibling::dd")
      .innerText()
  ).trim();
}

/** Credits one visit from the owner's counter terminal (/scan), like a cashier scan. */
async function creditVisit(page: Page, code: string) {
  await page.goto("/scan");
  await page.locator("#terminal-code").fill(code);
  await page.getByRole("button", { name: "Rechercher" }).click();
  await expect(page.getByTestId("terminal-code")).toHaveText(code);
  await page.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
  await expect(page.getByTestId("terminal-flash")).toContainText(`+1 tampon pour ${code}`);
}

test.describe("Referral programme (per-merchant option)", () => {
  test("is off by default, hidden on the client card, and disabled links grant nothing even on first visit", async ({
    page,
  }) => {
    const owner = await signupAndOnboard(page, "Café Parrainage Off");
    const slug = slugify(owner.businessName);

    // Fresh merchants start with referral off and zero bonuses.
    const section = await openReferralSettings(page);
    await expect(section.getByRole("heading", { name: "Parrainage", level: 2 })).toBeVisible();
    const toggle = section.getByRole("switch", { name: "Activer le parrainage" });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(section.locator("#program-referral-referrer")).toHaveValue("0");
    await expect(section.locator("#program-referral-referee")).toHaveValue("0");
    await expect(section.locator("#program-referral-cap")).toHaveValue("0");

    await page.goto("/dashboard");
    await expect(page.getByTestId("dashboard-referral")).toBeVisible();
    await expect(page.getByTestId("referral-disabled")).toHaveText("Parrainage désactivé");

    const first = await joinOnProgram(page, slug, "Nadia");
    await page.goto(first.cardPath);
    await expect(page.getByTestId("card-referral")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Parrainez vos proches" })).toHaveCount(0);

    // Even with a ?ref= code, a disabled option shows nothing and credits no bonus.
    await page.goto(`/j/${slug}?ref=${first.code}`);
    await expect(page.getByTestId("join-referral-banner")).toHaveCount(0);
    await expect(page.getByText(/Parrainage :/)).toHaveCount(0);

    const second = await joinOnProgram(page, slug, "Omar", { ref: first.code });
    await page.goto(second.cardPath);
    await expect(page.getByTestId("card-referral")).toHaveCount(0);

    await page.goto(`/clients/${first.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("0");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("0");
    await expect(page.getByTestId("client-referral-bonus")).toHaveText("0");
    await expect(page.getByTestId("client-referrer")).toContainText("Aucun parrain");
    expect(await balanceText(page)).toBe("0 tampon");

    await page.goto(`/clients/${second.code}`);
    await expect(page.getByTestId("client-referrer")).toContainText("Aucun parrain");
    expect(await balanceText(page)).toBe("0 tampon");

    // First visit while disabled: only the normal visit is credited, no referral bonus.
    await creditVisit(page, second.code);
    await page.goto(`/clients/${second.code}`);
    expect(await balanceText(page)).toBe("1 tampon");
    await expect(page.getByTestId("client-referrer")).toContainText("Aucun parrain");
    await expect(page.getByText(/Parrainage ·/)).toHaveCount(0);
  });

  test("defers both bonuses to the filleul's first credited visit, tracks V1 ROI, and enforces all guardrails", async ({
    page,
  }) => {
    const owner = await signupAndOnboard(page, "Café Parrainage");
    const slug = slugify(owner.businessName);
    const suffix = uniqueSuffix();
    const emailA = `parrain.${suffix}@jaiza.test`;
    const emailB = `filleul.${suffix}@jaiza.test`;

    // Enabling without any bonus is rejected and leaves the feature off.
    await saveReferral(page, { enabled: true, referrer: 0, referee: 0, cap: 0 });
    await page.getByRole("button", { name: "Enregistrer les règles" }).click();
    await expect(
      page.getByText("Renseignez au moins un bonus (parrain ou filleul) supérieur à 0."),
    ).toBeVisible();

    // Valid config: +2 to the referrer, +1 to the filleul, cap of 2 rewarded filleuls.
    await saveReferral(page, { enabled: true, referrer: 2, referee: 1, cap: 2 });
    await page.getByRole("button", { name: "Enregistrer les règles" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Programme enregistré." })).toBeVisible();

    const referrer = await joinOnProgram(page, slug, "Sara", { email: emailA });

    // The referrer card exposes a share link built from the referrer code.
    await page.goto(referrer.cardPath);
    const referralSection = page.getByTestId("card-referral");
    await expect(referralSection).toBeVisible();
    await expect(
      referralSection.getByRole("heading", { name: "Parrainez vos proches", level: 2 }),
    ).toBeVisible();
    const link = (await page.getByTestId("referral-link").innerText()).trim();
    expect(link).toContain(`/j/${slug}?ref=${referrer.code}`);
    await expect(page.getByTestId("referral-stats")).toHaveText("Aucun filleul pour l'instant");

    // The invited page shows the invite banner and the deferred programme rule.
    await page.goto(`/j/${slug}?ref=${referrer.code}`);
    const banner = page.getByTestId("join-referral-banner");
    await expect(banner).toBeVisible();
    await expect(banner).toContainText(`Vous avez été invité·e par ${referrer.code}`);
    await expect(banner).toContainText("+1 tampon offert à votre première visite");
    await expect(
      page.getByText(
        "Parrainage : +2 tampons au parrain, +1 tampon au filleul à la première visite du filleul",
      ),
    ).toBeVisible();

    // Sign-up with the link only creates a PENDING referral: no bonus credited yet.
    const filleulB = await joinOnProgram(page, slug, "Yassim", {
      ref: referrer.code,
      email: emailB,
    });
    await page.goto(filleulB.cardPath);
    await expect(page.getByTestId("card-referral")).toContainText(
      `Vous avez été parrainé·e par ${referrer.code}.`,
    );

    await page.goto(referrer.cardPath);
    await expect(page.getByTestId("referral-stats")).toHaveText(
      "1 filleul en attente de première visite",
    );

    await page.goto(`/clients/${referrer.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("0");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("1");
    await expect(page.getByTestId("client-referral-bonus")).toHaveText("0");
    await expect(page.getByTestId("client-referrer")).toContainText("Aucun parrain");
    expect(await balanceText(page)).toBe("0 tampon");
    const referrerCard = page.getByTestId("client-referral");
    await expect(referrerCard).toContainText(filleulB.code);
    await expect(referrerCard.getByTestId("client-filleul-pending-badge")).toHaveText("En attente");
    await expect(referrerCard).toContainText("Bonus versé à sa première visite");
    await expect(page.getByText(/Parrainage ·/)).toHaveCount(0);

    await page.goto(`/clients/${filleulB.code}`);
    await expect(page.getByTestId("client-referrer")).toContainText(referrer.code);
    await expect(page.getByTestId("client-referrer")).toContainText(
      "En attente de sa première visite",
    );
    expect(await balanceText(page)).toBe("0 tampon");
    await expect(page.getByText(/Parrainage ·/)).toHaveCount(0);

    // Dashboard: pending signup, zero visited, zero conversion, zero visits generated.
    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-total")).toHaveText("1 filleul inscrit");
    await expect(page.getByTestId("referral-pending")).toHaveText("1 en attente de première visite");
    await expect(page.getByTestId("referral-signups")).toHaveText("1");
    await expect(page.getByTestId("referral-came")).toHaveText("0");
    await expect(page.getByTestId("referral-conversion")).toHaveText("0 % de conversion");
    await expect(page.getByTestId("referral-visits")).toHaveText("0");
    await expect(page.getByTestId("referral-total-bonuses")).toHaveText("0");
    await expect(page.getByTestId("referral-bonuses")).toHaveText(
      "Bonus distribués : +0 tampon aux parrains, +0 tampon aux filleuls",
    );
    await expect(page.getByTestId("dashboard-referral")).toContainText(
      `${referrer.code} a invité ${filleulB.code} · en attente de sa première visite`,
    );

    // First cashier-credited visit: normal visit + filleul bonus, and referrer bonus.
    await creditVisit(page, filleulB.code);

    await page.goto(`/clients/${filleulB.code}`);
    expect(await balanceText(page)).toBe("2 tampons");
    await expect(page.getByTestId("client-referrer")).toContainText(referrer.code);
    await expect(page.getByTestId("client-referrer")).toContainText(
      "+1 tampon reçu à la première visite",
    );
    await expect(page.getByText("Visite · +1 tampon")).toBeVisible();
    await expect(page.getByText(`Parrainage · +1 tampon (parrain ${referrer.code})`)).toBeVisible();

    await page.goto(`/clients/${referrer.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("1");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("0");
    await expect(page.getByTestId("client-referral-bonus")).toHaveText("+2 tampons");
    expect(await balanceText(page)).toBe("2 tampons");
    const referrerCardValidated = page.getByTestId("client-referral");
    await expect(referrerCardValidated).toContainText(filleulB.code);
    await expect(referrerCardValidated).toContainText("+2 tampons pour le parrain");
    await expect(referrerCardValidated).toContainText("Première visite le");
    await expect(page.getByText(`Parrainage · +2 tampons (filleul ${filleulB.code})`)).toBeVisible();

    await page.goto(referrer.cardPath);
    await expect(page.getByTestId("referral-stats")).toHaveText(
      "1 filleul · +2 tampons gagnés",
    );

    // Dashboard V1 ROI: 1 signup, 1 came (100%), 1 visit generated, 3 bonuses distributed.
    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-total")).toHaveText("1 filleul inscrit");
    await expect(page.getByTestId("referral-pending")).toHaveText("Aucun en attente");
    await expect(page.getByTestId("referral-signups")).toHaveText("1");
    await expect(page.getByTestId("referral-came")).toHaveText("1");
    await expect(page.getByTestId("referral-conversion")).toHaveText("100 % de conversion");
    await expect(page.getByTestId("referral-visits")).toHaveText("1");
    await expect(page.getByTestId("referral-total-bonuses")).toHaveText("3");
    await expect(page.getByTestId("referral-bonuses")).toHaveText(
      "Bonus distribués : +2 tampons aux parrains, +1 tampon aux filleuls",
    );
    const dashboardReferral = page.getByTestId("dashboard-referral");
    await expect(dashboardReferral).toContainText(
      `${referrer.code} a parrainé ${filleulB.code} : +2 tampons au parrain, +1 tampon au filleul`,
    );

    // A second visit adds a normal visit and counts in "visits generated", with no extra bonus.
    await creditVisit(page, filleulB.code);
    await page.goto(`/clients/${filleulB.code}`);
    expect(await balanceText(page)).toBe("3 tampons");
    await page.goto(`/clients/${referrer.code}`);
    expect(await balanceText(page)).toBe("2 tampons");
    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-visits")).toHaveText("2");
    await expect(page.getByTestId("referral-total-bonuses")).toHaveText("3");

    // Guardrail: a client re-joining with their own code (same email) restores
    // their card with no self-referral bonus and no new referral row.
    await page.goto(`/j/${slug}?ref=${referrer.code}`);
    await page.locator("#join-email").fill(emailA);
    await page.locator("#join-first-name").fill("Sara");
    await page.locator('input[name="termsAccepted"]').check();
    await page.locator('input[name="privacyAccepted"]').check();
    await page.getByRole("button", { name: "Obtenir ma carte" }).click();
    await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });
    const referrerCardPath = new URL(page.url()).pathname;
    expect(referrerCardPath).not.toBe(referrer.cardPath);
    await expect(page.getByText("Nous avons retrouvé votre carte.")).toBeVisible();
    await expect(page.getByTestId("card-referral")).toBeVisible();
    await expect(page.getByTestId("referral-stats")).toHaveText("1 filleul · +2 tampons gagnés");
    await page.goto(`/clients/${referrer.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("1");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("0");
    expect(await balanceText(page)).toBe("2 tampons");

    // Guardrail: one bonus per filleul — restoring an existing filleul with the same
    // referral link never creates a second referral or credits anything.
    await joinOnProgram(page, slug, "Yassim", { ref: referrer.code, email: emailB });
    await page.goto(`/clients/${filleulB.code}`);
    expect(await balanceText(page)).toBe("3 tampons");
    await page.goto(`/clients/${referrer.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("1");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("0");
    expect(await balanceText(page)).toBe("2 tampons");
    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-total")).toHaveText("1 filleul inscrit");

    // Pending signups do not consume the cap: two more friends can sign up while
    // only 1 filleul is validated, so both get pending rows.
    const filleulC = await joinOnProgram(page, slug, "Lina", { ref: referrer.code });
    const filleulD = await joinOnProgram(page, slug, "Karim", { ref: referrer.code });

    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-total")).toHaveText("3 filleuls inscrits");
    await expect(page.getByTestId("referral-pending")).toHaveText("2 en attente de première visite");
    await expect(page.getByTestId("referral-signups")).toHaveText("3");
    await expect(page.getByTestId("referral-came")).toHaveText("1");
    await expect(page.getByTestId("referral-conversion")).toHaveText("33 % de conversion");
    await expect(page.getByTestId("referral-visits")).toHaveText("2");
    await expect(page.getByTestId("referral-total-bonuses")).toHaveText("3");

    // First of the two pending filleuls validates and reaches the cap of 2.
    // Replaying the same credit reference (offline sync retry) must be idempotent:
    // the first call credits the visit and both bonuses once, the retry is a duplicate.
    await page.goto(`/clients/${filleulC.code}`);
    const retryReference = `referral-retry-${suffix}`;
    const statuses = await page.evaluate(
      async ({ code, reference }) => {
        const post = async () => {
          const response = await fetch("/api/cashier/credit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code, reference }),
          });
          const json = (await response.json()) as { ok: boolean; result?: { status: string } };
          return json.result?.status ?? "error";
        };
        return [await post(), await post()];
      },
      { code: filleulC.code, reference: retryReference },
    );
    expect(statuses).toEqual(["credited", "duplicate"]);
    await page.reload();
    expect(await balanceText(page)).toBe("2 tampons");
    await page.goto(`/clients/${referrer.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("2");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("1");
    await expect(page.getByTestId("client-referral-bonus")).toHaveText("+4 tampons");
    expect(await balanceText(page)).toBe("4 tampons");

    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-total")).toHaveText("3 filleuls inscrits");
    await expect(page.getByTestId("referral-pending")).toHaveText("1 en attente de première visite");
    await expect(page.getByTestId("referral-came")).toHaveText("2");
    await expect(page.getByTestId("referral-conversion")).toHaveText("67 % de conversion");
    await expect(page.getByTestId("referral-visits")).toHaveText("3");
    await expect(page.getByTestId("referral-total-bonuses")).toHaveText("6");
    await expect(page.getByTestId("referral-bonuses")).toHaveText(
      "Bonus distribués : +4 tampons aux parrains, +2 tampons aux filleuls",
    );

    // The other pending filleul visits past the cap: normal visit only, no bonus,
    // referral stays pending and the visit is not counted as referral-generated.
    await creditVisit(page, filleulD.code);
    await page.goto(`/clients/${filleulD.code}`);
    expect(await balanceText(page)).toBe("1 tampon");
    await expect(page.getByTestId("client-referrer")).toContainText(referrer.code);
    await expect(page.getByTestId("client-referrer")).toContainText(
      "En attente de sa première visite",
    );
    await expect(page.getByText(/Parrainage ·/)).toHaveCount(0);
    await page.goto(`/clients/${referrer.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("2");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("1");
    await expect(page.getByTestId("client-referral-bonus")).toHaveText("+4 tampons");
    expect(await balanceText(page)).toBe("4 tampons");
    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-came")).toHaveText("2");
    await expect(page.getByTestId("referral-visits")).toHaveText("3");
    await expect(page.getByTestId("referral-total-bonuses")).toHaveText("6");

    // A new signup once the cap is already reached by validated filleuls is not recorded.
    const filleulE = await joinOnProgram(page, slug, "Salma", { ref: referrer.code });
    await page.goto(`/clients/${filleulE.code}`);
    expect(await balanceText(page)).toBe("0 tampon");
    await expect(page.getByTestId("client-referrer")).toContainText("Aucun parrain");
    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-total")).toHaveText("3 filleuls inscrits");
    await expect(page.getByTestId("referral-pending")).toHaveText("1 en attente de première visite");

    // Pending referral created while enabled, then the option is disabled before
    // the first visit: no bonus to either side and no validation.
    const filleulF = await joinOnProgram(page, slug, "Nora", { ref: filleulC.code });
    await page.goto(`/clients/${filleulC.code}`);
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("1");
    expect(await balanceText(page)).toBe("2 tampons");

    await saveReferral(page, { enabled: false, referrer: 2, referee: 1, cap: 2 });
    await page.getByRole("button", { name: "Enregistrer les règles" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Programme enregistré." })).toBeVisible();

    await page.goto(`/j/${slug}?ref=${referrer.code}`);
    await expect(page.getByTestId("join-referral-banner")).toHaveCount(0);
    await expect(page.getByText(/Parrainage :/)).toHaveCount(0);

    await creditVisit(page, filleulF.code);
    await page.goto(`/clients/${filleulF.code}`);
    expect(await balanceText(page)).toBe("1 tampon");
    await expect(page.getByTestId("client-referrer")).toContainText(filleulC.code);
    await expect(page.getByTestId("client-referrer")).toContainText(
      "En attente de sa première visite",
    );
    await expect(page.getByText(/Parrainage ·/)).toHaveCount(0);

    await page.goto(`/clients/${filleulC.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("0");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("1");
    await expect(page.getByTestId("client-referral-bonus")).toHaveText("0");
    expect(await balanceText(page)).toBe("2 tampons");

    // While disabled, new signups with a link are ignored and their first visit grants nothing.
    const filleulG = await joinOnProgram(page, slug, "Rania", { ref: referrer.code });
    await creditVisit(page, filleulG.code);
    await page.goto(`/clients/${filleulG.code}`);
    expect(await balanceText(page)).toBe("1 tampon");
    await expect(page.getByTestId("client-referrer")).toContainText("Aucun parrain");
    await expect(page.getByText(/Parrainage ·/)).toHaveCount(0);

    // The client card hides the share section while disabled; merchant tracking stays.
    await page.goto(referrerCardPath);
    await expect(
      page.locator("p.mono").filter({ hasText: referrer.code }).first(),
    ).toBeVisible();
    await expect(page.getByTestId("card-referral")).toHaveCount(0);

    await page.goto(`/clients/${referrer.code}`);
    await expect(page.getByTestId("client-filleul-count")).toHaveText("2");
    await expect(page.getByTestId("client-filleul-pending")).toHaveText("1");
    await expect(page.getByTestId("client-referral-bonus")).toHaveText("+4 tampons");
    await page.goto("/dashboard");
    await expect(page.getByTestId("referral-disabled")).toHaveText("Parrainage désactivé");
  });

  test("renders the settings, share card, invite and ROI metrics in English and Arabic with RTL and no overflow", async ({
    page,
  }) => {
    const owner = await signupAndOnboard(page, "Salon Parrainage");
    const slug = slugify(owner.businessName);

    await saveReferral(page, { enabled: true, referrer: 2, referee: 1, cap: 0 });
    await page.getByRole("button", { name: "Enregistrer les règles" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Programme enregistré." })).toBeVisible();
    const referrer = await joinOnProgram(page, slug, "Salma");

    // English.
    await chooseLocale(page, "en");
    const html = page.locator("html");
    const enSection = await openReferralSettings(page);
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");
    await expect(enSection.getByRole("heading", { name: "Referral", level: 2 })).toBeVisible();
    await expect(enSection.getByRole("switch", { name: "Enable referrals" })).toBeVisible();
    await expect(enSection.getByText("Referrer bonus")).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.goto(referrer.cardPath);
    const enCard = page.getByTestId("card-referral");
    await expect(
      enCard.getByRole("heading", { name: "Invite your friends", level: 2 }),
    ).toBeVisible();
    await expect(enCard).toContainText(
      "Share your link: your friend gets +1 stamp and you get +2 stamps after their first visit at the counter.",
    );
    await expect(page.getByTestId("referral-stats")).toHaveText("No referred friends yet");
    await assertNoHorizontalOverflow(page);

    await page.goto(`/j/${slug}?ref=${referrer.code}`);
    await expect(page.getByTestId("join-referral-banner")).toContainText(
      `You were invited by ${referrer.code}: +1 stamp offered on your first visit.`,
    );
    await expect(
      page.getByText(
        "Referral: +2 stamps for the referrer, +1 stamp for the friend on the friend's first visit",
      ),
    ).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.goto("/dashboard");
    const enReferral = page.getByTestId("dashboard-referral");
    await expect(enReferral).toContainText("Friends signed up");
    await expect(enReferral).toContainText("Friends who came");
    await expect(enReferral).toContainText("Visits generated");
    await expect(enReferral).toContainText("Bonuses distributed");
    await expect(page.getByTestId("referral-conversion")).toHaveText("0% conversion");
    await assertNoHorizontalOverflow(page);

    // Arabic (RTL), including a phone width where the share section and metrics may overflow.
    await chooseLocale(page, "ar");
    const arSection = await openReferralSettings(page);
    await expect(html).toHaveAttribute("lang", "ar");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(html).toHaveCSS("direction", "rtl");
    await expect(arSection.getByRole("heading", { name: "الإحالة", level: 2 })).toBeVisible();
    await expect(arSection.getByRole("switch", { name: "تفعيل الإحالة" })).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(referrer.cardPath);
    const arCard = page.getByTestId("card-referral");
    const arHeading = arCard.getByRole("heading", { name: "ادعُ أصدقاءك", level: 2 });
    await expect(arHeading).toBeVisible();
    await expect(arCard).toContainText(
      "شارك رابطك: يحصل صديقك على +1 طابع وتحصل أنت على +2 طابعان بعد أول زيارة له عند المنضدة.",
    );
    await expect(
      page.getByText("الإحالة: +2 طابعان للمُحيل، +1 طابع للمُحال عند أول زيارة للمُحال"),
    ).toBeVisible();
    const fontFamily = await arHeading.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(fontFamily).toContain("Cairo");
    await assertNoHorizontalOverflow(page);

    await page.goto(`/j/${slug}?ref=${referrer.code}`);
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(page.getByTestId("join-referral-banner")).toContainText(`لقد دعاك ${referrer.code}`);
    await expect(page.getByText(/الإحالة:/)).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.goto("/dashboard");
    const arReferral = page.getByTestId("dashboard-referral");
    await expect(arReferral).toContainText("الأصدقاء المسجلون");
    await expect(arReferral).toContainText("الأصدقاء الذين حضروا");
    await expect(arReferral).toContainText("الزيارات الناتجة");
    await expect(arReferral).toContainText("المكافآت الموزعة");
    await assertNoHorizontalOverflow(page);
  });
});
