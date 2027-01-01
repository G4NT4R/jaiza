"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";

type CountUpProps = {
  value: number;
  locale: Locale;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
  testId?: string;
};

function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3);
}

/**
 * Animated figure: starts counting when scrolled into view, animates smoothly between
 * values when they change, and honours `prefers-reduced-motion` (shows the final value
 * straight away). The server renders the final value so the page reads correctly without JS.
 */
export function CountUp({
  value,
  locale,
  prefix = "",
  suffix = "",
  durationMs = 900,
  className,
  testId,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shownRef = useRef(value);
  const startedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const [display, setDisplay] = useState(value);
  const [state, setState] = useState<"idle" | "running" | "done">("idle");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      startedRef.current = true;
      shownRef.current = value;
      // Defer the state update to the next frame so the effect never triggers a
      // synchronous re-render; the final figure still appears immediately.
      const frame = requestAnimationFrame(() => {
        setDisplay(value);
        setState("done");
      });
      return () => cancelAnimationFrame(frame);
    }

    const animate = (from: number) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      const delta = value - from;
      if (delta === 0) {
        shownRef.current = value;
        setDisplay(value);
        setState("done");
        return;
      }
      const startedAt = performance.now();
      setState("running");
      const tick = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / durationMs);
        const next = from + delta * easeOutCubic(progress);
        shownRef.current = next;
        setDisplay(next);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          shownRef.current = value;
          setDisplay(value);
          setState("done");
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    if (startedRef.current) {
      animate(shownRef.current);
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !startedRef.current) {
          startedRef.current = true;
          animate(0);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, durationMs]);

  const formatted = `${prefix}${formatNumber(Math.round(display), locale)}${suffix}`;
  const finalText = `${prefix}${formatNumber(value, locale)}${suffix}`;

  return (
    <span ref={ref} className={className}>
      <span
        aria-hidden="true"
        className="tabular"
        data-testid={testId}
        data-countup-state={state}
        data-value={value}
      >
        {formatted}
      </span>
      <span className="sr-only">{finalText}</span>
    </span>
  );
}
