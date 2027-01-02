export const APP_NAME = "Jaiza";
export const DEFAULT_TIMEZONE = "Africa/Casablanca";
export const CURRENCY = "MAD";

/** Public legal document versions. Bump when the text changes. */
export const TERMS_VERSION = "2026-12-20";
export const PRIVACY_VERSION = "2026-12-20";

/** Free plan ceiling — the whole product story hangs on this gate. */
export const FREE_CLIENT_LIMIT = 30;
/** Active (non-revoked) cashier devices included in the free plan. */
export const FREE_CASHIER_LIMIT = 3;

/** Pro pricing in centimes (MAD). Payment is simulated in this demo. */
export const PRO_MONTHLY_CENTS = 24900;
export const PRO_ANNUAL_CENTS = 249000;

export const COOKIE_SESSION = "jaiza_session";
export const COOKIE_CASHIER = "jaiza_cashier";
export const COOKIE_LOCATION = "jaiza_location";

/** Time zones offered when creating a point of sale. */
export const TIMEZONES = [
  "Africa/Casablanca",
  "Europe/Paris",
  "Africa/Algiers",
  "Africa/Tunis",
  "UTC",
] as const;

export const CATEGORIES = [
  "Café & salon de thé",
  "Restaurant & snack",
  "Boulangerie & pâtisserie",
  "Épicerie fine",
  "Beauté & coiffure",
  "Mode & prêt-à-porter",
  "Auto & lavage",
  "Pharmacie & parapharmacie",
  "Salle de sport",
  "Autre",
] as const;

export const CITIES = [
  "Casablanca",
  "Rabat",
  "Marrakech",
  "Fès",
  "Tanger",
  "Agadir",
  "Meknès",
  "Oujda",
  "Kénitra",
  "Tétouan",
  "Autre",
] as const;

export const STAMP_GOAL_MIN = 4;
export const STAMP_GOAL_MAX = 12;
