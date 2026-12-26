"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/provider";

/**
 * Keeps the client card fresh: the cashier credits a visit on their terminal,
 * and this page re-renders the server snapshot every few seconds (or as soon as
 * the tab becomes visible again). No websocket needed for a counter demo.
 */
export function AutoRefresh({ intervalMs = 12_000 }: { intervalMs?: number }) {
  const router = useRouter();
  const { t } = useI18n();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => router.refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refresh();
        setTick((t) => t + 1);
      }
    }, intervalMs);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [router, intervalMs]);

  return (
    <span
      className="inline-flex items-center gap-2 text-[12px] text-muted"
      title={t.common.autoRefresh.title(Math.round(intervalMs / 1000))}
    >
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
      </span>
      {t.common.autoRefresh.label}
      {tick > 0 ? " ✓" : ""}
    </span>
  );
}
