import type { Locale } from "../config";
import { ar } from "./ar";
import { en } from "./en";
import { fr } from "./fr";

/** Shape of every locale's dictionary, derived from the French source of truth. */
export type Dictionary = typeof fr;

const MESSAGES: Record<Locale, Dictionary> = { fr, ar, en };

export function getMessages(locale: Locale): Dictionary {
  return MESSAGES[locale];
}
