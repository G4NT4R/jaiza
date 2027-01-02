# Feuille de route — Jaiza

Cette feuille de route liste les évolutions prévues après la démo portfolio. Elle est pensée pour
avancer **une tâche par jour** : chaque entrée est assez petite pour tenir dans un commit (ou une
petite PR) avec ses tests, ses captures et sa mise à jour de documentation.

> La démo actuelle reste volontairement gratuite : paiements et e-mails sont simulés. Les
> intégrations réelles sont regroupées en fin de document.

## Principes

- **Un thème par jour.** Une branche ou un commit direct sur `main`, un seul sujet à la fois.
- **Definition of Done** pour chaque tâche :
  - `npx tsc --noEmit`, `npm run lint`, `npm run build` verts ;
  - tests Playwright ajoutés ou mis à jour, suite complète verte ;
  - captures `docs/screenshots/` régénérées si l'interface change ;
  - `README.md` / cette feuille de route mis à jour ;
  - aucun nom, logo, texte ou asset d'un autre produit (balayage de marque) ;
  - push sur `main` → déploiement Vercel automatique, `/api/health` vérifié.
- **Contributions réelles uniquement.** Pas de commits vides : chaque point coché correspond à du
  code, des tests ou de la documentation livrés.

## Design & expérience

### 1. Mode sombre

- [x] Extraire les couleurs en jetons CSS (`--surface`, `--ink`, `--accent`…) pour light et dark.
- [x] Ajouter un sélecteur clair / sombre / système (en-tête + réglages), sans flash au chargement.
- [x] Auditer chaque écran : accueil, tableau de bord, clients, carte web, terminal caissier,
      pages légales. Le QR et l'affiche imprimée restent sur fond clair.
- [x] Vérifier les contrastes WCAG AA dans les deux thèmes.
- [x] Test Playwright de persistance + captures sombres.

### 2. En-tête « verre » arrondi

- [x] Définir le style : barre flottante collante, surface translucide, `backdrop-blur`, coins
      `rounded-full`, bordure fine et ombre douce, dans la palette Jaiza.
- [x] Appliquer à l'accueil et aux pages publiques (carte, inscription).
- [x] Appliquer à l'espace commerçant (barre supérieure) + menu mobile en panneau.
- [x] Variante sombre, repli `prefers-reduced-transparency`, contraste vérifié.
- [x] Captures + test de navigation mobile.

### 3. Micro-interactions et finitions

- [ ] Squelettes de chargement, états vides soignés, pages 404 et 500 personnalisées.
- [ ] Système de toasts, états pressés/survol, transitions douces.
- [ ] Confettis à la remise d'une récompense (désactivés avec `prefers-reduced-motion`).

### 4. Studio d'affiches QR

- [ ] Gabarits A4 / A5 avec motifs Jaiza et préréglages de couleurs.
- [ ] Export PNG et PDF, feuille de style d'impression.
- [ ] Aperçu mobile du QR avant impression.

## Langues et accessibilité

### 5. Français, arabe et anglais (RTL)

- [x] Structure de dictionnaires par domaine, sélecteur de langue (en-tête + réglages), français
      par défaut, préférence conservée en cookie, URLs stables.
- [x] Traduire l'espace commerçant (tableau de bord, clients, récompenses, programme, caissiers,
      identité de la carte, QR, abonnement, réglages, scan) en anglais et en arabe.
- [x] Traduire les pages publiques (accueil, inscription, carte, mentions légales, connexion /
      inscription, onboarding) et le terminal caissier.
- [x] Passage au RTL de l'espace commerçant : propriétés logiques (`ms-*`, `me-*`, `ps-*`, `pe-*`),
      `dir="rtl"`, police arabe (Cairo) sans interlettrage, icônes miroir.
- [x] Passage au RTL des pages publiques, de la carte et du terminal caissier.
- [x] Tests de bascule de langue + captures arabes des pages publiques (accueil, carte, terminal).

### 6. Passe d'accessibilité

- [ ] Vérifications axe dans Playwright, navigation clavier complète, focus visible.
- [ ] Piège de focus dans les modales, libellés `aria` sur les boutons icônes.
- [ ] Audit de contraste light/dark et ordre de lecture cohérent.

## Produit

### 7. PWA et carte installable

- [x] Manifeste web, icônes, invite d'installation.
- [x] Coque hors ligne, carte client mise en cache, toast « mise à jour disponible ».
- [x] Test d'installation et de rechargement hors ligne.

### 8. Récompenses 2.0 et paliers

- [x] Bonus de bienvenue, tampon d'anniversaire, heure heureuse ×2.
- [x] Paliers Bronze / Argent / Or avec seuils et avantages.
- [x] Règles affichées dans la page Programme + tests.

### 9. Notifications et automatisations (offre Pro)

Fonctionnalité **réservée à l'offre Pro** (activation simulée comme le reste de l'abonnement) :
les comptes Gratuit en voient un aperçu verrouillé, les règles ne sont éditables qu'avec un
abonnement Pro actif.

- [x] Verrouillage Pro : écran « Automatisations » en aperçu pour les comptes Gratuit, règles
      éditables et exécutées uniquement avec un abonnement Pro actif.
- [x] Segments : inactifs depuis 21 / 30 / 45 jours, proches d'une récompense (un tampon restant),
      récompense prête ou expirant bientôt, anniversaire, meilleurs clients.
- [x] Constructeur de règles : déclencheur → délai → audience (compteur en direct) → canal →
      message avec variables (`{{prénom}}`, `{{tampons_restants}}`) → aperçu, avec pause / reprise.
- [x] Canaux simulés en démo : boîte de réception de la carte web, e-mail et WhatsApp (lien
      `wa.me` prérempli) ; statistiques d'aperçu (envoyés, ouverts, récompenses remises).
- [x] Préférences client par canal sur la carte web, lien de désinscription, plafond de fréquence
      (1 à 2 messages par mois) et heures calmes.
- [x] Journal des envois et anti-doublon : tables `automation_rules`, `automation_runs`,
      `client_notification_prefs` ; aucune donnée de localisation stockée.
- [ ] Phase ultérieure : envoi réel par e-mail (Resend/Brevo) et Web Push pour la PWA installée.
- [ ] Proximité / géorepérage : aperçu « Bientôt » (offre Pro). Nécessite une application mobile
      native ou une passe Wallet avec localisation (comptes développeurs payants) — hors périmètre
      web actuel.

### 10. Analytique

- [x] Graphiques visites par jour et par heure, rétention, taux de remise des récompenses.
- [x] Meilleurs clients, export CSV et rapport mensuel PDF.
- [x] Graphiques SVG légers, sans bibliothèque de charting.

### 11. Multi-points de vente et rôles

- [x] Activer la table `locations` dans l'interface et le sélecteur de point de vente.
- [x] Rôles propriétaire / gérant / caissier, statistiques par point de vente.
- [x] Journal d'activité et tests de cloisonnement.

### 12. Terminal caissier

- [x] Mode douchette USB (saisie clavier rapide), annulation du dernier tampon sous 30 s.
- [x] Compteur du jour, retour sonore/haptique réglable.
- [ ] Recherche rapide par code court.

### 13. Accueil et argumentaire

- [x] Calculateur interactif (« 200 clients × 4 visites = … »).
- [x] Chiffres animés, visite guidée en GIF, image Open Graph dynamique.
- [x] `sitemap.xml` et `robots.txt`.

## Ingénierie

### 14. Intégration continue

- [x] Workflow GitHub Actions sur push/PR : `tsc`, `lint`, `build`, Playwright.
- [x] Badge CI dans le README, Dependabot.

### 15. Sécurité et exploitation

- [ ] Limitation de débit sur connexion, inscription et routes caissier.
- [ ] En-têtes de sécurité (CSP, `Referrer-Policy`, etc.).
- [ ] Liste des sessions et révocation d'appareils, journal d'audit.
- [ ] Réinitialisation de mot de passe via boîte simulée (déjà en place) puis e-mail réel.

### 16. Intégrations réelles (optionnel, comptes requis)

- [ ] E-mails transactionnels (Resend ou Brevo).
- [ ] Paiement Stripe en mode test, puis webhook signé.
- [ ] Passes Apple Wallet / Google Wallet.

### 17. Avis Google et parrainage (options commerçant)

Chaque option est **activée ou désactivée indépendamment par le commerce** (désactivée par défaut,
réglage dans l'espace commerçant, état conservé en base par commerce). Désactivée, elle est masquée
côté client et aucune récompense n'est déclenchée.

> **Périmètre livré** : les avis Google et le parrainage sont en place, chacun activable
> indépendamment par commerce et désactivé par défaut.

- [x] **Avis Google** : le commerce renseigne l'URL de sa fiche Google dans Réglages ; une fois
      activée, la carte du client propose « Laisser un avis sur Google » (ouverture de la fiche dans
      un nouvel onglet, sans API ni clé Google). Anti-abus simple : une invitation par client et par
      mois calendaire (index unique en base), et aucun avantage conditionné à la note laissée.
- [x] **Parrainage** : chaque client dispose d'un code / lien de parrainage (`/j/<slug>?ref=…`) ;
      quand un filleul s'inscrit avec ce code, un parrainage **en attente** est créé. Les bonus du
      parrain et du filleul (tampons ou points, selon une règle configurable par le commerce dans
      les règles du programme : bonus parrain / filleul, plafond éventuel, option activée /
      désactivée indépendamment) sont crédités à la **première visite du filleul validée au
      comptoir**, en plus de la visite normale.
- [x] **Suivi V1** : filleuls inscrits (en attente / validés), filleuls venus et taux de conversion,
      visites générées par les filleuls et bonus distribués dans le tableau de bord ; nombre de
      filleuls venus / en attente et bonus dans la fiche client ; journal des crédits de parrainage
      (`referrals`, statut `pending` / `validated`).
- [x] **Garde-fous** : bonus crédités une seule fois par filleul (index unique en base, crédit
      idempotent à la première visite), pas d'auto-parrainage (restauration par e-mail sans bonus),
      code de parrainage valable tant que l'option est active, plafond calculé sur les filleuls
      venus uniquement, aucun bonus si l'option est désactivée avant la première visite.
- [x] **Tests avis Google** : activer / désactiver l'option, validation de l'URL, ouverture de la
      fiche Google dans un nouvel onglet, invitation unique par client et par période, absence de
      bonus, traductions FR / EN / AR + RTL, capture.
- [x] **Tests parrainage** : parcours parrainage de bout en bout (inscription en attente, bonus à la
      première visite, visites générées, conversion, plafond sur validés, désactivation avant
      première visite) et garde-fous, traductions FR / EN / AR + RTL, capture.

## Cadence proposée (deux semaines)

| Jour | Tâche | Portée de commit | Statut |
| --- | --- | --- | --- |
| 1 | Ajouter cette feuille de route + issues GitHub | `docs:` | ✅ |
| 2 | Jetons de thème et base du mode sombre | `feat(theme):` | ✅ |
| 3 | Audit sombre de tous les écrans + tests (livré avec le jour 2) | `feat(theme):` | ✅ |
| 4 | En-tête verre arrondi (accueil + public) | `feat(ui):` | ✅ |
| 5 | En-tête espace commerçant + menu mobile + a11y | `feat(ui):` | ✅ |
| 6 | Base i18n + sélecteur de langue | `feat(i18n):` | ✅ |
| 7 | Traductions arabes + RTL de l'espace commerçant | `feat(i18n):` | ✅ |
| 8 | Pages publiques + pages légales + tests RTL | `feat(i18n):` | ✅ |
| 9 | Manifeste PWA + coque hors ligne | `feat(pwa):` | ✅ |
| 10 | Workflow CI + badges README | `ci:` | ✅ |
| 11 | Récompenses 2.0 : bonus, heure heureuse ×2, paliers et règles affichées | `feat(rewards):` | ✅ |
| 12 | Analytique : graphiques SVG jour / heure, rétention, remises, top clients, export CSV et rapport mensuel PDF | `feat(analytics):` | ✅ |
| 13 | Notifications et automatisations (Pro) : segments, constructeur de règles, canaux simulés, préférences client, journal et anti-doublon | `feat(automations):` | ✅ |
| 14 | Avis Google (option commerçant) : activation / désactivation, URL de la fiche, invitation unique par client et par période, aucun avantage lié à la note | `feat(reviews):` | ✅ |
| 15 | Parrainage (option commerçant) : lien par client, bonus parrain / filleul, plafond, journal, suivi et garde-fous | `feat(referral):` | ✅ |
| 16 | Accueil & acquisition : calculateur interactif, chiffres animés, visite guidée en GIF, image Open Graph dynamique, `sitemap.xml` et `robots.txt` | `feat(landing):` | ✅ |
| 17 | Terminal caissier : mode douchette USB, annulation du dernier tampon sous 30 s, compteur du jour | `feat(cashier):` | ✅ |
| 18 | Terminal caissier (suite) : retour sonore/haptique réglable | `feat(cashier):` | ✅ |
| 19 | Multi-points de vente et rôles : points de vente, sélecteur, propriétaire / gérant / caissier, statistiques par point de vente, journal d'activité et cloisonnement | `feat(team):` | ✅ |
| Ensuite | Sécurité et exploitation → recherche rapide par code court (plus tard) → studio QR | `feat:` | — |

## Idées en réserve

- Cartes cadeaux.
- Séries de visites (streaks) et thèmes saisonniers.
- Partage de la carte par WhatsApp / lien court.
- Domaine personnalisé par commerce (si un jour hébergement multi-tenant).
- API publique versionnée et webhooks sortants pour les caisses.
- Mode « kiosque » tablette pour l'inscription autonome au comptoir.

## Hors périmètre de la démo

- Paiements et e-mails réels : simulés par choix, aucune clé ni carte bancaire requise.
- Un seul point de vente actif par commerce (le schéma gère déjà plusieurs emplacements).
- Apple Wallet / Google Wallet : comptes développeurs payants et certificats nécessaires.
