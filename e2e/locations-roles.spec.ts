import { expect, test, type Page } from "@playwright/test";
import { loginDemo, signupAndOnboard, uniqueSuffix } from "./helpers";

const DEMO_LOCATION_ID = "33333333-3333-4333-8333-333333333333";
const ANFA_LOCATION_ID = "55555555-5555-4555-8555-555555555555";

async function loginAs(page: Page, email: string, password: string, home: string) {
  await page.goto("/login");
  await page.locator("#login-email").fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL((url) => url.pathname === home, { timeout: 20_000 });
}

async function joinAndGetCode(page: Page): Promise<string> {
  await page.locator('input[name="termsAccepted"]').check();
  await page.locator('input[name="privacyAccepted"]').check();
  await page.getByRole("button", { name: "Obtenir ma carte" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });
  const codeLocator = page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first();
  await expect(codeLocator).toBeVisible();
  return (await codeLocator.innerText()).trim();
}

async function balanceOf(page: Page): Promise<number> {
  const raw = await page.getByTestId("terminal-balance").innerText();
  const match = raw.match(/\d+/);
  if (!match) throw new Error(`Unexpected balance text: ${raw}`);
  return Number(match[0]);
}

test.describe("Multi-location, roles & activity journal", () => {
  test("owner creates, edits and switches location; each location has its own public link and clients", async ({
    page,
    browser,
  }) => {
    const { businessName } = await signupAndOnboard(page, "Réseau Test");
    const suffix = uniqueSuffix();
    const locationName = `Succursale ${suffix}`;
    const renamed = `${locationName} Bis`;

    await page.goto("/locations");
    await expect(page.getByRole("heading", { name: "Points de vente", level: 1 })).toBeVisible();
    await expect(page.locator("#shell-location-switch")).toHaveCount(0);
    const initialCard = page.locator("li").filter({ hasText: "Comptoir principal" }).first();
    await expect(initialCard).toBeVisible();
    await expect(initialCard.getByText("Point de vente actif")).toBeVisible();
    const initialSlug = (
      await initialCard.getByRole("link", { name: "Page d'inscription" }).getAttribute("href")
    )!.replace("/j/", "");

    // Create a second location: the programme and rewards are copied from the active one.
    await page.locator("#location-name").fill(locationName);
    await page.locator("#location-address").fill("22 avenue de la Gare, Casablanca");
    await page.getByRole("button", { name: "Créer le point de vente" }).click();
    await expect(page.getByText(new RegExp(`Point de vente « ${locationName} » créé`))).toBeVisible();

    const newCard = page.locator("li").filter({ hasText: locationName }).first();
    await expect(newCard).toBeVisible();
    await expect(page.locator("#shell-location-switch")).toBeVisible();

    // Rename it through the inline edit form.
    await newCard.getByRole("button", { name: "Modifier" }).click();
    await newCard.locator('input[name="name"]').fill(renamed);
    await newCard.locator('input[name="address"]').fill("24 avenue de la Gare, Casablanca");
    await newCard.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator("li").filter({ hasText: renamed }).first().getByRole("heading")).toHaveText(
      renamed,
    );
    await expect(
      page.locator("li").filter({ hasText: renamed }).first().locator('input[name="name"]'),
    ).toHaveCount(0);

    const renamedCard = page.locator("li").filter({ hasText: renamed }).first();
    const publicHref = await renamedCard
      .getByRole("link", { name: "Page d'inscription" })
      .getAttribute("href");
    expect(publicHref).toMatch(/^\/j\/[a-z0-9-]+$/);
    const slug = publicHref!.replace("/j/", "");

    // A visitor joining through the new location's slug lands in that location only.
    const visitorContext = await browser.newContext();
    const visitorPage = await visitorContext.newPage();
    let joinedCode: string;
    try {
      await visitorPage.goto(publicHref!);
      await expect(visitorPage.getByRole("heading", { name: "Obtenez votre carte" })).toBeVisible();
      await expect(visitorPage.getByText(businessName).first()).toBeVisible();
      joinedCode = await joinAndGetCode(visitorPage);
      await expect(visitorPage.getByText("Café maison offert").first()).toBeVisible();
    } finally {
      await visitorContext.close();
    }

    // Switch the active location from the card: the QR page and clients follow it.
    await page.goto("/locations");
    const switchCard = page.locator("li").filter({ hasText: renamed }).first();
    await switchCard.getByRole("button", { name: "Ouvrir" }).click();
    await expect(
      page.locator("li").filter({ hasText: renamed }).first().getByText("Point de vente actif"),
    ).toBeVisible({ timeout: 15_000 });

    await page.goto("/qr");
    await expect(page.getByText(new RegExp(`/j/${slug}`)).first()).toBeVisible();
    await page.goto("/clients");
    await expect(page.getByText(joinedCode)).toBeVisible();

    // The first location's own public URL remains untouched.
    await page.locator("#shell-location-switch").selectOption({ label: "Comptoir principal" });
    await expect(page.getByText("Pas encore de client inscrit.")).toBeVisible({ timeout: 15_000 });
    await page.goto("/qr");
    await expect(page.getByText(new RegExp(`/j/${initialSlug}`)).first()).toBeVisible();
    await page.goto("/clients");
    await expect(page.getByText(joinedCode)).toHaveCount(0);

    // Both actions are journaled with their author and location.
    await page.goto("/activity");
    await expect(page.getByText(`Point de vente créé : ${locationName}`)).toBeVisible();
    await expect(page.getByText(`Point de vente modifié : ${renamed}`)).toBeVisible();
  });

  test("demo owner sees per-location stats, manages roles and filters the activity journal", async ({
    page,
    browser,
  }) => {
    const suffix = uniqueSuffix();
    const staffName = `Nora Test ${suffix}`;
    const staffEmail = `staff.${suffix}@jaiza.test`;

    await loginDemo(page);
    await page.goto("/locations");
    await expect(page.getByRole("heading", { name: "Points de vente", level: 1 })).toBeVisible();

    const gauthierCard = page.locator("li").filter({ hasText: "Café Zellige - Gauthier" }).first();
    const anfaCard = page.locator("li").filter({ hasText: "Café Zellige - Anfa" }).first();
    await expect(gauthierCard).toBeVisible();
    await expect(anfaCard).toBeVisible();
    await expect(anfaCard).toContainText("/j/cafe-zellige-anfa");

    const statValue = async (card: typeof anfaCard, label: string) => {
      const value = card
        .locator("dl > div")
        .filter({ has: page.locator("dt", { hasText: new RegExp(`^${label}$`) }) })
        .locator("dd");
      return Number((await value.innerText()).replace(/[^\d]/g, ""));
    };
    const gauthierClients = await statValue(gauthierCard, "Clients");
    const anfaClients = await statValue(anfaCard, "Clients");
    expect(gauthierClients).toBeGreaterThan(anfaClients);
    expect(anfaClients).toBeGreaterThanOrEqual(4);
    expect(await statValue(anfaCard, "Membres assignés")).toBeGreaterThanOrEqual(0);

    // Team page lists the seeded owner, manager and cashier; the owner is locked.
    await page.goto("/team");
    await expect(page.getByRole("heading", { name: "Équipe", level: 1 })).toBeVisible();
    const ownerRow = page.locator("li").filter({ hasText: "demo@jaiza.app" }).first();
    await expect(ownerRow).toContainText("Propriétaire");
    await expect(ownerRow.getByRole("button", { name: "Retirer" })).toHaveCount(0);
    await expect(page.locator("li").filter({ hasText: "manager@jaiza.app" }).first()).toContainText(
      "Gérant",
    );
    await expect(page.locator("li").filter({ hasText: "cashier@jaiza.app" }).first()).toContainText(
      "Caissier",
    );
    await expect(
      page.locator("li").filter({ hasText: "cashier@jaiza.app" }).first(),
    ).toContainText("Café Zellige - Gauthier");

    // Add a cashier scoped to Anfa, promote them to manager (all locations), then remove them.
    await page.locator("#team-name").fill(staffName);
    await page.locator("#team-email").fill(staffEmail);
    await page.locator("#team-password").fill("Staffpass123");
    await page.locator("#team-location").selectOption({ label: "Café Zellige - Anfa" });
    await page.getByRole("button", { name: "Ajouter le membre" }).click();
    await expect(page.locator(".alert-success")).toContainText(staffEmail);

    const staffRow = page.locator("li").filter({ hasText: staffEmail }).first();
    await expect(staffRow).toContainText("Caissier");
    await expect(staffRow).toContainText("Café Zellige - Anfa");
    await staffRow.locator('select[name="role"]').selectOption("manager");
    await staffRow.locator('select[name="locationId"]').selectOption("");
    await staffRow.getByRole("button", { name: "Mettre à jour" }).click();
    await expect(staffRow.getByRole("status")).toHaveText("Membre mis à jour.");
    await expect(staffRow).toContainText("Gérant");
    await expect(staffRow).toContainText("Tous les points de vente");

    page.once("dialog", (dialog) => dialog.accept());
    await staffRow.getByRole("button", { name: "Retirer" }).click();
    await page.waitForURL(/\/team\?flash=removed$/);
    await expect(page.getByText("Membre retiré de l'équipe.")).toBeVisible();
    await expect(page.locator("li").filter({ hasText: staffEmail })).toHaveCount(0);

    // Activity journal: seeded rows, the new member events, and location filtering.
    await page.goto("/activity");
    await expect(page.getByRole("heading", { name: "Journal d'activité", level: 1 })).toBeVisible();
    await expect(page.getByText("Membre ajouté : Omar Lahlou (Caissier)")).toBeVisible();
    await expect(page.getByText(`Membre ajouté : ${staffName} (Caissier)`)).toBeVisible();
    await expect(page.getByText(`Membre retiré : ${staffName}`)).toBeVisible();

    await page.locator("#activity-location").selectOption(ANFA_LOCATION_ID);
    await page.getByRole("button", { name: "Afficher" }).click();
    await expect(page).toHaveURL(new RegExp(`location=${ANFA_LOCATION_ID}`));
    await expect(page.getByText("Point de vente créé : Café Zellige - Anfa")).toBeVisible();
    await expect(page.getByText("Règles du programme mises à jour")).toHaveCount(0);

    // Switching location from the sidebar updates the QR join link and clients list.
    await page.goto("/qr");
    await expect(page.getByText(/\/j\/cafe-zellige$/).first()).toBeVisible();
    await page.locator("#shell-location-switch").selectOption({ label: "Café Zellige - Anfa" });
    await expect(page.getByText(/\/j\/cafe-zellige-anfa/).first()).toBeVisible({ timeout: 15_000 });
    await page.goto("/clients");
    await expect(page.getByText("C-ANF2K4").first()).toBeVisible();
    await expect(page.getByText("C-7K2M9Q")).toHaveCount(0);

    // The Anfa public page resolves its own slug and creates clients in Anfa.
    const visitorContext = await browser.newContext();
    const visitorPage = await visitorContext.newPage();
    let joinedCode: string;
    try {
      await visitorPage.goto("/j/cafe-zellige-anfa");
      await expect(visitorPage.getByRole("heading", { name: "Obtenez votre carte" })).toBeVisible();
      await expect(visitorPage.getByText("Café Zellige").first()).toBeVisible();
      joinedCode = await joinAndGetCode(visitorPage);
    } finally {
      await visitorContext.close();
    }
    await page.goto("/clients");
    await expect(page.getByText(joinedCode).first()).toBeVisible();
  });

  test("manager pilots the programme and switches location but cannot open team or subscription", async ({
    page,
  }) => {
    await loginAs(page, "manager@jaiza.app", "demo1234", "/dashboard");
    const sidebar = page.locator('aside[aria-label="Espace commerçant"]');
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("link", { name: /Points de vente/ })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: /Journal d'activité/ })).toBeVisible();
    await expect(sidebar.locator('a[href="/team"]')).toHaveCount(0);
    await expect(sidebar.locator('a[href="/subscription"]')).toHaveCount(0);
    await expect(sidebar).toContainText("Gérant");

    // Manager-only pages remain reachable.
    for (const path of ["/analytics", "/clients", "/rewards", "/program", "/automations"]) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${path.replace(/\//g, "\\/")}$`));
    }

    // Owner-only pages bounce back to the dashboard.
    await page.goto("/team");
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.goto("/subscription");
    await expect(page).toHaveURL(/\/dashboard$/);

    // Locations are visible with stats, but read-only for managers.
    await page.goto("/locations");
    await expect(page.getByText("Seul le propriétaire peut créer ou modifier un point de vente.")).toBeVisible();
    await expect(page.locator("#location-name")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Créer le point de vente" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Modifier" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Café Zellige - Anfa" })).toBeVisible();

    // A manager can switch to Anfa and work on its data.
    const anfaCard = page.locator("li").filter({ hasText: "Café Zellige - Anfa" }).first();
    await anfaCard.getByRole("button", { name: "Ouvrir" }).click();
    await expect(
      page.locator("li").filter({ hasText: "Café Zellige - Anfa" }).first().getByText("Point de vente actif"),
    ).toBeVisible({ timeout: 15_000 });
    await page.goto("/clients");
    await expect(page.getByText("C-ANF2K4").first()).toBeVisible();
    await page.goto("/qr");
    await expect(page.getByText(/\/j\/cafe-zellige-anfa/).first()).toBeVisible();

    // The activity journal is readable and filterable by a manager.
    await page.goto("/activity");
    await expect(page.getByText("Règles du programme mises à jour")).toBeVisible();
    await page.locator("#activity-location").selectOption(DEMO_LOCATION_ID);
    await page.getByRole("button", { name: "Afficher" }).click();
    await expect(page).toHaveURL(new RegExp(`location=${DEMO_LOCATION_ID}`));
    await expect(page.getByText("Règles du programme mises à jour")).toBeVisible();
  });

  test("member cashier lands on the terminal, is confined to their own location and cannot export data", async ({
    page,
  }) => {
    await loginAs(page, "cashier@jaiza.app", "demo1234", "/scan");
    await expect(page.getByRole("heading", { name: "Scanner une carte", level: 1 })).toBeVisible();

    const sidebar = page.locator('aside[aria-label="Espace commerçant"]');
    await expect(sidebar).toBeVisible();
    await expect(sidebar).toContainText("Caissier");
    await expect(sidebar).toContainText("Café Zellige - Gauthier");
    await expect(sidebar.locator('nav a[href]')).toHaveCount(1);
    await expect(sidebar.locator('nav a[href="/scan"]')).toBeVisible();
    await expect(page.locator("#shell-location-switch")).toHaveCount(0);

    // Every back-office route redirects the cashier back to their terminal.
    for (const path of [
      "/dashboard",
      "/clients",
      "/clients/C-7K2M9Q",
      "/analytics",
      "/rewards",
      "/program",
      "/automations",
      "/locations",
      "/team",
      "/activity",
      "/settings",
      "/subscription",
    ]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/scan$/);
      await expect(page.getByRole("heading", { name: "Scanner une carte", level: 1 })).toBeVisible();
    }

    // Exports and analytics APIs are forbidden for the cashier role.
    for (const path of ["/api/export/clients", "/api/analytics/export?range=30", "/api/analytics/report"]) {
      const response = await page.request.get(path);
      expect(response.status(), path).toBe(403);
    }

    // The cashier terminal only sees clients of its own location.
    const denied = await page.request.post("/api/cashier/lookup", { data: { code: "C-ANF2K4" } });
    expect(denied.status()).toBe(404);
    expect((await denied.json()).error).toBe("client_not_found");

    const allowed = await page.request.post("/api/cashier/lookup", { data: { code: "C-4N7T2X" } });
    expect(allowed.status()).toBe(200);
    expect((await allowed.json()).ok).toBe(true);

    // The cashier can credit and undo a visit on the terminal.
    const code = "C-4N7T2X";
    await page.locator("#terminal-code").fill(code);
    await page.getByRole("button", { name: "Rechercher" }).click();
    await expect(page.getByTestId("terminal-code")).toHaveText(code);
    const start = await balanceOf(page);
    await page.getByRole("button", { name: /Ajouter \+1 tampon/ }).click();
    await expect.poll(() => balanceOf(page), { timeout: 15_000 }).toBe(start + 1);
    await expect(page.getByTestId("terminal-flash")).toContainText(`+1 tampon pour ${code}`);
    await page.getByTestId("terminal-undo").click();
    await expect.poll(() => balanceOf(page), { timeout: 15_000 }).toBe(start);
    await expect(page.getByTestId("terminal-flash")).toContainText(`Dernier tampon annulé pour ${code}`);
  });

  test("a second merchant cannot touch another merchant's locations, team, clients or journal", async ({
    page,
  }) => {
    const suffix = uniqueSuffix();
    const staffEmail = `isolated.${suffix}@jaiza.test`;
    await signupAndOnboard(page, "Cloison Test");

    await page.goto("/locations");
    await expect(page.getByText("Café Zellige - Gauthier")).toHaveCount(0);
    await expect(page.getByText("Café Zellige - Anfa")).toHaveCount(0);
    const ownCard = page.locator("li").filter({ hasText: "Comptoir principal" }).first();
    await expect(ownCard).toBeVisible();

    // Tampering with the hidden id of the edit form cannot rename the demo location.
    await ownCard.getByRole("button", { name: "Modifier" }).click();
    await ownCard.locator('input[name="id"]').evaluate((el, id) => {
      (el as HTMLInputElement).value = id;
    }, DEMO_LOCATION_ID);
    await ownCard.locator('input[name="name"]').fill("Piratage");
    await ownCard.getByRole("button", { name: "Enregistrer" }).click();
    await expect(page.locator(".alert-error")).toContainText("Ce point de vente n'existe pas.");

    // Creating a team member on a foreign location id is refused server-side.
    await page.goto("/team");
    await page.locator("#team-name").fill("Intrus Test");
    await page.locator("#team-email").fill(staffEmail);
    await page.locator("#team-password").fill("Staffpass123");
    await page.locator("#team-location").evaluate((el, id) => {
      const select = el as HTMLSelectElement;
      const option = document.createElement("option");
      option.value = id;
      option.textContent = "Anfa";
      select.appendChild(option);
    }, ANFA_LOCATION_ID);
    await page.locator("#team-location").selectOption(ANFA_LOCATION_ID);
    await page.getByRole("button", { name: "Ajouter le membre" }).click();
    await expect(page.locator(".alert-error")).toContainText(
      "Ce point de vente n'existe pas dans votre commerce.",
    );
    await expect(page.locator("li").filter({ hasText: staffEmail })).toHaveCount(0);

    // Client detail pages and the cashier API never cross the merchant boundary.
    const detail = await page.goto("/clients/C-7K2M9Q");
    expect(detail?.status()).toBe(404);
    const lookup = await page.request.post("/api/cashier/lookup", { data: { code: "C-7K2M9Q" } });
    expect(lookup.status()).toBe(404);
    expect((await lookup.json()).error).toBe("client_not_found");

    // The journal only shows this merchant's activity.
    await page.goto("/activity");
    await expect(page.getByText("Aucune activité pour l'instant")).toBeVisible();
    await expect(page.getByText("Yassine El Amrani")).toHaveCount(0);

    // The demo location was not modified by the tampered form.
    await page.goto("/locations");
    await expect(page.getByRole("heading", { name: "Comptoir principal" })).toBeVisible();
  });
});
