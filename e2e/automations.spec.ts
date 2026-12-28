import { expect, test, type Page } from "@playwright/test";
import { loginDemo, signupAndOnboard, uniqueSuffix } from "./helpers";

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

function casablancaNow(): { month: number; day: number; hour: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Casablanca",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const pick = (type: string, fallback: number) =>
    Number(parts.find((part) => part.type === type)?.value ?? fallback);
  return { month: pick("month", 1), day: pick("day", 1), hour: pick("hour", 0) % 24 };
}

async function signupPro(page: Page, label: string) {
  const owner = await signupAndOnboard(page, label);
  await page.goto("/subscription");
  await page.getByRole("button", { name: "Activer Pro mensuel" }).click();
  await expect(
    page.locator(".alert").filter({ hasText: "Bienvenue dans Jaiza Pro — formule mensuelle." }),
  ).toBeVisible();
  return { ...owner, slug: slugify(owner.businessName) };
}

async function joinOnProgram(
  page: Page,
  slug: string,
  options: { firstName: string; email?: string; birthdayToday?: boolean },
): Promise<{ cardPath: string; code: string }> {
  await page.goto(`/j/${slug}`);
  await page.locator("#join-first-name").fill(options.firstName);
  if (options.email) await page.locator("#join-email").fill(options.email);
  if (options.birthdayToday) {
    const today = casablancaNow();
    await page.locator("#join-birthday-month").selectOption(String(today.month));
    await page.locator("#join-birthday-day").selectOption(String(today.day));
  }
  await page.locator('input[name="termsAccepted"]').check();
  await page.locator('input[name="privacyAccepted"]').check();
  await page.getByRole("button", { name: "Obtenir ma carte" }).click();
  await page.waitForURL((url) => url.pathname.startsWith("/card/"), { timeout: 20_000 });
  const cardPath = new URL(page.url()).pathname;
  const code = (await page.locator("p.mono").filter({ hasText: /^C-[A-Z0-9]{6}$/ }).first().innerText()).trim();
  expect(code).toMatch(CLIENT_CODE_RE);
  return { cardPath, code };
}

function ruleCard(page: Page, name: string) {
  return page.getByTestId("automation-rule-card").filter({ hasText: name });
}

async function openNewRule(page: Page) {
  await page.getByTestId("automation-new-rule").click();
  await expect(page.getByTestId("automation-rule-form")).toBeVisible();
}

async function disableQuietHours(page: Page) {
  await page.locator("#automation-quiet-start").fill("00:00");
  await page.locator("#automation-quiet-end").fill("00:00");
}

test.describe("Automations & notifications (Pro)", () => {
  test("Free accounts see a locked preview with no rule builder or execution", async ({ page }) => {
    await loginDemo(page);
    await page.goto("/automations");

    await expect(page.getByRole("heading", { name: "Automatisations", level: 1, exact: true })).toBeVisible();
    const locked = page.getByTestId("automations-locked");
    await expect(locked).toBeVisible();
    await expect(locked.getByText("Offre Pro")).toBeVisible();
    await expect(
      locked.getByText("Les automatisations sont incluses dans Jaiza Pro."),
    ).toBeVisible();
    await expect(locked.getByRole("link", { name: /Découvrir Jaiza Pro/ })).toHaveAttribute(
      "href",
      "/subscription",
    );
    await expect(locked.getByText(/Aperçu — la création et l'envoi sont débloqués/)).toBeVisible();

    // No editable rules, no builder, no run button on the Free plan.
    await expect(page.getByTestId("automation-rule-form")).toHaveCount(0);
    await expect(page.getByTestId("automation-new-rule")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Exécuter" })).toHaveCount(0);
    await expect(page.getByLabel("Déclencheur")).toHaveCount(0);

    // Proximity / geofencing stays a "Bientôt" Pro preview.
    await expect(page.getByTestId("automations-soon")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Proximité et géorepérage", level: 2, exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Offre Pro · à venir")).toBeVisible();

    await locked.getByRole("link", { name: /Découvrir Jaiza Pro/ }).click();
    await expect(page).toHaveURL(/\/subscription$/);
    await expect(page.getByRole("heading", { name: "Abonnement", level: 1, exact: true })).toBeVisible();
  });

  test("a Pro owner builds, previews, runs, dedupes, edits, pauses and deletes a rule", async ({
    page,
  }) => {
    const owner = await signupPro(page, "Atelier Automatisation");
    const suffix = uniqueSuffix();
    const amina = await joinOnProgram(page, owner.slug, {
      firstName: "Amina",
      email: `amina.${suffix}@jaiza.test`,
      birthdayToday: true,
    });
    await joinOnProgram(page, owner.slug, { firstName: "Youssef" });

    await page.goto("/automations");
    await expect(page.getByRole("heading", { name: "Automatisations", level: 1, exact: true })).toBeVisible();
    await expect(page.getByTestId("automation-stat-sent")).toHaveText("0");
    await expect(page.getByText("Aucune règle pour le moment")).toBeVisible();
    await expect(page.getByText("Aucun envoi pour le moment")).toBeVisible();

    await openNewRule(page);
    const form = page.getByTestId("automation-rule-form");
    const audience = page.getByTestId("automation-audience-count");

    // Live audience counter reacts to trigger, delay and channel.
    await expect(audience).toHaveText(/0 client joignable/);
    await page.locator("#automation-trigger").selectOption("top_clients");
    await expect(audience).toHaveText("2 clients joignables");
    await page.locator("#automation-channel").selectOption("email");
    await expect(audience).toHaveText("1 client joignable");
    await page.locator("#automation-trigger").selectOption("birthday");
    await page.locator("#automation-channel").selectOption("web");
    await expect(audience).toHaveText("1 client joignable");

    await page.locator("#automation-name").fill("Anniversaire web");
    const message = "Bonjour {{prénom}}, joyeux anniversaire chez {{commerce}} !";
    const messageInput = page.locator("#automation-message");
    await messageInput.fill(message);
    // Clicking a variable chip inserts its token at the cursor.
    await form.getByRole("button", { name: /Tampons restants/ }).click();
    await expect(messageInput).toHaveValue(`${message}{{tampons_restants}}`);
    await messageInput.fill(message);

    // Live preview renders the sample client's variables (no raw {{...}} tokens).
    const preview = page.getByTestId("automation-message-preview");
    await expect(preview).not.toContainText("{{");
    await expect(preview).toContainText("joyeux anniversaire chez");
    await expect(preview).toContainText(owner.businessName);

    await disableQuietHours(page);
    await page.locator("#automation-cap").selectOption("1");
    await page.getByRole("button", { name: "Enregistrer la règle" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Règle enregistrée." })).toBeVisible();
    await expect(page.getByTestId("automation-rule-form")).toHaveCount(0);

    const card = ruleCard(page, "Anniversaire web");
    await expect(card).toBeVisible();
    await expect(card.getByText("Active", { exact: true })).toBeVisible();
    await expect(card.getByText("Plafond 1/mois")).toBeVisible();
    await expect(card.getByText("Heures calmes désactivées")).toBeVisible();
    await expect(card.getByText("Jamais exécutée")).toBeVisible();

    // Run: one birthday client, rendered with her first name.
    await card.getByRole("button", { name: "Exécuter" }).click();
    await expect(card.getByText(/Envoi simulé : 1 envoyé, 0 ignoré/)).toBeVisible();
    await expect(page.getByTestId("automation-stat-sent")).toHaveText("1");
    await expect(page.getByTestId("automation-stat-opened")).toHaveText("0");
    const rows = page.getByTestId("automation-journal-row");
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText(amina.code);
    await expect(rows.first()).toContainText("Anniversaire web");
    await expect(rows.first()).toContainText("Boîte de réception de la carte");
    await expect(rows.first()).toContainText("Non ouvert");
    await expect(rows.first()).toContainText("Bonjour Amina, joyeux anniversaire chez");
    await expect(rows.first()).not.toContainText("{{");

    // Running again in the same month is deduplicated.
    await card.getByRole("button", { name: "Exécuter" }).click();
    await expect(card.getByText(/Envoi simulé : 0 envoyé, 1 ignoré/)).toBeVisible();
    await expect(page.getByTestId("automation-journal-row")).toHaveCount(1);

    // Web card inbox: the client sees the message and marks it opened.
    await page.goto(amina.cardPath);
    const inboxItem = page.getByTestId("card-inbox-item").first();
    await expect(inboxItem).toContainText("Bonjour Amina, joyeux anniversaire chez");
    await inboxItem.getByRole("button", { name: "Marquer comme lu" }).click();
    await expect(inboxItem).toContainText("Lu le");
    await expect(inboxItem.getByRole("button", { name: "Marquer comme lu" })).toHaveCount(0);

    await page.goto("/automations");
    await expect(page.getByTestId("automation-stat-opened")).toHaveText("1");
    await expect(rows.first()).toContainText("Ouvert");
    await expect(rows.first()).toContainText("Ouvert le");

    // Reward redeemed toggle updates the stats.
    await rows.first().getByRole("button", { name: "Marquer remise" }).click();
    await expect(page.getByTestId("automation-stat-redeemed")).toHaveText("1");
    await expect(rows.first()).toContainText("Récompense remise");
    await rows.first().getByRole("button", { name: "Annuler la remise" }).click();
    await expect(page.getByTestId("automation-stat-redeemed")).toHaveText("0");
    await rows.first().getByRole("button", { name: "Marquer remise" }).click();
    await expect(page.getByTestId("automation-stat-redeemed")).toHaveText("1");

    // Edit the rule.
    await ruleCard(page, "Anniversaire web").getByRole("button", { name: "Modifier" }).click();
    await expect(page.getByRole("heading", { name: "Modifier la règle", level: 2 })).toBeVisible();
    await expect(page.locator("#automation-name")).toHaveValue("Anniversaire web");
    await page.locator("#automation-name").fill("Anniversaire web modifié");
    await page.getByRole("button", { name: "Mettre à jour la règle" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Règle mise à jour." })).toBeVisible();
    const editedCard = ruleCard(page, "Anniversaire web modifié");
    await expect(editedCard).toBeVisible();
    await expect(page.getByTestId("automation-journal-row").first()).toContainText(
      "Anniversaire web modifié",
    );

    // Pause hides the run action; resume brings it back.
    await editedCard.getByRole("button", { name: "Mettre en pause" }).click();
    const pausedCard = ruleCard(page, "Anniversaire web modifié");
    await expect(pausedCard.getByText("En pause", { exact: true })).toBeVisible();
    await expect(pausedCard.getByRole("button", { name: "Exécuter" })).toHaveCount(0);
    await pausedCard.getByRole("button", { name: "Reprendre" }).click();
    await expect(
      ruleCard(page, "Anniversaire web modifié").getByRole("button", { name: "Exécuter" }),
    ).toBeVisible();

    // Server-side validation is surfaced in the builder.
    await openNewRule(page);
    await page.getByRole("button", { name: "Enregistrer la règle" }).click();
    await expect(page.getByText("Le nom de la règle doit faire 2 à 60 caractères.")).toBeVisible();
    await expect(page.getByText("Le message doit faire 5 à 320 caractères.")).toBeVisible();
    await form.getByRole("button", { name: "Annuler", exact: true }).click();
    await expect(page.getByTestId("automation-rule-form")).toHaveCount(0);

    // Delete removes the rule and its send log.
    page.once("dialog", (dialog) => dialog.accept());
    await ruleCard(page, "Anniversaire web modifié").getByRole("button", { name: "Supprimer" }).click();
    await expect(page.getByTestId("automation-rule-card")).toHaveCount(0);
    await expect(page.getByText("Aucun envoi pour le moment")).toBeVisible();
    await expect(page.getByTestId("automation-stat-sent")).toHaveText("0");
  });

  test("channels, client preferences, unsubscribe, quiet hours and monthly cap work end to end", async ({
    page,
  }) => {
    const owner = await signupPro(page, "Salon Automatisation");
    const suffix = uniqueSuffix();
    const salma = await joinOnProgram(page, owner.slug, {
      firstName: "Salma",
      email: `salma.${suffix}@jaiza.test`,
    });
    const omar = await joinOnProgram(page, owner.slug, { firstName: "Omar" });

    // Client preferences on the web card: unsubscribe, reactivate, then decline WhatsApp only.
    await page.goto(omar.cardPath);
    const prefs = page.getByTestId("card-notifications");
    await expect(prefs.getByRole("heading", { name: "Comment vous joindre", level: 2 })).toBeVisible();
    await prefs.getByRole("button", { name: "Se désinscrire de toutes les notifications" }).click();
    await expect(prefs.getByText("Vous êtes désinscrit·e des notifications.")).toBeVisible();
    await prefs.getByRole("button", { name: "Réactiver les notifications" }).click();
    await expect(prefs.getByLabel("WhatsApp")).toBeChecked();
    await prefs.getByLabel("WhatsApp").uncheck();
    await prefs.getByRole("button", { name: "Enregistrer mes préférences" }).click();
    await expect(prefs.getByText("Préférences enregistrées.").first()).toBeVisible();

    await page.goto("/automations");
    await openNewRule(page);
    await page.locator("#automation-trigger").selectOption("top_clients");
    await page.locator("#automation-channel").selectOption("whatsapp");
    // Omar declined WhatsApp; Salma is still reachable.
    await expect(page.getByTestId("automation-audience-count")).toHaveText("1 client joignable");

    await page.locator("#automation-name").fill("Offre WhatsApp");
    await page
      .locator("#automation-message")
      .fill("Offre spéciale pour {{prénom}} chez {{commerce}}");
    await disableQuietHours(page);
    await page.locator("#automation-cap").selectOption("1");
    await page.getByRole("button", { name: "Enregistrer la règle" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Règle enregistrée." })).toBeVisible();

    const waCard = ruleCard(page, "Offre WhatsApp");
    await waCard.getByRole("button", { name: "Exécuter" }).click();
    await expect(waCard.getByText(/Envoi simulé : 1 envoyé, 0 ignoré/)).toBeVisible();

    const waRow = page.getByTestId("automation-journal-row").filter({ hasText: "Offre WhatsApp" });
    await expect(waRow).toHaveCount(1);
    await expect(waRow).toContainText(salma.code);
    await expect(waRow).toContainText("WhatsApp (lien wa.me)");
    await expect(waRow).not.toContainText(omar.code);
    const waLink = waRow.getByRole("link", { name: "Ouvrir WhatsApp" });
    const href = await waLink.getAttribute("href");
    expect(href).toMatch(/^https:\/\/wa\.me\/\?text=/);
    expect(decodeURIComponent(href!.replace("https://wa.me/?text=", ""))).toContain(
      "Offre spéciale pour Salma chez",
    );

    // Quiet hours: a rule whose window covers the current shop time sends nothing.
    const now = casablancaNow();
    const start = `${String(now.hour).padStart(2, "0")}:00`;
    const end = `${String((now.hour + 2) % 24).padStart(2, "0")}:00`;
    await openNewRule(page);
    await page.locator("#automation-name").fill("Relance silencieuse");
    await page.locator("#automation-message").fill("Message envoyé pendant les heures calmes");
    await page.locator("#automation-quiet-start").fill(start);
    await page.locator("#automation-quiet-end").fill(end);
    await page.getByRole("button", { name: "Enregistrer la règle" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Règle enregistrée." })).toBeVisible();
    const quietCard = ruleCard(page, "Relance silencieuse");
    await quietCard.getByRole("button", { name: "Exécuter" }).click();
    await expect(quietCard.getByText("Envoi ignoré : heures calmes en cours.")).toBeVisible();
    await expect(page.getByTestId("automation-journal-row")).toHaveCount(1);

    // Monthly cap of 1 across rules: Salma already received a message this month, so the
    // web follow-up only reaches Omar.
    await openNewRule(page);
    await page.locator("#automation-name").fill("Deuxième message");
    await page.locator("#automation-trigger").selectOption("top_clients");
    await page.locator("#automation-channel").selectOption("web");
    await page.locator("#automation-message").fill("Deuxième message pour {{prénom}}");
    await disableQuietHours(page);
    await page.locator("#automation-cap").selectOption("1");
    await page.getByRole("button", { name: "Enregistrer la règle" }).click();
    await expect(page.locator(".alert").filter({ hasText: "Règle enregistrée." })).toBeVisible();
    const secondCard = ruleCard(page, "Deuxième message");
    await secondCard.getByRole("button", { name: "Exécuter" }).click();
    await expect(secondCard.getByText(/Envoi simulé : 1 envoyé, 1 ignoré/)).toBeVisible();
    const secondRows = page
      .getByTestId("automation-journal-row")
      .filter({ hasText: "Deuxième message" });
    await expect(secondRows).toHaveCount(1);
    await expect(secondRows).toContainText(omar.code);
    await expect(secondRows).not.toContainText(salma.code);
    await expect(page.getByTestId("automation-stat-sent")).toHaveText("2");

    // Global opt-out wins over channel preferences: Salma unsubscribes, audience drops to 0.
    await page.goto(salma.cardPath);
    await page
      .getByTestId("card-notifications")
      .getByRole("button", { name: "Se désinscrire de toutes les notifications" })
      .click();
    await expect(page.getByText("Vous êtes désinscrit·e des notifications.")).toBeVisible();
    await page.goto("/automations");
    await openNewRule(page);
    await page.locator("#automation-trigger").selectOption("top_clients");
    await page.locator("#automation-channel").selectOption("whatsapp");
    await expect(page.getByTestId("automation-audience-count")).toHaveText(
      "0 client joignable",
    );
  });
});
