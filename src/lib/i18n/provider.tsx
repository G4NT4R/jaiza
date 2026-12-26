"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, LOCALE_META, type Locale } from "./config";
import { getMessages, type Dictionary } from "./messages";

type I18nContextValue = {
  locale: Locale;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
  pending: boolean;
};

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * Holds the active locale for Client Components. The source of truth is the
 * `jaiza-locale` cookie read by the root layout on the server; switching locale
 * updates the cookie, <html lang/dir> and the client tree immediately, then
 * refreshes Server Components so they re-render in the new language.
 */
export function I18nProvider({ locale: initialLocale, children }: { locale: Locale; children: ReactNode }) {
  const router = useRouter();
  // The cookie and the server-rendered prop stay in sync; this local override
  // makes the switch instant for Client Components while router.refresh()
  // re-renders Server Components in the new language.
  const [override, setOverride] = useState<Locale | null>(null);
  const locale = override ?? initialLocale;
  const [pending, startTransition] = useTransition();

  const setLocale = useCallback(
    (next: Locale) => {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
      const meta = LOCALE_META[next];
      document.documentElement.lang = meta.htmlLang;
      document.documentElement.dir = meta.dir;
      setOverride(next);
      startTransition(() => {
        router.refresh();
      });
    },
    [router],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, t: getMessages(locale), setLocale, pending }),
    [locale, setLocale, pending],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
}
