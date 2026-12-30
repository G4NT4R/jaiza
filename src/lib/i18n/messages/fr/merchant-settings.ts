/** Merchant — settings page, profile and password forms. */
export const merchantSettings = {
  meta: {
    title: "Réglages",
  },
  header: {
    eyebrow: "Équipe & compte",
    title: "Réglages",
    description:
      "Votre profil, votre commerce et la sécurité de votre compte. Les réglages du programme de fidélité se trouvent dans « Règles du programme » et « Identité de la carte ».",
  },
  appearance: {
    title: "Apparence",
    description: "Choisissez le thème clair, sombre, ou aligné sur votre appareil.",
    note: "Votre préférence est enregistrée sur cet appareil et s'applique à tout l'espace commerçant, y compris le terminal caissier.",
  },
  profile: {
    title: "Profil & commerce",
    description: "Ce que voient vos clients et votre équipe.",
  },
  password: {
    title: "Mot de passe",
    description: "Changez-le régulièrement, surtout sur un appareil partagé.",
  },
  overview: {
    eyebrow: "Votre espace",
    title: "En un coup d'œil",
    merchant: "Commerce",
    location: "Point de vente",
    city: "Ville",
    role: "Rôle",
    roleOwner: "Responsable",
    roleStaff: "Équipe",
    memberSince: "Membre depuis",
    viewPublicPage: "Voir ma page d'inscription",
  },
  data: {
    title: "Vos données clients",
    email: "Les e-mails clients sont chiffrés (AES-256-GCM) et ne s'affichent jamais dans votre espace.",
    export: "L'export CSV ne contient que le code de la carte, le solde, le nombre de visites et les dates.",
    audit: "Chaque opération est horodatée et signée (responsable ou caissier) pour rester auditable.",
  },
  demo: {
    strong: "Démo portfolio.",
    body: "Les données vivent dans une base SQLite locale, les e-mails et paiements sont simulés. Aucune donnée réelle de client n'est nécessaire.",
  },
  profileForm: {
    nameLabel: "Votre nom",
    emailLabel: "E-mail de connexion",
    emailHint: "L'adresse de connexion ne se change pas dans la démo.",
    merchantSection: "Votre commerce",
    merchantNameLabel: "Nom du commerce",
    merchantNameHint: "Affiché sur la carte des clients, l'affiche QR et la page d'inscription.",
    categoryLabel: "Catégorie",
    cityLabel: "Ville",
    pending: "Enregistrement…",
    submit: "Enregistrer le profil",
  },
  googleReviews: {
    title: "Avis Google",
    description:
      "Proposez à vos clients de laisser un avis sur votre fiche Google, sans API ni clé.",
  },
  googleReviewForm: {
    enabledLabel: "Afficher « Laisser un avis sur Google » sur les cartes clients",
    enabledHint:
      "Désactivé par défaut. Une seule invitation par client et par mois ; aucun avantage n'est conditionné à la note laissée.",
    urlLabel: "URL de votre fiche Google",
    urlHint:
      "Collez le lien public de votre fiche Google (https://www.google.com/maps/… ou https://g.page/…).",
    urlPlaceholder: "https://www.google.com/maps/place/…",
    pending: "Enregistrement…",
    submit: "Enregistrer les avis Google",
  },
  passwordForm: {
    currentLabel: "Mot de passe actuel",
    newLabel: "Nouveau mot de passe",
    newHint: "8 caractères minimum, avec au moins une lettre et un chiffre.",
    confirmLabel: "Confirmer le nouveau mot de passe",
    showPasswords: "Afficher les mots de passe",
    pending: "Modification…",
    submit: "Changer le mot de passe",
    securityNote: "Par sécurité, les autres appareils connectés seront déconnectés.",
  },
  categories: {
    "Café & salon de thé": "Café & salon de thé",
    "Restaurant & snack": "Restaurant & snack",
    "Boulangerie & pâtisserie": "Boulangerie & pâtisserie",
    "Épicerie fine": "Épicerie fine",
    "Beauté & coiffure": "Beauté & coiffure",
    "Mode & prêt-à-porter": "Mode & prêt-à-porter",
    "Auto & lavage": "Auto & lavage",
    "Pharmacie & parapharmacie": "Pharmacie & parapharmacie",
    "Salle de sport": "Salle de sport",
    Autre: "Autre",
  },
  cities: {
    Casablanca: "Casablanca",
    Rabat: "Rabat",
    Marrakech: "Marrakech",
    Fès: "Fès",
    Tanger: "Tanger",
    Agadir: "Agadir",
    Meknès: "Meknès",
    Oujda: "Oujda",
    Kénitra: "Kénitra",
    Tétouan: "Tétouan",
    Autre: "Autre",
  },
};

export type MerchantSettingsMessages = typeof merchantSettings;
