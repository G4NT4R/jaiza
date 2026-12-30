import type { MerchantSettingsMessages } from "../fr/merchant-settings";

export const merchantSettings: MerchantSettingsMessages = {
  meta: {
    title: "Settings",
  },
  header: {
    eyebrow: "Team & account",
    title: "Settings",
    description:
      "Your profile, your business and your account security. Loyalty programme settings are under “Programme rules” and “Card identity”.",
  },
  appearance: {
    title: "Appearance",
    description: "Choose the light theme, dark theme, or match your device.",
    note: "Your preference is saved on this device and applies to the whole merchant space, including the cashier terminal.",
  },
  profile: {
    title: "Profile & business",
    description: "What your clients and your team see.",
  },
  password: {
    title: "Password",
    description: "Change it regularly, especially on a shared device.",
  },
  overview: {
    eyebrow: "Your space",
    title: "At a glance",
    merchant: "Business",
    location: "Point of sale",
    city: "City",
    role: "Role",
    roleOwner: "Owner",
    roleStaff: "Team",
    memberSince: "Member since",
    viewPublicPage: "View my sign-up page",
  },
  data: {
    title: "Your client data",
    email: "Client emails are encrypted (AES-256-GCM) and never displayed in your space.",
    export: "The CSV export only contains the card code, balance, number of visits and dates.",
    audit: "Every operation is timestamped and signed (owner or cashier) to remain auditable.",
  },
  demo: {
    strong: "Portfolio demo.",
    body: "Data lives in a local SQLite database; emails and payments are simulated. No real client data is needed.",
  },
  profileForm: {
    nameLabel: "Your name",
    emailLabel: "Login email",
    emailHint: "The login address cannot be changed in the demo.",
    merchantSection: "Your business",
    merchantNameLabel: "Business name",
    merchantNameHint: "Shown on clients' cards, the QR poster and the sign-up page.",
    categoryLabel: "Category",
    cityLabel: "City",
    pending: "Saving…",
    submit: "Save profile",
  },
  googleReviews: {
    title: "Google reviews",
    description:
      "Invite your clients to leave a review on your Google listing, with no API or key.",
  },
  googleReviewForm: {
    enabledLabel: "Show “Leave a Google review” on client cards",
    enabledHint:
      "Off by default. One invitation per client per month; no reward is tied to the rating left.",
    urlLabel: "Your Google listing URL",
    urlHint:
      "Paste the public link to your Google listing (https://www.google.com/maps/… or https://g.page/…).",
    urlPlaceholder: "https://www.google.com/maps/place/…",
    pending: "Saving…",
    submit: "Save Google reviews",
  },
  passwordForm: {
    currentLabel: "Current password",
    newLabel: "New password",
    newHint: "At least 8 characters, including at least one letter and one number.",
    confirmLabel: "Confirm new password",
    showPasswords: "Show passwords",
    pending: "Updating…",
    submit: "Change password",
    securityNote: "For security, other signed-in devices will be signed out.",
  },
  categories: {
    "Café & salon de thé": "Coffee shop & tea room",
    "Restaurant & snack": "Restaurant & snack bar",
    "Boulangerie & pâtisserie": "Bakery & pastry shop",
    "Épicerie fine": "Fine grocery",
    "Beauté & coiffure": "Beauty & hairdressing",
    "Mode & prêt-à-porter": "Fashion & ready-to-wear",
    "Auto & lavage": "Car wash & detailing",
    "Pharmacie & parapharmacie": "Pharmacy & parapharmacy",
    "Salle de sport": "Gym",
    Autre: "Other",
  },
  cities: {
    Casablanca: "Casablanca",
    Rabat: "Rabat",
    Marrakech: "Marrakech",
    Fès: "Fez",
    Tanger: "Tangier",
    Agadir: "Agadir",
    Meknès: "Meknes",
    Oujda: "Oujda",
    Kénitra: "Kenitra",
    Tétouan: "Tetouan",
    Autre: "Other",
  },
};
