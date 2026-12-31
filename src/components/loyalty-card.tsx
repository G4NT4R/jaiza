/* eslint-disable @next/next/no-img-element */
import { clsx } from "clsx";
import { Check, Medal, Sparkles } from "lucide-react";
import { normalizeHex, shadeHex } from "@/lib/brand";
import { formatDateShort, initials, progressPercent, unitLabel, type ProgramMode } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import type { Tier } from "@/lib/program-rules";
import { summarizeRewards, type RewardSummary, type RewardView } from "@/lib/reward-summary";

export type StampGridTone = "on-brand" | "on-light";

/** The stamp grid: filled saffron cells for earned stamps, dashed cells for the rest. */
export function StampGrid({
  goal,
  filled,
  tone = "on-brand",
  animate = false,
  compact = false,
  locale = "fr",
}: {
  goal: number;
  filled: number;
  tone?: StampGridTone;
  animate?: boolean;
  compact?: boolean;
  locale?: Locale;
}) {
  const labels = getMessages(locale).card.loyaltyCard;
  const cells = Math.max(1, Math.min(24, goal));
  const count = Math.max(0, Math.min(cells, filled));
  return (
    <div
      className={clsx("grid", compact ? "grid-cols-4 gap-1.5" : "grid-cols-4 gap-2.5")}
      aria-label={labels.stampGridAria(count, unitLabel("stamps", count, locale), cells)}
    >
      {Array.from({ length: cells }, (_, i) => {
        const isFilled = i < count;
        return (
          <div
            key={i}
            className={clsx(
              "flex aspect-square items-center justify-center rounded-full transition",
              isFilled
                ? tone === "on-brand"
                  ? "bg-saffron text-saffron-ink shadow-[0_6px_14px_-6px_rgba(0,0,0,0.5)] ring-2 ring-white/25"
                  : "bg-mint text-white shadow-[0_6px_14px_-8px_rgba(13,92,75,0.8)] ring-2 ring-accent/15"
                : tone === "on-brand"
                  ? "border-2 border-dashed border-white/30 bg-white/5 text-white/50"
                  : "border-2 border-dashed border-line-strong/40 bg-ivory text-muted/50",
              animate && isFilled && "animate-pop",
            )}
            style={animate && isFilled ? { animationDelay: `${Math.min(i, 12) * 55}ms` } : undefined}
          >
            {isFilled ? (
              <Check size={compact ? 13 : 18} strokeWidth={3} aria-hidden />
            ) : (
              <span className={clsx("mono text-[11px] font-semibold", tone === "on-brand" ? "text-white/45" : "text-muted/50")}>
                {i + 1}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export type LoyaltyCardProps = {
  merchantName: string;
  logoUrl?: string | null;
  brandColor: string;
  tagline?: string | null;
  city?: string | null;
  mode: ProgramMode;
  creditAmount: number;
  stampGoal: number;
  balance: number;
  code?: string | null;
  /** Active rewards. Either pass `summary` or `rewards`. */
  rewards?: RewardView[];
  summary?: RewardSummary;
  memberSince?: number | null;
  className?: string;
  animate?: boolean;
  /** Small caption above the card. */
  eyebrow?: string;
  /** Interface language for labels and numbers. */
  locale?: Locale;
  /** Loyalty tier reached by the customer (hidden when omitted). */
  tier?: Tier | null;
};

/**
 * The Jaiza loyalty card: merchant brand colour, white text, saffron stamps.
 * Pure component (no hooks) so it renders on the server and inside client previews.
 */
export function LoyaltyCard({
  merchantName,
  logoUrl,
  brandColor,
  tagline,
  city,
  mode,
  creditAmount,
  stampGoal,
  balance,
  code,
  rewards,
  summary,
  memberSince,
  className,
  animate = false,
  eyebrow,
  locale = "fr",
  tier,
}: LoyaltyCardProps) {
  const messages = getMessages(locale);
  const labels = messages.card.loyaltyCard;
  const tierName = tier ? messages.common.tiers[tier] : null;
  const color = normalizeHex(brandColor || "#0D5C4B");
  const dark = shadeHex(color, 0.72);
  const progress = summary ?? summarizeRewards(balance, rewards ?? []);
  const isStamps = mode === "stamps";
  const gridFilled = Math.min(balance, stampGoal);
  const overflow = balance > stampGoal ? balance - stampGoal : 0;
  const goalCost = progress.featured ? progress.featured.cost : stampGoal;
  const percent = progress.ready ? 100 : progressPercent(balance, goalCost);

  return (
    <div
      className={clsx(
        "card-pattern relative isolate overflow-hidden rounded-[30px] p-6 text-white shadow-pop sm:p-7",
        className,
      )}
      style={{ background: `linear-gradient(138deg, ${color} 0%, ${dark} 100%)` }}
    >
      <div className="card-sheen pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div
        className="pointer-events-none absolute -top-24 -start-16 -z-10 h-56 w-56 rounded-full bg-white/5 blur-2xl"
        aria-hidden
      />

      {eyebrow ? (
        <p className="mb-4 text-[11px] font-semibold tracking-[0.2em] text-white/75 uppercase">{eyebrow}</p>
      ) : null}

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt=""
              className="h-11 w-11 shrink-0 rounded-2xl bg-white object-cover shadow-sm"
            />
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[15px] font-bold tracking-wide text-white ring-1 ring-white/25">
              {initials(merchantName)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] leading-tight font-semibold">{merchantName}</p>
            <p className="mt-0.5 truncate text-xs text-white/80">
              {tagline || city || labels.defaultSubtitle}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
          {tierName ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-saffron/60 bg-saffron/25 px-2.5 py-1 text-[10px] font-semibold text-white">
              <Medal size={11} aria-hidden />
              {tierName}
            </span>
          ) : null}
          <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase">
            {isStamps ? labels.mode.stamps : labels.mode.points}
          </span>
        </div>
      </div>

      <div className="mt-6">
        {isStamps ? (
          <>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-white/75 uppercase">
                  {labels.progressLabel}
                </p>
                <p className="mt-1 font-display text-[28px] leading-none font-semibold">
                  {balance}
                  <span className="ms-1.5 font-sans text-sm font-medium text-white/85">
                    {unitLabel("stamps", balance, locale)}
                  </span>
                </p>
              </div>
              <p className="pb-0.5 text-end text-xs leading-5 text-white/85">
                {labels.visitStamps(creditAmount, unitLabel("stamps", creditAmount, locale))}
                <br />
                {labels.casesLine(Math.min(balance, stampGoal), stampGoal, overflow)}
              </p>
            </div>
            <div className="mt-4">
              <StampGrid goal={stampGoal} filled={gridFilled} animate={animate} locale={locale} />
            </div>
          </>
        ) : (
          <>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-white/75 uppercase">
              {labels.balanceLabel}
            </p>
            <div className="mt-1 flex items-end justify-between gap-3">
              <p className="font-display text-[46px] leading-none font-semibold tracking-tight">
                {balance}
                <span className="ms-2 font-sans text-sm font-medium tracking-normal text-white/85">
                  {unitLabel("points", balance, locale)}
                </span>
              </p>
              <p className="pb-1.5 text-end text-xs leading-5 text-white/85">
                {labels.visitPoints(creditAmount)}
              </p>
            </div>
            <div className="mt-5">
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-white/15"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={labels.progressAria}
              >
                <div
                  className={clsx(
                    "h-full rounded-full bg-saffron transition-[width] duration-700 ease-[var(--ease-soft)]",
                    progress.ready && "shadow-[0_0_16px_rgba(232,163,61,0.8)]",
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-white/80">
                <span>
                  {balance} {labels.pointsShort}
                </span>
                <span>{progress.featured ? `${progress.featured.cost} ${labels.pointsShort}` : "—"}</span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-2xl bg-black/15 px-3.5 py-3 text-sm leading-5 ring-1 ring-white/10">
        {progress.ready && progress.featured ? (
          <>
            <Sparkles size={17} className="mt-0.5 shrink-0 text-saffron" aria-hidden />
            <p>
              <span className="font-semibold">{labels.rewardReadyPrefix}</span>{" "}
              {labels.rewardReadyBody(progress.featured.title)}
            </p>
          </>
        ) : progress.featured ? (
          <p>
            {labels.remainingBefore}
            <span className="font-semibold">
              {progress.remaining} {unitLabel(mode, progress.remaining, locale)}
            </span>
            {labels.remainingAfter(progress.featured.title)}
          </p>
        ) : (
          <p>{labels.noRewards}</p>
        )}
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/15 pt-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-white/70 uppercase">{labels.codeLabel}</p>
          <p className="mono mt-1 text-[22px] leading-none font-semibold tracking-[0.14em]">
            {code ?? "C-••••••"}
          </p>
        </div>
        <p className="pb-0.5 text-end text-[11px] leading-4 text-white/75">
          {memberSince
            ? labels.memberSince(formatDateShort(memberSince, undefined, locale))
            : labels.presentAtCounter}
        </p>
      </div>
    </div>
  );
}
