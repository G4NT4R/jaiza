"use client";

import { Download, RefreshCw, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/provider";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "jaiza-pwa-install-dismissed";

function isPublicPage(pathname: string | null) {
  if (!pathname) return false;
  return (
    pathname === "/" ||
    pathname.startsWith("/j/") ||
    pathname.startsWith("/card/") ||
    pathname === "/conditions" ||
    pathname === "/confidentialite" ||
    pathname === "/mentions-legales"
  );
}

/**
 * Registers the service worker, offers installation on public pages (client
 * card) and surfaces a toast when a new version is waiting to take over.
 */
export function PwaManager() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [updateReady, setUpdateReady] = useState(false);
  const waitingRef = useRef<ServiceWorker | null>(null);
  const reloadingRef = useRef(false);
  const installedRef = useRef(false);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      const promptEvent = event as BeforeInstallPromptEvent;
      event.preventDefault();
      if (installedRef.current) return;
      if (window.matchMedia("(display-mode: standalone)").matches) return;
      try {
        if (window.sessionStorage.getItem(DISMISS_KEY) === "1") return;
      } catch {
        /* storage unavailable: still offer installation */
      }
      setInstallEvent(promptEvent);
    };

    const onInstalled = () => {
      installedRef.current = true;
      setInstallEvent(null);
    };

    const onControllerChange = () => {
      if (reloadingRef.current) window.location.reload();
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    let registration: ServiceWorkerRegistration | null = null;
    let disposed = false;
    let onUpdateFound: (() => void) | null = null;

    const markReady = () => {
      if (!disposed) document.documentElement.dataset.pwaReady = "true";
    };

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

      onUpdateFound = () => {
        const installing = registration?.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (disposed) return;
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            waitingRef.current = installing;
            setUpdateReady(true);
          }
        });
      };

      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          if (disposed) return;
          registration = reg;
          if (reg.waiting && navigator.serviceWorker.controller) {
            waitingRef.current = reg.waiting;
            setUpdateReady(true);
          }
          reg.addEventListener("updatefound", onUpdateFound!);
          markReady();
        })
        .catch(() => markReady());
    } else {
      markReady();
    }

    return () => {
      disposed = true;
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      }
      if (registration && onUpdateFound) registration.removeEventListener("updatefound", onUpdateFound);
    };
  }, []);

  const installApp = useCallback(async () => {
    const promptEvent = installEvent;
    if (!promptEvent) return;
    setInstallEvent(null);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") installedRef.current = true;
    } catch {
      /* Some browsers reject userChoice when the prompt is dismissed. */
    }
  }, [installEvent]);

  const dismissInstall = useCallback(() => {
    setInstallEvent(null);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* storage unavailable: hide for this page only */
    }
  }, []);

  const applyUpdate = useCallback(() => {
    const waiting = waitingRef.current;
    setUpdateReady(false);
    if (waiting) {
      reloadingRef.current = true;
      waiting.postMessage({ type: "SKIP_WAITING" });
    } else {
      window.location.reload();
    }
  }, []);

  if (updateReady) {
    const copy = t.pwa.update;
    return (
      <aside
        role="status"
        aria-live="polite"
        aria-label={copy.region}
        className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-pop animate-fade-up sm:bottom-5"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saffron-soft text-saffron-strong">
          <RefreshCw size={17} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{copy.title}</p>
          <p className="mt-0.5 text-[13px] leading-5 text-muted">{copy.body}</p>
          <div className="mt-2.5 flex items-center gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={applyUpdate}>
              {copy.action}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              aria-label={copy.close}
              onClick={() => setUpdateReady(false)}
            >
              <X size={14} aria-hidden />
            </button>
          </div>
        </div>
      </aside>
    );
  }

  if (!installEvent || !isPublicPage(pathname)) return null;
  const copy = t.pwa.install;

  return (
    <aside
      role="region"
      aria-label={copy.region}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-pop animate-fade-up sm:bottom-5"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-accent">
        <Download size={17} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{copy.title}</p>
        <p className="mt-0.5 text-[13px] leading-5 text-muted">{copy.body}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <button type="button" className="btn btn-primary btn-sm" onClick={installApp}>
            {copy.action}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={dismissInstall}>
            {copy.dismiss}
          </button>
        </div>
      </div>
      <button
        type="button"
        aria-label={copy.close}
        onClick={dismissInstall}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
      >
        <X size={15} aria-hidden />
      </button>
    </aside>
  );
}
