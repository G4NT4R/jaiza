"use client";

import { clsx } from "clsx";
import { Check } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { LOCALE_META, LOCALES, type Locale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";

/**
 * Compact language menu (FR / AR / EN) for headers. The active locale comes
 * from the `jaiza-locale` cookie, so the server and the client agree on first paint.
 */
export function LanguageToggle({
  tone = "default",
  className,
}: {
  tone?: "default" | "on-brand";
  className?: string;
}) {
  const { locale, t, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function choose(next: Locale) {
    if (next !== locale) setLocale(next);
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <div ref={rootRef} className={clsx("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        data-locale-toggle=""
        onClick={() => setOpen((value) => !value)}
        aria-label={t.common.language.label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title={`${t.common.language.title} : ${LOCALE_META[locale].label}`}
        className={clsx(
          "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border text-[11px] font-bold tracking-wide transition",
          tone === "on-brand"
            ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
            : "border-line bg-surface/70 text-muted hover:bg-ink/5 hover:text-ink",
        )}
      >
        <span aria-hidden>{LOCALE_META[locale].short}</span>
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={t.common.language.pickerLabel}
          className="absolute end-0 top-full z-50 mt-2 w-44 animate-fade-in rounded-2xl border border-line bg-surface p-1.5 shadow-pop"
        >
          {LOCALES.map((code) => {
            const meta = LOCALE_META[code];
            const active = code === locale;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(code)}
                className={clsx(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-start text-[13px] font-medium transition",
                  active ? "bg-mint-soft text-accent" : "text-ink hover:bg-ivory",
                )}
              >
                <span className="w-5 text-[11px] font-bold tracking-wide text-muted" aria-hidden>
                  {meta.short}
                </span>
                <span className="flex-1" lang={meta.htmlLang}>
                  {meta.label}
                </span>
                {active ? <Check size={14} aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** Inline three-option picker for the settings page. */
export function LanguagePicker() {
  const { locale, t, setLocale, pending } = useI18n();

  return (
    <div
      role="radiogroup"
      aria-label={t.common.language.pickerLabel}
      aria-busy={pending || undefined}
      data-locale-picker=""
      className="grid grid-cols-3 gap-2"
    >
      {LOCALES.map((code) => {
        const meta = LOCALE_META[code];
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setLocale(code)}
            lang={meta.htmlLang}
            className={clsx(
              "flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-[13px] font-medium transition",
              active
                ? "border-accent bg-mint-soft text-accent"
                : "border-line bg-ivory text-muted hover:border-accent/40 hover:text-ink",
            )}
          >
            <span
              className={clsx(
                "flex h-7 w-10 items-center justify-center rounded-full bg-surface text-[11px] font-bold tracking-[0.08em] ring-1",
                active ? "text-accent ring-accent/25" : "text-muted ring-line",
              )}
              aria-hidden
            >
              {meta.short}
            </span>
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
