import {
  ArrowLeft,
  Cake,
  CalendarDays,
  Clock,
  Gift,
  Medal,
  PlusCircle,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LoyaltyCard } from "@/components/loyalty-card";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { formatDateLong, formatDateTime, formatRelative, monthName, unitLabel } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { nowMs } from "@/lib/time";
import { getClientDetail } from "@/lib/loyalty";
import { AdjustForm } from "./adjust-form";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const { t } = await getI18n();
  return { title: t.merchantClients.meta.detailTitle(code.toUpperCase()) };
}

export default async function ClientDetailPage({ params }: Props) {
  const ctx = await requireMerchant();
  const { code } = await params;
  const { locale, t } = await getI18n();
  const copy = t.merchantClients.detail;

  let detail: Awaited<ReturnType<typeof getClientDetail>>;
  try {
    detail = await getClientDetail(ctx.location.id, code);
  } catch (error) {
    if (error instanceof AppError && error.code === "client_not_found") notFound();
    throw error;
  }

  const { snapshot, history } = detail;
  const now = nowMs();
  const mode = ctx.program.mode;
  const featured = snapshot.summary.featured;
  const ready = snapshot.summary.ready;
  const redeemed = history.filter((tx) => tx.type === "redeem").length;

  return (
    <div>
      <Link
        href="/clients"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft size={15} className="rtl:-scale-x-100" aria-hidden />
        {copy.backToClients}
      </Link>

      <PageHeader
        eyebrow={copy.eyebrow}
        title={
          <span className="mono tracking-[0.06em]">
            {copy.cardTitle(snapshot.code)}
          </span>
        }
        description={
          <>
            {copy.joinedOn(formatDateLong(snapshot.createdAt, ctx.location.timezone, locale))} ·{" "}
            {snapshot.lastVisitAt
              ? copy.lastVisitRelative(
                  formatRelative(snapshot.lastVisitAt, now, ctx.location.timezone, locale),
                )
              : copy.noVisitYet}
            .
          </>
        }
        actions={
          <Link href="/scan" className="btn btn-primary btn-sm">
            <ScanLine size={15} aria-hidden />
            {copy.scanCard}
          </Link>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)]">
        {/* Left column: card + facts */}
        <div className="space-y-5">
          <div className="mx-auto w-full max-w-[460px]">
            <LoyaltyCard
              locale={locale}
              merchantName={ctx.merchant.name}
              logoUrl={ctx.merchant.logoUrl}
              brandColor={ctx.merchant.brandColor}
              tagline={ctx.merchant.tagline}
              city={ctx.merchant.city}
              mode={mode}
              creditAmount={ctx.program.creditAmount}
              stampGoal={ctx.program.stampGoal}
              balance={snapshot.balance}
              code={snapshot.code}
              summary={snapshot.summary}
              memberSince={snapshot.createdAt}
              eyebrow={copy.cardViewEyebrow}
              tier={snapshot.tier}
            />
          </div>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <UserRound size={16} className="text-muted" aria-hidden />
              {copy.infoTitle}
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              <div>
                <dt className="text-[12px] text-muted">{copy.codeLabel}</dt>
                <dd className="mono mt-0.5 font-semibold tracking-[0.08em] text-ink">{snapshot.code}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted">{copy.balanceLabel}</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {snapshot.balance} {unitLabel(mode, snapshot.balance, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted">{copy.visitsLabel}</dt>
                <dd className="mt-0.5 font-semibold text-ink">{snapshot.visitsCount}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted">{copy.rewardsGivenLabel}</dt>
                <dd className="mt-0.5 font-semibold text-ink">{redeemed}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                  <Medal size={12} aria-hidden />
                  {copy.tierLabel}
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {t.common.tiers[snapshot.tier]}
                  <span className="block text-[12px] font-normal text-muted">
                    {snapshot.nextTier
                      ? copy.tierNext(
                          t.common.tiers[snapshot.nextTier.tier],
                          snapshot.nextTier.remaining,
                        )
                      : copy.tierTop}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                  <Cake size={12} aria-hidden />
                  {copy.birthdayLabel}
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {snapshot.birthdayMonth && snapshot.birthdayDay
                    ? `${snapshot.birthdayDay} ${monthName(snapshot.birthdayMonth, locale)}`
                    : copy.birthdayNone}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                  <CalendarDays size={12} aria-hidden />
                  {copy.joinedLabel}
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {formatDateLong(snapshot.createdAt, ctx.location.timezone, locale)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                  <Clock size={12} aria-hidden />
                  {copy.lastVisitLabel}
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {snapshot.lastVisitAt
                    ? formatDateTime(snapshot.lastVisitAt, ctx.location.timezone, locale)
                    : copy.never}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl bg-ivory p-4 ring-1 ring-line">
              {ready && featured ? (
                <p className="flex items-start gap-2.5 text-[13px] leading-6 text-ink">
                  <Sparkles size={16} className="mt-0.5 shrink-0 text-saffron-strong" aria-hidden />
                  <span>
                    <span className="font-semibold">{copy.rewardReadyLabel}</span>{" "}
                    {copy.rewardReadyBody(
                      featured.title,
                      featured.cost,
                      unitLabel(mode, featured.cost, locale),
                    )}
                  </span>
                </p>
              ) : featured ? (
                <p className="flex items-start gap-2.5 text-[13px] leading-6 text-ink">
                  <Gift size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <span>
                    {copy.stillNeededPrefix}{" "}
                    <span className="font-semibold">{snapshot.summary.remaining}</span>{" "}
                    {copy.stillNeededSuffix(
                      unitLabel(mode, snapshot.summary.remaining, locale),
                      featured.title,
                      featured.cost,
                      unitLabel(mode, featured.cost, locale),
                    )}
                  </span>
                </p>
              ) : (
                <p className="text-[13px] leading-6 text-muted">{copy.noActiveReward}</p>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-muted">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <span>{copy.privacyNote}</span>
            </p>
          </section>
        </div>

        {/* Right column: adjustment + history */}
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-plum-soft text-plum-ink">
                <SlidersHorizontal size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">{copy.adjustTitle}</h2>
                <p className="mt-1 text-[13px] leading-6 text-muted">{copy.adjustBody}</p>
              </div>
            </div>
            <div className="mt-5">
              <AdjustForm
                code={snapshot.code}
                mode={mode}
                creditAmount={ctx.program.creditAmount}
                currentBalance={snapshot.balance}
              />
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <p className="eyebrow">{copy.historyEyebrow}</p>
                <h2 className="mt-0.5 font-display text-xl leading-tight font-semibold text-ink">
                  {copy.historyTitle}
                </h2>
              </div>
              <span className="badge badge-neutral">{copy.operationsCount(history.length)}</span>
            </div>

            {history.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-semibold text-ink">{copy.historyEmptyTitle}</p>
                <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-muted">
                  {copy.historyEmptyBody}
                </p>
              </div>
            ) : (
              <ul className="max-h-[560px] divide-y divide-line overflow-y-auto">
                {history.map((tx) => {
                  const meta =
                    tx.type === "credit"
                      ? { icon: PlusCircle, tint: "bg-mint-soft text-accent", label: copy.txCredit }
                      : tx.type === "redeem"
                        ? { icon: Gift, tint: "bg-saffron-soft text-saffron-strong", label: copy.txRedeem }
                        : { icon: SlidersHorizontal, tint: "bg-plum-soft text-plum-ink", label: copy.txAdjust };
                  const Icon = meta.icon;
                  return (
                    <li key={tx.id} className="flex items-start gap-3.5 px-5 py-3.5">
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tint}`}>
                        <Icon size={17} aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">
                          {tx.note ?? meta.label}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-5 text-muted">
                          {meta.label} · {formatDateTime(tx.createdAt, ctx.location.timezone, locale)} ·{" "}
                          {tx.actorType === "cashier" ? copy.actorCashier : copy.actorOwner}
                        </p>
                      </div>
                      <div className="shrink-0 text-end">
                        <p className={`text-sm font-semibold tabular-nums ${tx.amount > 0 ? "text-success" : "text-ink"}`}>
                          {tx.amount > 0 ? "+" : "−"}
                          {Math.abs(tx.amount)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">{copy.balanceAfter(tx.balanceAfter)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
