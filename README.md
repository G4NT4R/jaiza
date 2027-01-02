# Jaiza — la carte de fidélité qui tient dans le téléphone

> **Chaque visite a sa récompense.**

**Jaiza** (de l'arabe جائزة, « récompense ») est une application web de fidélité pensée pour les
commerces de proximité marocains : cafés, restaurants, boulangeries, salons, boutiques. Le client
obtient sa carte en scannant un QR code au comptoir. Le personnel ajoute une visite, remet la
récompense en quelques secondes — sans application à installer, sans carte en plastique.

Ce dépôt est un **projet portfolio** : démo gratuite, code et identité visuelle originaux.
Les paiements et les e-mails sont **simulés** (aucune carte bancaire demandée, aucun e-mail envoyé).

**Démo en ligne : [jaiza-six.vercel.app](https://jaiza-six.vercel.app)** — compte de démonstration
`demo@jaiza.app` / `demo1234` (ou le bouton **Essayer la démo** sur l'accueil).

[![CI](https://github.com/G4NT4R/jaiza/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/G4NT4R/jaiza/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Drizzle + libSQL](https://img.shields.io/badge/Drizzle-libSQL%20%2F%20SQLite-0D5C4B)](https://orm.drizzle.team)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev)
[![Démo en ligne](https://img.shields.io/badge/Démo%20en%20ligne-jaiza--six.vercel.app-0D5C4B?logo=vercel&logoColor=white)](https://jaiza-six.vercel.app)

> **EN — Summary.** Jaiza is an original, French-first loyalty-card SaaS demo for Moroccan counter
> businesses: public join page, client web card, cashier terminal with camera scan, USB scanner
> mode, 30-second undo, daily counter, adjustable sound/haptic feedback and offline queue,
> multi-location with owner / manager / cashier roles, team management and an activity journal,
> rewards, client book, dashboard KPIs,
> analytics with hand-built SVG charts, CSV export and a
> monthly PDF report, Pro notifications and automations (rule builder, segments, simulated web /
> email / WhatsApp channels, client preferences and send log), opt-in Google review invitations
> (per-merchant toggle, one invitation per client per month, no reward tied to the rating), referral
> links, an interactive savings calculator, animated key figures, a guided-tour GIF, a localized
> dynamic Open Graph image, `sitemap.xml` / `robots.txt`, and a 30-client free gate lifted by a
> simulated Pro subscription (249 MAD/month or 2 490 MAD/year).
> Built with Next.js 16 App Router, TypeScript, Tailwind CSS v4, Drizzle ORM and SQLite/libSQL on
> Turso. Payments and emails are simulated.
> **Live demo:** https://jaiza-six.vercel.app (`demo@jaiza.app` / `demo1234`).

---

## Aperçu

![Page d'accueil de Jaiza](docs/screenshots/01-landing.png)

| Tableau de bord commerçant | Fichier clients |
| --- | --- |
| ![Tableau de bord](docs/screenshots/02-dashboard.png) | ![Clients](docs/screenshots/03-clients.png) |
| **Fiche client et historique** | **Récompenses** |
| ![Fiche client](docs/screenshots/04-client-detail.png) | ![Récompenses](docs/screenshots/05-rewards.png) |
| **Règles du programme** | **Identité de la carte** |
| ![Règles du programme](docs/screenshots/06-program.png) | ![Identité de la carte](docs/screenshots/07-branding.png) |
| **QR code et affiche à imprimer** | **Caissiers et lien d'activation** |
| ![QR et affiche](docs/screenshots/08-qr.png) | ![Caissiers](docs/screenshots/09-cashiers.png) |
| **Abonnement (paiement simulé)** | **Activation d'un appareil caissier** |
| ![Abonnement](docs/screenshots/10-subscription.png) | ![Activation caissier](docs/screenshots/11-cashier-claim.png) |
| **Terminal caissier** | **Page d'inscription client** |
| ![Terminal caissier](docs/screenshots/12-cashier-terminal.png) | ![Inscription client](docs/screenshots/13-join.png) |
| **Carte web du client** | **Accueil mobile** |
| ![Carte web](docs/screenshots/14-card.png) | ![Accueil mobile](docs/screenshots/15-mobile-landing.png) |

<p align="center">
  <img src="docs/screenshots/16-mobile-card.png" alt="Carte de fidélité sur mobile" width="300" />
</p>

### Récompenses 2.0 : bonus, heure heureuse et paliers

Le programme se règle en un seul endroit : **bonus de bienvenue**, **tampon d'anniversaire**,
**heure heureuse ×2** (jours + plage horaire) et **paliers Bronze / Argent / Or** avec seuils et
bonus par visite. Le récapitulatif des règles s'affiche aux clients sur la page d'inscription et
sur leur carte web ; le terminal caissier montre le palier du client, signale l'heure heureuse et
prévisualise le montant de la visite.

![Règles du programme affichées aux clients](docs/screenshots/36-program-rules.png)

### Terminal caissier : douchette USB, annulation sous 30 s, compteur et retours réglables

Le terminal caissier (`/cashier` pour un appareil activé, `/scan` pour le responsable) s'adapte aux
gestes du comptoir :

- **Mode douchette USB** : un interrupteur persistant par appareil (`localStorage`) transforme les
  douchettes USB en clavier rapide. Le code tapé hors du champ est capturé automatiquement et
  `Entrée` lance la recherche sans clic, en complément de la caméra et de la saisie manuelle.
- **Annulation du dernier tampon sous 30 s** : après une visite créditée en ligne, une barre
  proposant « Annuler le dernier tampon (X s) » reste visible pendant 30 secondes. Le serveur est
  seul juge : il n'accepte l'annulation que depuis l'appareil qui a crédité la visite, si elle est
  toujours la dernière opération de la carte, si aucune première visite n'a validé un parrainage et
  si le délai n'est pas dépassé. L'opération est idempotente (`undo:<transaction>`) et journalisée
  comme un ajustement négatif « Annulation du dernier tampon » dans l'historique, avec restauration
  du solde, des visites, de la dernière visite et du bonus d'anniversaire éventuel.
- **Compteur du jour** : deux compteurs (visites créditées hors annulations et récompenses remises)
  sont calculés dans le fuseau du point de vente, affichés dès le rendu serveur puis rafraîchis après
  chaque visite, remise, annulation ou synchronisation hors ligne.
- **Retour sonore et haptique réglable** : deux interrupteurs persistants par appareil
  (`jaiza.sound.<id>` et `jaiza.haptic.<id>` dans `localStorage`) activent ou coupent les repères du
  comptoir. Les sons courts sont synthétisés avec Web Audio (aucun fichier audio) et la vibration
  utilise `navigator.vibrate` quand le matériel le permet ; les visites, remises, annulations,
  synchronisations et erreurs ont chacun leur motif. Tout échoue en silence si l'audio ou la
  vibration ne sont pas disponibles.

![Annulation du dernier tampon](docs/screenshots/43-cashier-undo.png)

### Multi-points de vente, rôles et journal d'activité

La table `locations` est activée dans toute l'interface : chaque commerce peut gérer plusieurs points
de vente depuis **Points de vente** (`/locations`). Chaque point de vente possède sa propre page
publique (`/j/<slug>` — le point de vente principal conserve le slug du commerce, les suivants
reçoivent un slug suffixé), son programme et ses récompenses (copiés du point de vente actif à la
création), ses clients, son QR / affiche et ses statistiques (clients, visites récentes, membres
assignés). Le **sélecteur de point de vente** de la barre latérale change le point de vente actif
(cookie `jaiza_location` validé à chaque requête contre les points de vente accessibles) ; toutes les
pages commerçant et le terminal caissier suivent ce point de vente actif.

Trois rôles cohabitent dans **Équipe** (`/team`, réservé au propriétaire) :

- **Propriétaire** : accès complet, seul à créer / modifier les points de vente, gérer l'équipe et
  l'abonnement.
- **Gérant** : pilote le programme, les récompenses, les clients, les automatisations, l'identité de
  la carte et les caissiers sur les points de vente qui lui sont assignés (ou tous) ; les points de
  vente sont en lecture seule et l'équipe / l'abonnement sont masqués.
- **Caissier** : compte nominatif assigné à un point de vente ; à la connexion, il arrive
  directement sur le terminal `/scan` et ne peut ouvrir aucune page du back-office (redirection
  systématique vers `/scan`), ni les exports ou rapports (403). Ses requêtes `/api/cashier/*` sont
  limitées aux clients de son point de vente.

Chaque membre est créé avec son mot de passe (haché `scrypt`), son rôle et, pour un caissier, son
point de vente. Le **journal d'activité** (`/activity`, visible par le propriétaire et les gérants)
trace les actions sensibles — création / modification de point de vente, équipe, caissiers,
récompenses, programme, identité, réglages, ajustements de solde, automatisations — avec leur
auteur, leur rôle, leur point de vente et un résumé en français, filtrable par point de vente.

La démo seedée inclut deux points de vente (Café Zellige - Gauthier et Café Zellige - Anfa) et deux
comptes d'équipe supplémentaires : `manager@jaiza.app` / `demo1234` (gérant, tous les points de
vente) et `cashier@jaiza.app` / `demo1234` (caissier, Café Zellige - Gauthier).

| Points de vente | Équipe |
| --- | --- |
| ![Points de vente](docs/screenshots/44-locations.png) | ![Équipe](docs/screenshots/45-team.png) |

![Journal d'activité](docs/screenshots/46-activity.png)

### Analytique : visites, rétention et rapports

L'écran **Analytique** (`/analytics`) résume l'activité du point de vente sur 30, 90 ou 365 jours :
visites par jour et par heure, rétention par cohorte d'inscription, taux de remise des récompenses
et meilleurs clients de la période. Les graphiques sont des **SVG construits à la main** (aucune
bibliothèque de charting). Deux exports sont générés côté serveur : un **CSV** (indicateurs, séries
par jour et par heure, meilleurs clients — sans e-mail) et un **rapport mensuel PDF** mis en page
sans dépendance externe, prêt à imprimer.

Définitions : les visites sont les crédits (`credit`) regroupés dans le fuseau du point de vente ;
la rétention est la part des clients inscrits revenus au moins deux fois (cohortes par mois
d'inscription) ; le taux de remise est la part des clients actifs de la période ayant remis au moins
une récompense. Le rapport PDF est disponible en français ou en anglais (police PDF standard).

![Écran Analytique](docs/screenshots/37-analytics.png)

### Automatisations et notifications (Pro)

L'écran **Automatisations** (`/automations`) permet de relancer les clients au bon moment :
**segments prêts à l'emploi** (inactifs depuis 21 / 30 / 45 jours, proches d'une récompense,
récompense prête ou en attente, anniversaire, meilleurs clients), **constructeur de règles**
(déclencheur → délai → audience → canal → message), **compteur d'audience en direct**, variables
(`{{prénom}}`, `{{tampons_restants}}`, `{{récompense}}`, `{{solde}}`, `{{commerce}}`) et aperçu du
message. Les canaux sont **simulés** : boîte de réception de la carte web, e-mail et WhatsApp
(lien `wa.me` prérempli). Le journal des envois garde la trace des messages, des ouvertures et des
récompenses remises ; un index unique et un plafond mensuel (1 ou 2 messages par client) évitent
les doublons, et les **heures calmes** (fuseau du commerce) bloquent les envois. Les clients
choisissent leurs canaux ou se désinscrivent depuis leur carte web.

La fonctionnalité est **réservée à Jaiza Pro** : les comptes Gratuit voient un aperçu verrouillé
(sans constructeur ni exécution), et la proximité / géorepérage reste un aperçu « Bientôt » qui ne
stocke aucune donnée de localisation.

![Écran Automatisations](docs/screenshots/38-automations.png)

### Avis Google (option commerçant)

Dans **Réglages → Avis Google**, chaque commerce active ou désactive indépendamment l'invitation à
laisser un avis (désactivée par défaut, état et URL conservés en base par commerce). Le commerce
colle l'URL publique de sa fiche Google (lien `https://www.google.com/maps/…`, `https://g.page/…`
ou équivalent, validé côté serveur) : aucune API ni clé Google n'est utilisée. Une fois l'option
activée, la carte du client affiche « Laisser un avis sur Google » et ouvre la fiche dans un
nouvel onglet. Une seule invitation est enregistrée par client et par mois calendaire (index unique
en base) ; aucun avantage n'est conditionné à la note laissée. Désactivée, l'option est masquée sur
la carte et aucune invitation n'est enregistrée.

![Avis Google : invitation affichée sur la carte client](docs/screenshots/39-google-reviews.png)

### Parrainage (option commerçant)

Dans **Règles du programme → Parrainage**, chaque commerce active ou désactive indépendamment le
parrainage (désactivé par défaut, réglage et montants conservés en base par commerce). Le commerce
configure le bonus du **parrain**, le bonus du **filleul** (tampons ou points, au moins un des deux
supérieur à 0) et un **plafond** optionnel de filleuls récompensés par parrain (0 = illimité).

Chaque carte client expose un lien de parrainage (`/j/<slug>?ref=C-XXXXXX`), copiable ou partageable
sur WhatsApp, ainsi que le nombre de filleuls venus, ceux en attente et les bonus déjà gagnés. Quand
un nouveau client crée sa carte avec ce lien, seul un **parrainage en attente** est enregistré :
aucun bonus n'est crédité à l'inscription. Les bonus du **parrain** et du **filleul** sont versés à la
**première visite du filleul validée au comptoir** (scan caissier), en plus de la visite normale, et
l'opération est inscrite au **journal des crédits de parrainage** (visible dans le tableau de bord et
dans la fiche client). Le tableau de bord affiche le suivi V1 : filleuls inscrits, filleuls venus et
taux de conversion, visites générées par les filleuls, bonus distribués. Garde-fous : un seul bonus
par filleul (index unique en base), crédit idempotent même en cas de reprise de synchronisation hors
ligne, aucun auto-parrainage (le retour via un e-mail existant restaure la carte sans bonus), plafond
calculé uniquement sur les filleuls venus, et aucun bonus si l'option est désactivée avant la
première visite (section masquée sur la carte, code ignoré).

![Parrainage : lien de partage affiché sur la carte client](docs/screenshots/40-referral.png)

### Accueil & acquisition

La page d'accueil complète l'argumentaire avec quatre éléments pensés pour convertir :

- **Visite guidée en GIF** (`#visite`) : quatre étapes numérotées (QR scanné → carte ouverte →
  tampon caissier → récompense débloquée) accompagnées d'une démo animée construite à partir de
  vraies captures mobiles (`scripts/capture-tour.ts` puis `scripts/compose-tour.py`) et d'un
  poster fixe pour `prefers-reduced-motion`.
- **Chiffres animés** (`#chiffres`) : 30 clients inclus, 5 minutes, 1 QR, 0 application. Les
  compteurs `CountUp` partent à l'entrée dans le viewport, rendent la valeur finale côté serveur
  et respectent `prefers-reduced-motion`.
- **Calculateur interactif** (`#calculateur`) : « 200 clients × 4 visites = 800 visites / mois ».
  Deux curseurs (10 à 500 clients par pas de 10, 1 à 12 visites par mois) recalculent les visites
  mensuelles / annuelles, les récompenses débloquées (1 pour 8 visites) et l'offre conseillée
  (Gratuit jusqu'à 30 clients, sinon Jaiza Pro à 249 MAD / mois).
- **SEO et partage** : image Open Graph / Twitter dynamique 1200×630 (`src/app/opengraph-image.tsx`,
  recalculée selon la langue active et l'hôte de la requête, polices Inter, Fraunces et Cairo
  embarquées dans `assets/fonts/og/`), `sitemap.xml` (accueil, page d'inscription de démo et pages
  légales) et `robots.txt` (zones privées, caissier, cartes et API exclus).

| Visite guidée en GIF | Calculateur interactif |
| --- | --- |
| ![Visite guidée](docs/screenshots/41-landing-tour.png) | ![Calculateur](docs/screenshots/42-landing-calculator.png) |

### Mode sombre

Le thème **clair / sombre / système** se choisit depuis l'en-tête ou **Réglages → Apparence**. La
préférence est enregistrée sur l'appareil et appliquée avant le premier rendu, sans flash. L'affiche
QR et les zones imprimables restent toujours claires.

| Accueil en mode sombre | Tableau de bord en mode sombre |
| --- | --- |
| ![Accueil sombre](docs/screenshots/17-dark-landing.png) | ![Tableau de bord sombre](docs/screenshots/18-dark-dashboard.png) |
| **QR & affiche : l'affiche reste claire** | **Carte web en mode sombre** |
| ![QR en mode sombre](docs/screenshots/19-dark-qr.png) | ![Carte web sombre](docs/screenshots/21-dark-card.png) |

### En-tête « verre » arrondi

Les en-têtes publics (accueil, carte web, inscription, pages légales, connexion, caissier) sont
une **barre flottante collante** : surface translucide avec flou d'arrière-plan, coins
`rounded-full`, bordure fine et ombre douce, aux couleurs de Jaiza. La pastille reste à 12 px du
haut de l'écran pendant le défilement et possède sa propre variante sombre. Si le système demande
moins de transparence (`prefers-reduced-transparency`) ou plus de contraste
(`prefers-contrast: more`), le fond devient opaque et le flou est désactivé.

| En-tête au défilement (clair) | En-tête au défilement (sombre) |
| --- | --- |
| ![En-tête verre clair](docs/screenshots/22-glass-header.png) | ![En-tête verre sombre](docs/screenshots/23-dark-glass-header.png) |

Dans l'espace commerçant sur mobile, la barre supérieure reprend la même pastille et le menu
s'ouvre dans un **panneau flottant** : animation d'entrée, arrière-plan inerte, piège de focus,
fermeture par `Échap` ou retour du focus sur le bouton d'ouverture, et lien d'évitement « Aller au
contenu principal » sur toutes les tailles d'écran.

| Espace commerçant sur mobile | Menu en panneau (clair) |
| --- | --- |
| ![Espace commerçant mobile](docs/screenshots/24-mobile-merchant.png) | ![Menu mobile clair](docs/screenshots/25-mobile-menu.png) |
| **Menu en panneau (sombre)** | **Accessibilité** : piège de focus, `Échap`, focus rendu au bouton, fond inerte et défilement verrouillé |
| ![Menu mobile sombre](docs/screenshots/26-dark-mobile-menu.png) | Côté bureau, la barre latérale reste visible et marque la page active avec `aria-current="page"`. |

### Langues : français, arabe et anglais

La base i18n repose sur des **dictionnaires par domaine** (`common`, `landing`, `join`, `card`,
`legal`, `auth`, `onboarding`, `pwa`, `cashier`, `merchant` et un dictionnaire par écran commerçant :
`merchantDashboard`, `merchantAnalytics`, `merchantClients`, `merchantRewards`, `merchantProgram`, `merchantCashiers`,
`merchantBranding`, `merchantQr`, `merchantSubscription`, `merchantSettings`, `merchantScan`,
`merchantAutomations`) dans
`src/lib/i18n/messages/{fr,ar,en}/`. Le français est la langue par défaut et le repli si le cookie
`jaiza-locale` est absent ou invalide. Le choix se fait dans le menu compact de chaque en-tête
(accueil, pages publiques, espace commerçant, caissier) ou dans **Réglages → Langue** ; il est
conservé dans un cookie lu côté serveur, sans changer les URLs. Le serveur pose `lang` et `dir` sur
`<html>` (arabe en `rtl`) dès le premier rendu.

Tout est traduit en anglais et en arabe : l'espace commerçant (tableau de bord, analytique, clients et fiche
client, automatisations, récompenses, règles du programme, identité de la carte, QR et affiche, caissiers, abonnement,
réglages et page de scan), les pages publiques (accueil, inscription `/j/[slug]`, carte web, mentions
légales, connexion, inscription, mot de passe oublié, assistant d'onboarding) et tout le parcours
caissier (activation de l'appareil, terminal, file hors ligne). Le formatage des nombres, montants
MAD, dates et unités (tampons / points) suit la langue via `src/lib/format.ts` (`Intl`). Le passage
au RTL utilise les propriétés logiques (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`), les
icônes directionnelles se miroitent et le texte arabe utilise Cairo sans interlettrage. Les messages
renvoyés par les Server Actions et l'API caissier restent en français dans la démo.

| ![Tableau de bord en arabe (RTL)](docs/screenshots/28-arabic-dashboard.png) | ![Clients en arabe (RTL)](docs/screenshots/29-arabic-clients.png) |
| --- | --- |
| **Arabe (RTL) : tableau de bord** | **Arabe (RTL) : clients** — mise en page miroir et propriétés logiques |
| **Arabe (RTL) : accueil public** | **Arabe (RTL) : carte web du client** |
| ![Accueil en arabe](docs/screenshots/31-arabic-landing.png) | ![Carte web en arabe](docs/screenshots/32-arabic-card.png) |
| **Arabe (RTL) : terminal caissier** | **Arabe (RTL) : accueil sur mobile** |
| ![Terminal caissier en arabe](docs/screenshots/33-arabic-cashier.png) | ![Accueil mobile en arabe](docs/screenshots/34-mobile-arabic-landing.png) |

<img src="docs/screenshots/30-mobile-arabic-dashboard.png" alt="Tableau de bord mobile en arabe" width="300" />

![Réglages : sélecteur de langue](docs/screenshots/27-settings-language.png)

![Page hors ligne de la PWA](docs/screenshots/35-offline.png)

---

## Ce que couvre la démo

### Espace commerçant

- **Compte & installation** : inscription, connexion, mot de passe oublié, assistant en 3 étapes
  (commerce, programme, carte) avec aperçu en direct.
- **Tableau de bord** : clients inscrits, visites, taux de retour, récompenses remises, activité
  récente, clients prêts pour une récompense et jauge de l'offre gratuite.
- **Analytique** : période 30 / 90 / 365 jours, indicateurs (visites, clients actifs, rétention,
  taux de remise), graphiques SVG visites par jour et par heure, rétention par cohorte, meilleurs
  clients, export CSV et rapport mensuel PDF (généré sans dépendance, en français ou en anglais).
- **Automatisations (Pro)** : segments prêts à l'emploi (inactifs 21 / 30 / 45 jours, proche d'une
  récompense, récompense prête ou en attente, anniversaire, meilleurs clients), constructeur de
  règles avec variables et aperçu en direct, compteur d'audience, pause / reprise, canaux simulés
  (boîte de réception de la carte web, e-mail, lien WhatsApp `wa.me`), plafond de 1 à 2 messages
  par mois, heures calmes, anti-doublon, journal des envois et statistiques (envoyés, ouverts,
  récompenses remises). Aperçu verrouillé sur l'offre gratuite.
- **Programme de fidélité** : mode **tampons** (objectif de 4 à 12 cases) ou **points**, nombre de
  tampons / points par visite, achat minimum, collecte d'e-mail facultative, page publique
  d'inscription par commerce.
- **Récompenses 2.0** : **bonus de bienvenue** à la création de la carte, **tampon d'anniversaire**
  (une fois par an, jour et mois saisis par le client), **heure heureuse ×2** (jours et plage horaire
  dans le fuseau du point de vente) et **paliers Bronze / Argent / Or** avec seuils de visites et
  bonus par visite configurables. Un récapitulatif des règles s'affiche sur la page Programme et
  côté client (inscription et carte web).
- **Récompenses** : paliers avec titre, description et coût ; ajout, modification, mise en pause,
  réactivation et suppression. Le nombre de clients ayant déjà le solde pour réclamer est affiché.
- **Identité de la carte** : couleur de marque avec **contrôle de contraste** (le texte blanc reste
  lisible), logo PNG/JPEG/WebP (≤ 200 Ko), phrase d'accueil, aperçu en direct.
- **QR & affiche** : QR code en SVG et PNG, lien d'inscription copiable, affiche à imprimer.
- **Clients** : recherche par code ou nom, fiche avec historique complet, ajustement manuel du solde
  avec motif, export CSV **sans adresse e-mail**.
- **Caissiers** : création d'appareils, lien d'activation à **usage unique** (15 minutes, affiché une
  seule fois), régénération, révocation immédiate. L'offre gratuite inclut 3 appareils actifs.
- **Abonnement** : Gratuit (0 MAD), Pro mensuel (249 MAD/mois), Pro annuel (2 490 MAD/an, deux mois
  offerts) — activation, résiliation en fin de période, reprise et changement de formule. Pro
  débloque les clients et caissiers illimités et l'export complet ; l'identité de la carte et la
  signature « Propulsé par Jaiza » restent identiques sur toutes les formules.
- **Réglages** : profil (nom, e-mail), changement de mot de passe, apparence (thème clair, sombre
  ou système) et **avis Google** (activation / désactivation par commerce, URL de la fiche Google
  validée, sans API ni clé).
- **Navigation mobile** : barre supérieure en « verre » arrondie et menu en panneau accessible
  (piège de focus, fermeture par `Échap`, focus rendu au bouton d'ouverture), plus un lien
  d'évitement « Aller au contenu principal ».
- **Langue de l'interface** : français par défaut, arabe (`dir="rtl"`) et anglais ; espace
  commerçant, pages publiques, carte et terminal caissier traduits et passés en RTL, sélecteur dans
  chaque en-tête et dans Réglages, préférence conservée en cookie, URLs inchangées.

### Côté client

- **Page d'inscription `/j/[slug]`** : présentation du programme, des avantages (bonus, heure
  heureuse, paliers) et des récompenses, consentement explicite (conditions, confidentialité,
  marketing facultatif), prénom, e-mail et anniversaire (jour et mois) facultatifs, champ piège anti-robots.
- **Carte web `/card/[token]`** : carte colorée à l'identité du commerce, QR code et code unique
  (`C-XXXXXX`), grille de tampons ou solde de points, récompenses et progression, palier de fidélité
  et règles du programme, rafraîchissement automatique. **Boîte de réception** des messages du
  commerce (marqués comme lus) et **préférences de notification** par canal (carte web, e-mail,
  WhatsApp), avec lien de désinscription et réactivation. Sans e-mail, la carte reste sur le téléphone ;
  avec le même e-mail, on la retrouve. Si le commerce active les **avis Google**, la carte propose
  « Laisser un avis sur Google » (nouvel onglet, une invitation par client et par mois, aucun
  avantage lié à la note).
- **Carte installable (PWA)** : manifeste web, icônes 192 / 512 / maskable et icône Apple, invite
  d'installation sur les pages publiques (reportable pour la session). Un service worker met en
  cache la page d'inscription, les pages légales et la carte du client : une carte déjà ouverte se
  rouvre hors ligne, les autres pages affichent une coquille hors ligne avec bouton « Réessayer ».
  Quand une nouvelle version est prête, un toast propose de recharger l'application.

### Côté caissier

- **Activation par lien unique** sur le téléphone ou la tablette du comptoir : le responsable crée
  l'appareil, transmet le lien, le caissier l'ouvre et active l'appareil. Un cookie dédié
  (`jaiza_cashier`) est posé ; l'appareil n'a accès ni au tableau de bord, ni au fichier clients, ni
  aux réglages.
- **Terminal** : recherche par code ou scan caméra (via `jsQR`), mode douchette USB, retour sonore et
  haptique réglable par appareil, compteur du jour, annulation du dernier tampon sous 30 s, ajout
  d'une visite (avec aperçu du montant selon l'heure heureuse et le palier du client), remise d'une
  récompense, déconnexion de l'appareil.
- **File hors ligne** : une visite ajoutée sans réseau est stockée dans le navigateur avec une
  **référence unique**, puis rejouée automatiquement au retour de la connexion. Un rejeu ne compte
  jamais deux fois. La remise d'une récompense reste en ligne uniquement (vérification du solde côté
  serveur).

### Offre et limite gratuite

| | Gratuit | Jaiza Pro |
| --- | --- | --- |
| Prix | 0 MAD | 249 MAD/mois ou 2 490 MAD/an |
| Clients | **30 maximum** | Illimités |
| Caissiers actifs | 3 | Illimités |
| Programme, récompenses, QR, affiche, export CSV | Inclus | Inclus |
| Identité de la carte et signature « Propulsé par Jaiza » | Incluses | Incluses |
| Notifications et automatisations | Aperçu verrouillé | Incluses |

L'identité de la carte ne change pas avec l'abonnement : la marque Jaiza reste affichée dans le pied
de page de la carte, sur l'offre gratuite comme sur Pro, pour faire connaître le produit.

La limite de 30 clients est appliquée **côté serveur** : au-delà, la page d'inscription indique que le
programme est complet et aucune nouvelle carte n'est créée. Les clients existants conservent leur
carte et leur solde ; passer à Pro débloque immédiatement les inscriptions. Dans cette démo,
l'abonnement est simulé : cliquer sur « Activer Pro » enregistre un abonnement actif (30 jours en
mensuel, 365 jours en annuel) sans aucun paiement réel.

---

## Stack technique

| Couche | Choix | Pourquoi |
| --- | --- | --- |
| Application | **Next.js 16.5** (App Router, Server Components, Server Actions), **React 19** | Rendu serveur, mutations typées sans API intermédiaire, un seul déploiement |
| Langage | **TypeScript 5** strict | Contrats partagés entre actions, routes API et composants |
| Style | **Tailwind CSS 4** + tokens de design (mint zellige, safran, aubergine, ivoire) | Thèmes clair et sombre, thème par commerce, responsive, palettes vérifiées AA |
| Base de données | **SQLite** via **libSQL** (`@libsql/client`) + **Drizzle ORM** | Zéro dépendance locale ; la même URL `libsql://` fonctionne sur **Turso** en production |
| Authentification | Sessions maison (cookie `httpOnly`), hachage **scrypt** | Compréhensible de bout en bout, aucun service payant requis pour la démo |
| QR | `qrcode` (génération SVG/PNG côté serveur), `jsQR` (lecture caméra côté client) | Affranchi de tout service tiers |
| PWA | Manifeste Next.js + **service worker** natif (`public/sw.js`), sans dépendance | Carte installable, pages publiques et carte mises en cache, coquille hors ligne et toast de mise à jour |
| Tests | **Playwright** (68 tests de bout en bout) + captures automatisées | Parcours critiques, thème, en-têtes, langues (pages publiques, carte, espace commerçant et caissier EN/AR + RTL), terminal caissier (douchette USB, compteur du jour, annulation sous 30 s et garde-fous, retour sonore/haptique réglable), multi-points de vente, rôles propriétaire / gérant / caissier et journal d'activité, automatisations Pro, avis Google, parrainage, accueil & acquisition (calculateur, GIF, Open Graph, sitemap / robots), PWA hors ligne et accessibilité vérifiés dans un vrai navigateur |
| Outils | `tsx` pour les scripts, ESLint 10, drizzle-kit | Migrations, seed et captures reproductibles |

---

## Démarrage rapide

Prérequis : **Node.js ≥ 20.12** (testé sur Node 26) et npm. Aucun compte externe n'est nécessaire
pour lancer la démo en local.

```bash
git clone <url-de-votre-depot> jaiza
cd jaiza
npm install
npm run db:setup    # applique la migration et crée le jeu de données de démonstration
npm run dev         # http://localhost:3000
```

> En local, les valeurs par défaut suffisent : copiez `.env.example` vers `.env.local` seulement si
> vous voulez personnaliser les secrets ou l'URL publique. En production, tous les secrets doivent
> être définis (voir plus bas).

Le seed affiche et enregistre dans `data/demo-links.json` (ignoré par git) les accès utiles :

| Accès | URL | Identifiants |
| --- | --- | --- |
| Espace commerçant (démo, propriétaire) | `/login` ou le bouton **Essayer la démo** | `demo@jaiza.app` / `demo1234` |
| Compte gérant (tous les points de vente) | `/login` | `manager@jaiza.app` / `demo1234` |
| Compte caissier (Café Zellige - Gauthier) | `/login` (arrive sur `/scan`) | `cashier@jaiza.app` / `demo1234` |
| Inscription client (Café Zellige - Gauthier) | `/j/cafe-zellige` | E-mail facultatif |
| Inscription client (Café Zellige - Anfa) | `/j/cafe-zellige-anfa` | E-mail facultatif |
| Lien caissier à usage unique | `/c/<jeton>` (valable 15 min, affiché une seule fois) | — |
| État du service | `/api/health` | — |

Compte de démonstration : **Café Zellige** (Casablanca) avec deux points de vente, programme tampons
(8 cases, 1 tampon par visite), 12 clients sur Gauthier et 4 sur Anfa, 3 récompenses par point de
vente, 83 mouvements sur les 60 derniers jours, 3 règles d'automatisation et leur journal
d'envois, 1 appareil caissier en attente d'activation, un gérant, un caissier et un journal
d'activité de démonstration. Le compte de démo reste sur l'offre **Gratuite** : l'écran
Automatisations y montre l'aperçu verrouillé ; les liens de carte web des clients de démo sont
listés dans `data/demo-links.json` (`cardPaths`).

### Scripts npm

| Script | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Next.js |
| `npm run build` / `npm run start` | Build et serveur de production |
| `npm run typecheck` / `npm run lint` | Vérification TypeScript et ESLint |
| `npm run db:setup` | Migration + seed (sans supprimer la base) |
| `npm run db:reset` | Supprime la base SQLite locale, rejoue la migration et le seed |
| `npm run db:seed` | Vide et recrée uniquement les données de démonstration (le fichier SQLite est conservé) |
| `npm run db:migrate` | Applique les migrations Drizzle |
| `npm run db:generate` | Génère une nouvelle migration Drizzle après modification du schéma |
| `npm run test:e2e` | Lance les tests Playwright (vérifie d'abord que le serveur tourne ou le démarre) |
| `npm run screenshots` | Régénère les captures `docs/screenshots/` (serveur requis, base réinitialisée avant et après) |

---

## Variables d'environnement

| Variable | Rôle | Défaut en local |
| --- | --- | --- |
| `DATABASE_URL` | URL libSQL : `file:./data/jaiza.db` en local, `libsql://…` sur Turso | `file:./data/jaiza.db` |
| `TURSO_AUTH_TOKEN` | Jeton d'authentification Turso | — |
| `NEXT_PUBLIC_APP_URL` | URL publique utilisée dans les QR codes et liens d'activation | Hôte de la requête |
| `AUTH_SECRET` | Secret de développement (à remplacer en production) | Repli local |
| `PII_ENCRYPTION_KEY` | Clé AES-256-GCM pour chiffrer les e-mails clients (32 octets, base64 ou hex) | Repli local |
| `PII_HASH_PEPPER` | Poivre HMAC-SHA256 pour l'empreinte de recherche des e-mails | Repli local |
| `DEMO_EMAIL` / `DEMO_PASSWORD` | Compte créé par `npm run db:seed` | `demo@jaiza.app` / `demo1234` |

Générer des secrets solides : `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.

---

## Architecture

```
.
├── e2e/                    # tests Playwright : accueil, auth, thème, en-têtes, langues (EN/AR + RTL), espace commerçant, inscription, caissier, points de vente & rôles, récompenses, analytique, automatisations, avis Google, parrainage, abonnement
├── docs/screenshots/       # captures générées par npm run screenshots
├── drizzle/                # migration SQL versionnée
├── scripts/                # migrate.ts, seed.ts, reset.ts, screenshots.ts
├── src/
│   ├── actions/            # Server Actions : auth, onboarding, programme, récompenses, marque,
│   │                       #   clients, caissiers, abonnement, réglages, inscription,
│   │                       #   automatisations et notifications de carte
│   ├── app/
│   │   ├── (auth)/         # connexion, inscription, mot de passe oublié, réinitialisation
│   │   ├── (legal)/        # conditions, confidentialité, mentions légales
│   │   ├── (merchant)/     # espace commerçant : dashboard, analytics, automations, clients, récompenses,
│   │   │                   #   programme, branding, qr, cashiers, locations, team, activity, subscription,
│   │   │                   #   settings, scan
│   │   ├── api/            # health, export CSV, analytics/{export,report}, cashier/{lookup,credit,redeem,sync,undo,day,claim,logout}
│   │   ├── c/[token]/      # activation d'un appareil caissier
│   │   ├── card/[token]/   # carte web du client
│   │   ├── cashier/        # terminal caissier
│   │   ├── j/[slug]/       # page publique d'inscription
│   │   └── onboarding/     # assistant de création du programme
│   ├── components/         # shell commerçant, carte de fidélité, terminal, sélecteurs thème/langue, UI
│   ├── db/                 # schéma Drizzle, client libSQL, migrations
│   └── lib/                # auth, crypto, fidélité, analytique, règles d'automatisation, générateur PDF, formatage localisé, marque, thème, i18n (dictionnaires fr/ar/en), file hors ligne, validation
├── data/                   # base SQLite locale (ignorée par git)
├── playwright.config.ts
└── next.config.ts
```

### Sept points de conception

1. **Une seule source de vérité pour les soldes.** Chaque visite, remise ou ajustement est une ligne
   dans `transactions`. Les Server Actions et routes API mettent à jour le solde et insèrent le
   mouvement dans une même transaction SQL, avec une mise à jour conditionnelle qui refuse un solde
   négatif.
2. **Idempotence garantie par la base.** Un index unique sur `transactions(location_id, reference)`
   rend chaque opération rejouable sans double comptage : double clic, rejeu d'une visite mise en
   file hors ligne ou requête relancée renvoient simplement l'opération existante.
3. **Caissiers sans compte.** Un appareil est créé par le responsable avec un jeton d'activation
   aléatoire (32 octets). Seul son hachage SHA-256 est stocké ; le lien n'est affiché qu'une fois,
   expire après 15 minutes et devient inutilisable après activation. L'activation échange le jeton
   contre un cookie d'appareil `httpOnly` ; la révocation ou la déconnexion invalide le cookie côté
   serveur.
4. **E-mails clients protégés.** L'adresse n'est jamais stockée en clair : chiffrement
   AES-256-GCM et empreinte HMAC-SHA256 (index unique par point de vente pour retrouver la carte).
   L'interface commerçant et l'export CSV n'exposent jamais l'e-mail.
5. **Limite gratuite côté serveur.** `joinClient` et la création de caissier comptent les lignes
   réelles en base avant d'autoriser une création ; la limite de 30 clients et de 3 appareils ne
   dépend d'aucun contrôle côté client.
6. **File hors ligne fiable.** Le terminal stocke les visites en attente par appareil
   (`localStorage`) et expose l'état du réseau comme un *external store* React
   (`useSyncExternalStore`). Au retour du réseau, `POST /api/cashier/sync` rejoue le lot et renvoie
   un statut par opération (`credited`, `duplicate`, `rejected`).
7. **Automatisations sans doublon ni spam.** Le journal `automation_runs` porte un index unique
   `(rule_id, client_id, period_key)` : une règle ne peut pas envoyer deux fois au même client dans
   le même mois. Le plafond de fréquence (1 ou 2 messages par mois) est vérifié sur tous les envois
   du client, les heures calmes sont évaluées dans le fuseau du point de vente et la
   désinscription globale prime sur les préférences par canal. Aucune donnée de localisation n'est
   stockée.

### Modèle de données (19 tables)

`users`, `sessions`, `password_resets`, `merchants`, `merchant_members`, `locations`, `programs`,
`rewards`, `clients`, `consents`, `transactions`, `cashier_devices`, `subscriptions`,
`automation_rules`, `automation_runs`, `client_notification_prefs`, `google_review_invitations`,
`referrals`, `audit_logs`.

- `merchants`, `locations`, `programs` : un commerce, ses points de vente (slug unique pour la page
  publique, adresse facultative, point de vente principal conservant le slug du commerce) et les
  règles du programme par point de vente (mode, montant par visite, objectif, achat minimum, e-mail,
  bonus de bienvenue et d'anniversaire, heure heureuse, seuils et bonus des paliers Argent / Or,
  parrainage activé / désactivé, bonus parrain / filleul et plafond).
- `merchant_members` : adhésion d'un utilisateur à un commerce avec son rôle
  (`owner`, `manager`, `cashier`) et son point de vente assigné (`location_id`, nul pour le
  propriétaire ou un gérant multi-points de vente).
- `audit_logs` : journal d'activité — commerce, point de vente facultatif, auteur (`owner`,
  `manager`, `cashier`, `device`, `system`), utilisateur et rôle, action pointée
  (`location.created`, `member.added`, `reward.updated`…), entité, résumé en français et métadonnées
  JSON facultatives.
- `clients` : code unique par point de vente, prénom facultatif, solde, compteurs de visites, jeton
  de carte haché, anniversaire (jour / mois) et dernière année de bonus d'anniversaire, empreinte et
  e-mail chiffré facultatifs.
- `consents` : version des conditions et de la politique acceptées, choix marketing, date.
- `transactions` : type (`credit`, `redeem`, `adjust`), montant signé, référence unique, solde après
  opération, auteur (`owner`, `manager`, `cashier`, `system`) et utilisateur membre facultatif
  (`actor_user_id`), horodatage. L'annulation d'un tampon sous 30 s
  est un ajustement négatif référencé `undo:<transaction>` (idempotent).
- `cashier_devices` : statut (`pending`, `active`, `revoked`), hachages du jeton d'activation et du
  jeton d'appareil, dernière activité.
- `subscriptions` : formule (`monthly`, `annual`), statut, fin de période, résiliation programmée.
- `automation_rules` : nom, déclencheur (`inactive`, `near_reward`, `reward_ready`,
  `reward_expiring`, `birthday`, `top_clients`), délai, canal (`web`, `email`, `whatsapp`), message,
  plafond mensuel, heures calmes, actif, dernier envoi.
- `automation_runs` : journal des envois simulés (règle, client, canal, message rendu, mois
  `YYYY-MM`, envoyé / ouvert / remis).
- `client_notification_prefs` : préférences par canal du client, date de désinscription globale.
- `google_review_invitations` : une invitation par client et par mois `YYYY-MM` (index unique
  `client_id, period_key`), date d'invitation ; aucune note ni récompense n'est stockée. Les champs
  `merchants.google_reviews_enabled` (désactivé par défaut) et `merchants.google_reviews_url`
  portent le réglage par commerce.
- `referrals` : journal de parrainage — un point de vente, le parrain, le filleul (index unique
  `referee_client_id` : un seul parrainage par filleul), les montants du parrain et du filleul, le
  statut (`pending` à l'inscription puis `validated` à la première visite créditée), la date de
  validation et la date d'inscription. Les colonnes `programs.referral_enabled` (désactivé par
  défaut), `referral_referrer_bonus`, `referral_referee_bonus` et `referral_cap` portent le réglage
  par commerce.

Le schéma complet est dans `src/db/schema.ts` et les migrations SQL dans
`drizzle/0000_black_chronomancer.sql`, `drizzle/0001_regular_vance_astro.sql` (récompenses 2.0),
`drizzle/0002_tense_metal_master.sql` (automatisations et notifications),
`drizzle/0003_dashing_malice.sql` (avis Google), `drizzle/0004_referral.sql` (parrainage),
`drizzle/0005_referral_validation.sql` (validation des bonus à la première visite) puis
`drizzle/0006_panoramic_obadiah_stane.sql` (multi-points de vente, rôles et journal d'activité).
Les règles pures (bonus, heure heureuse, paliers) sont isolées dans `src/lib/program-rules.ts`,
partagées entre le serveur, les pages publiques et l'aperçu du terminal caissier. Les segments,
rendus de messages, heures calmes et compteurs d'audience sont dans `src/lib/automation-rules.ts`
(partagé client / serveur) ; les lectures serveur et les Server Actions Pro sont dans
`src/lib/automations.ts` et `src/actions/automations.ts`. La validation d'URL de fiche Google est
isolée dans `src/lib/google-review.ts`, partagée entre le formulaire, la carte et la route
`/card/[token]/review`.

---

## Sécurité et vie privée

- **Mots de passe** : hachage `scrypt` avec sel aléatoire ; comparaison en temps constant.
- **Sessions** : jeton aléatoire de 32 octets, seul son SHA-256 est en base, cookie `httpOnly`,
  `SameSite=Lax`, `Secure` en production, expiration de 30 jours.
- **Jetons** : liens d'activation caissier et liens de réinitialisation hachés en SHA-256 en base ;
  expiration et usage unique vérifiés à chaque requête.
- **Cloisonnement** : chaque requête commerçant est scopée par l'adhésion (`merchant_members`), le
  rôle (`owner`, `manager`, `cashier`) et le point de vente actif (cookie `jaiza_location` validé
  contre les points de vente accessibles) ; les pages d'administration vérifient le rôle côté
  serveur (`requireOwner`, `requireManager`), les exports et rapports renvoient 403 aux caissiers
  membres. Un caissier membre est redirigé vers `/scan` et ne voit que les clients de son point de
  vente via `/api/cashier/*`. Le cookie caissier d'appareil ne donne aucun accès aux pages
  commerçant. Le journal d'activité trace les actions sensibles avec auteur, rôle et point de vente.
- **Données clients** : e-mails chiffrés AES-256-GCM + empreinte HMAC ; jamais renvoyés dans le
  back-office ni dans l'export CSV. Le seed utilise des adresses fictives `@example.ma`.
- **Formulaires** : validation serveur systématique, messages d'erreur par champ, champ piège
  (honeypot) sur l'inscription, consentements versionnés (`TERMS_VERSION`, `PRIVACY_VERSION`).
- **En-têtes et cookies** : cookies `httpOnly` ; aucune clé secrète n'est exposée au navigateur.
- **Limites connues de la démo** : pas de limitation de débit par IP, pas de CAPTCHA, pas de file
  d'e-mails transactionnels — à ajouter avant une mise en production réelle.

---

## Tests et captures

```bash
npx playwright install chromium   # une seule fois (télécharge Chromium pour Playwright)
npm run test:e2e                  # 68 tests, un seul worker (base SQLite partagée)
npm run screenshots               # régénère docs/screenshots/ (serveur lancé requis)
```

Les tests démarrent automatiquement le serveur de développement s'il n'écoute pas déjà sur
`http://localhost:3000` (`BASE_URL` permet de cibler un autre serveur). Avant la suite, ils
rejouent le seed local pour garantir des résultats reproductibles ; la base de démo contient donc
après le passage quelques comptes de test et un client supplémentaire. `npm run db:reset` restaure
l'état initial, `E2E_SKIP_SEED=1` conserve vos données locales.

Le workflow GitHub Actions [`.github/workflows/ci.yml`](.github/workflows/ci.yml) rejoue tout sur
chaque push vers `main` et chaque pull request : installation propre (`npm ci`), `tsc`, ESLint,
build de production, préparation de la base SQLite puis les 68 tests Playwright dans Chromium
(rapport HTML publié en artefact). Dependabot surveille les dépendances npm (chaque semaine) et les
actions GitHub (chaque mois).

| Fichier | Ce qui est vérifié |
| --- | --- |
| `e2e/landing.spec.ts` | Page d'accueil : titre, tarifs (gratuit, 249 MAD, 2 490 MAD, mention de paiement simulé), FAQ, bouton démo qui ouvre le tableau de bord |
| `e2e/landing-acquisition.spec.ts` | Accueil & acquisition : calculateur (200 × 4 = 800 visites / mois, 9 600 / an, 100 récompenses, bascule Gratuit ↔ Pro à 30 clients, 249 MAD), chiffres animés et `prefers-reduced-motion`, GIF et poster de la visite guidée, image Open Graph / Twitter 1200×630 localisée FR / EN / AR, `sitemap.xml` et `robots.txt`, rendu EN et AR (RTL) sombre sur mobile sans débordement |
| `e2e/auth.spec.ts` | Redirection vers `/login` puis retour sur la page demandée, mauvais identifiants, inscription + onboarding d'un nouveau commerce, déconnexion |
| `e2e/join-card.spec.ts` | Inscription client → carte web avec QR et code, retour via le même e-mail, consentements obligatoires |
| `e2e/cashier.spec.ts` | Création d'un caissier → activation par lien unique → recherche par code → visite → remise de récompense → visite hors ligne synchronisée une seule fois → déconnexion → régénération du lien → révocation, et cloisonnement du cookie caissier ; mode douchette USB persisté avec capture clavier, compteur du jour, annulation du dernier tampon sous 30 s (solde, compteur, journal), refus après une opération plus récente ou le délai de 30 s ; retour sonore/haptique réglable persisté par appareil (déclenchement puis silence après désactivation) |
| `e2e/locations-roles.spec.ts` | Multi-points de vente : création / modification / bascule d'un point de vente, slug public propre et clients cloisonnés par point de vente, statistiques par point de vente, équipe (ajout, changement de rôle, retrait, propriétaire verrouillé), rôle gérant (pages autorisées, points de vente en lecture seule, équipe / abonnement refusés), rôle caissier (redirection `/scan`, navigation réduite, pages et exports refusés, terminal limité à son point de vente), journal d'activité et filtre par point de vente, refus des identifiants falsifiés entre commerces |
| `e2e/scanner.spec.ts` | Scanner caméra : flux vidéo affiché et lu, décodage d'un vrai QR de carte (`JAIZA:C-…`) par jsQR, ouverture automatique de la fiche client et arrêt de la caméra ; refus d'autorisation caméra avec message clair et saisie manuelle toujours disponible |
| `e2e/rewards.spec.ts` | Ajout, modification, mise en pause, réactivation et suppression d'une récompense |
| `e2e/rewards-2.spec.ts` | Récompenses 2.0 : bonus de bienvenue, tampon d'anniversaire, heure heureuse ×2 et paliers Argent / Or (validation du formulaire, récapitulatif Programme, inscription avec anniversaire, carte, terminal, fiche client), traductions EN / AR + RTL sans débordement |
| `e2e/analytics.spec.ts` | Analytique : indicateurs, graphiques SVG jour / heure, cohortes de rétention, meilleurs clients, changement de période, export CSV (contenu et absence d'e-mail), rapport PDF (`%PDF-`, en-têtes, mois antérieur), refus anonyme, rendu EN / AR + RTL sur ordinateur et téléphone |
| `e2e/automations.spec.ts` | Automatisations : aperçu verrouillé sur l'offre gratuite (aucun formulaire ni bouton d'exécution) et aperçu « Bientôt » proximité ; compte Pro : constructeur, compteur d'audience en direct, variables et aperçu, validation, exécution, anti-doublon, boîte de réception de la carte web (ouverture), remise, modification, pause / reprise, suppression ; préférences par canal, désinscription / réactivation, lien `wa.me`, heures calmes, plafond mensuel partagé entre règles |
| `e2e/google-reviews.spec.ts` | Avis Google : désactivé par défaut (démo et nouveau commerce), masqué sur la carte et requête refusée ; validation de l'URL de fiche Google, activation, bouton « Laisser un avis sur Google » ouvert dans un nouvel onglet, invitation unique par client et par mois (refus de doublon), aucun bonus crédité, désactivation puis réactivation ; traductions EN / AR + RTL sans débordement |
| `e2e/referral.spec.ts` | Parrainage : désactivé par défaut et masqué sur la carte, lien ignoré quand l'option est coupée ; inscription d'un filleul via `?ref=` en attente sans bonus, crédit des bonus parrain et filleul à la première visite caissier (avec visite normale), visites suivantes, suivi V1 (filleuls inscrits / venus, conversion, visites générées, bonus distribués), journal et fiches client, un seul bonus par filleul (restauration par e-mail), aucun auto-parrainage, plafond calculé sur les filleuls validés, désactivation avant la première visite ; traductions EN / AR + RTL sans débordement (y compris carte et tableau de bord mobiles) |
| `e2e/subscription.spec.ts` | Activation Pro mensuel, résiliation en fin de période, reprise, passage à l'annuel (sur un compte neuf) |
| `e2e/theme.spec.ts` | Mode sombre : bascule clair / sombre / système, persistance sans flash, suivi du système, affiche QR toujours claire |
| `e2e/header.spec.ts` | En-tête verre : barre collante arrondie avec flou, repli opaque en contraste renforcé, variante sombre, navigation mobile et pages publiques (inscription, carte) |
| `e2e/merchant-shell.spec.ts` | Espace commerçant : barre mobile en verre, panneau de menu (piège de focus, `Échap`, focus rendu, fond inerte, défilement verrouillé), fermeture au passage en bureau, lien d'évitement, page active dans la barre latérale, variante sombre |
| `e2e/i18n.spec.ts` | Langues : français par défaut, bascule depuis l'en-tête et les réglages, cookie `jaiza-locale` conservé au rechargement, arabe en `dir="rtl"` sans débordement mobile, shell commerçant traduit, URLs stables, menu clavier (`Échap` + focus), repli sur le français si cookie invalide |
| `e2e/i18n-merchant.spec.ts` | Espace commerçant en anglais et en arabe : titres et libellés de chaque écran, direction `rtl`, absence de débordement horizontal, URLs stables, formatage localisé (unités, dates), règle de signature Jaiza, panneau mobile ancré à droite |
| `e2e/i18n-public.spec.ts` | Pages publiques, carte et caissier en anglais et en arabe : accueil, inscription, mentions légales, connexion/inscription/mot de passe oublié, onboarding, carte web mobile, activation et terminal caissier localisés, `dir="rtl"`, absence de débordement horizontal, URLs stables |
| `e2e/pwa.spec.ts` | PWA : manifeste, icônes PNG et icône Apple, invite d'installation (accepter / « Plus tard »), enregistrement du service worker, rechargement hors ligne d'une carte déjà ouverte, coquille hors ligne pour une page non mise en cache et reprise au clic sur « Réessayer » |

`npm run screenshots` réinitialise la base de démonstration avant **et** après la capture : les
visuels correspondent toujours au jeu de données d'origine (Café Zellige, 12 clients). Les captures
sont prises en 1440×900 sur ordinateur et en 390×844 sur mobile.

---

## Déploiement (Turso + Vercel)

La démo est gratuite à héberger : Vercel (offre Hobby) pour l'application, Turso (offre gratuite)
pour la base libSQL. Aucun autre service payant n'est requis puisque paiements et e-mails sont
simulés.

> **Démo actuelle :** [jaiza-six.vercel.app](https://jaiza-six.vercel.app), déployée depuis ce dépôt
> sur Vercel (Hobby) avec une base Turso `jaiza` en `aws-eu-central-1`. Le QR code et les liens
> d'activation utilisent `NEXT_PUBLIC_APP_URL`.

1. **Créer la base Turso**

   Sur macOS/Linux (ou WSL sous Windows), avec la [CLI Turso](https://docs.turso.tech/cli/installation) ;
   sur Windows sans WSL, créez la base `jaiza` et un jeton depuis https://app.turso.tech :

   ```bash
   turso db create jaiza
   turso db show jaiza --url      # → libsql://jaiza-<compte>.turso.io
   turso db tokens create jaiza   # → jeton à copier dans TURSO_AUTH_TOKEN
   ```

2. **Préparer et migrer la base** (avec ces variables dans `.env.local` ou l'environnement)

   ```bash
   DATABASE_URL="libsql://…" TURSO_AUTH_TOKEN="…" npm run db:migrate
   DATABASE_URL="libsql://…" TURSO_AUTH_TOKEN="…" npm run db:seed   # jeu de démo pour un portfolio public
   ```

   `db:seed` recrée les données de démonstration (compte `DEMO_EMAIL` / `DEMO_PASSWORD`). Ne
   l'exécutez pas sur une base contenant de vraies données. `npm run db:reset` refuse volontairement
   de supprimer une base distante.

3. **Déployer sur Vercel** et renseigner les variables d'environnement de production :

   - `DATABASE_URL`, `TURSO_AUTH_TOKEN`
   - `AUTH_SECRET`, `PII_ENCRYPTION_KEY`, `PII_HASH_PEPPER` (valeurs aléatoires fortes et distinctes)
   - `NEXT_PUBLIC_APP_URL=https://<votre-domaine>`
   - `DEMO_EMAIL`, `DEMO_PASSWORD` (les mêmes que lors du seed)

   Le build est le `next build` standard (`npm run build`). Les migrations ne sont pas jouées
   automatiquement au build : lancez `npm run db:migrate` avant le premier déploiement et après
   chaque nouvelle migration. Avec la CLI Vercel : `vercel link`, `vercel env add …`, puis
   `vercel deploy --prod` (ou connectez le dépôt GitHub au projet pour déployer à chaque push). Un
   fichier `.vercelignore` exclut déjà `.env*`, `data/`, `replica/` et les rapports de test de
   l'envoi.

4. Vérifier `/api/health` (doit répondre `{"ok":true,"db":"up",…}`), puis parcourir
   `/j/cafe-zellige` et l'espace commerçant.

---

## Limites de la démo et pistes

**Volontairement simulé ou hors périmètre**

- Paiements : aucun prestataire n'est appelé ; l'abonnement Pro est un simple état en base avec une
  date d'échéance. En production, une session de paiement (Stripe ou équivalent) et un webhook
  signé activeraient l'abonnement après confirmation.
- E-mails : aucun envoi réel ; le lien de réinitialisation de mot de passe est affiché directement
  dans l'interface après la demande.
- Notifications : les canaux des automatisations sont simulés (journal et boîte de réception de la
  carte web ; lien WhatsApp `wa.me` à ouvrir manuellement). L'envoi réel par e-mail (Brevo/Resend)
  et le Web Push de la PWA installée sont prévus en phase ultérieure ; la proximité /
  géorepérage reste un aperçu « Bientôt » et aucune donnée de localisation n'est stockée.
- Apple Wallet / Google Wallet non inclus (comptes développeurs payants et clés spécifiques requis).

**Feuille de route**

> La feuille de route détaillée, découpée en tâches d'une journée avec leur définition de
> « terminé », est dans **[ROADMAP.md](ROADMAP.md)**.

- Paiements réels et facturation, e-mails transactionnels (Brevo/Resend), limite de débit par IP.
- Passes Apple Wallet et Google Wallet, notifications et Web Push pour la PWA installée.
- Import de fichiers clients, campagnes avancées, facturation multi-points de vente.
- API publique versionnée et webhooks sortants pour les intégrations caisse.

---

## Licence

Projet portfolio indépendant, sans affiliation à un éditeur existant. Code et identité visuelle
originaux. Polices Google Fonts : Fraunces, Inter et Cairo. Icônes : Lucide.
