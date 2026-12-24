"use client";

import { clsx } from "clsx";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  THEME_COLORS,
  THEME_EVENT,
  THEME_STORAGE_KEY,
  isThemeMode,
  type ThemeMode,
} from "@/lib/theme";

const OPTIONS: { mode: ThemeMode; label: string; icon: typeof Sun }[] = [
  { mode: "light", label: "Clair", icon: Sun },
  { mode: "dark", label: "Sombre", icon: Moon },
  { mode: "system", label: "Système", icon: Monitor },
];

const MODE_LABEL: Record<ThemeMode, string> = {
  light: "Clair",
  dark: "Sombre",
  system: "Système",
};

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function readStoredMode(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

/** Applies the mode to <html>, updates the browser chrome and notifies the other toggles. */
function applyTheme(mode: ThemeMode, persist: boolean) {
  const dark = mode === "dark" || (mode === "system" && systemPrefersDark());
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.themeMode = mode;
  root.style.colorScheme = dark ? "dark" : "light";
  const head = document.head || document.documentElement;
  let meta = head.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    head.appendChild(meta);
  }
  meta.setAttribute("content", dark ? THEME_COLORS.dark : THEME_COLORS.light);
  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      /* private mode / storage disabled: the theme still applies for this page */
    }
  }
  window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT, { detail: mode }));
}

function readCurrentMode(): ThemeMode {
  const attr = document.documentElement.dataset.themeMode;
  return isThemeMode(attr) ? attr : readStoredMode();
}

function subscribeTheme(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemChange = () => {
    if (readCurrentMode() === "system") applyTheme("system", false);
    onChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    const next = isThemeMode(event.newValue) ? event.newValue : "system";
    applyTheme(next, false);
    onChange();
  };
  const onThemeEvent = () => onChange();

  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, onThemeEvent);
  return () => {
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, onThemeEvent);
  };
}

function getServerMode(): ThemeMode {
  return "system";
}

const subscribeNoop = () => () => {};
const getHydrated = () => true;
const getServerHydrated = () => false;

/** Shared state for every theme control on the page (header menu, settings picker…). */
function useThemeMode() {
  // The DOM is the source of truth: the inline head script writes data-theme-mode
  // before paint, and every control re-reads it through this external store.
  const mode = useSyncExternalStore(subscribeTheme, readCurrentMode, getServerMode);
  const hydrated = useSyncExternalStore(subscribeNoop, getHydrated, getServerHydrated);
  const select = useCallback((next: ThemeMode) => applyTheme(next, true), []);
  return { mode, hydrated, select };
}

/**
 * Compact three-way theme switch (Clair / Sombre / Système) for headers.
 * The preference is stored in localStorage under "jaiza-theme" and applied
 * before paint by the inline script in the root layout.
 */
export function ThemeToggle({
  tone = "default",
  className,
}: {
  tone?: "default" | "on-brand";
  className?: string;
}) {
  const { mode, hydrated, select } = useThemeMode();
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

  function choose(next: ThemeMode) {
    select(next);
    setOpen(false);
    buttonRef.current?.focus();
  }

  const current = mode;
  const CurrentIcon = OPTIONS.find((option) => option.mode === current)?.icon ?? Monitor;

  return (
    <div ref={rootRef} className={clsx("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        data-theme-toggle=""
        data-ready={hydrated ? "true" : "false"}
        onClick={() => setOpen((value) => !value)}
        aria-label="Thème d'affichage"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title={`Thème : ${MODE_LABEL[current]}`}
        className={clsx(
          "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition",
          tone === "on-brand"
            ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
            : "border-line bg-surface/70 text-muted hover:bg-ink/5 hover:text-ink",
        )}
      >
        <CurrentIcon size={17} aria-hidden />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label="Thème d'affichage"
          className="absolute top-full right-0 z-50 mt-2 w-44 animate-fade-in rounded-2xl border border-line bg-surface p-1.5 shadow-pop"
        >
          {OPTIONS.map((option) => {
            const active = current === option.mode;
            const Icon = option.icon;
            return (
              <button
                key={option.mode}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(option.mode)}
                className={clsx(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition",
                  active ? "bg-mint-soft text-accent" : "text-ink hover:bg-ivory",
                )}
              >
                <Icon size={15} aria-hidden />
                <span className="flex-1">{option.label}</span>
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
export function ThemePicker() {
  const { mode, hydrated, select } = useThemeMode();
  const current = mode;

  return (
    <div
      role="radiogroup"
      aria-label="Thème d'affichage"
      data-theme-picker=""
      data-ready={hydrated ? "true" : "false"}
      className="grid grid-cols-3 gap-2"
    >
      {OPTIONS.map((option) => {
        const active = current === option.mode;
        const Icon = option.icon;
        return (
          <button
            key={option.mode}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => select(option.mode)}
            className={clsx(
              "flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-[13px] font-medium transition",
              active
                ? "border-accent bg-mint-soft text-accent"
                : "border-line bg-ivory text-muted hover:border-accent/40 hover:text-ink",
            )}
          >
            <Icon size={17} aria-hidden />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
