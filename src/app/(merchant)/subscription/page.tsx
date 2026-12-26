import { eq, sql } from "drizzle-orm";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock,
  CreditCard,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { cashierDevices, clients } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { resumeSubscriptionAction, subscribeAction } from "@/actions/subscription";
import { CancelSubscriptionForm } from "./cancel-form";
import { requireMerchant } from "@/lib/auth";
import {
  FREE_CASHIER_LIMIT,
  FREE_CLIENT_LIMIT,
  PRO_ANNUAL_CENTS,
  PRO_MONTHLY_CENTS,
} from "@/lib/constants";
import { formatDateLong, formatMAD, formatNumber } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantSubscription.meta.title };
}

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireMerchant();
  const { locale, t } = await getI18n();
  const copy = t.merchantSubscription;
  const sp = await searchParams;
  const flash = typeof sp.flash === "string" ? sp.flash : null;

  const [clientRows, deviceRows] = await Promise.all([
    db.select({ value: sql<number>`count(*)` }).from(clients).where(eq(clients.locationId, ctx.location.id)),
    db
      .select({ value: sql<number>`count(*)` })
      .from(cashierDevices)
      .where(sql`${cashierDevices.locationId} = ${ctx.location.id} and ${cashierDevices.status} <> 'revoked'`),
  ]);
  const clientCount = clientRows[0]?.value ?? 0;
  const deviceCount = deviceRows[0]?.value ?? 0;

  const sub = ctx.subscription;
  const active = ctx.isPro;
  const canceling = active && sub?.cancelAtPeriodEnd === true;
  const currentPlan = active && sub ? sub.plan : null;
  const periodEnd =
    active && sub ? formatDateLong(sub.currentPeriodEnd, ctx.location.timezone, locale) : null;
  const expired = Boolean(sub && !active && sub.status === "active");
  const monthlyEquivalent = Math.round(PRO_ANNUAL_CENTS / 12);
  const overFree = clientCount > FREE_CLIENT_LIMIT || deviceCount > FREE_CASHIER_LIMIT;

  const flashContent =
    flash === "pro-monthly" ? (
      <Alert tone="success">
        <p className="font-semibold">{copy.flash.monthlyTitle}</p>
        <p className="mt-0.5">
          {copy.flash.monthlyBody}{" "}
          <span className="font-medium">{copy.flash.simulated}</span>
        </p>
      </Alert>
    ) : flash === "pro-annual" ? (
      <Alert tone="success">
        <p className="font-semibold">{copy.flash.annualTitle}</p>
        <p className="mt-0.5">
          {copy.flash.annualBody}{" "}
          <span className="font-medium">{copy.flash.simulated}</span>
        </p>
      </Alert>
    ) : flash === "canceling" ? (
      <Alert tone="warning">
        <p className="font-semibold">{copy.flash.cancelingTitle}</p>
        <p className="mt-0.5">
          {copy.flash.cancelingBody(periodEnd ?? copy.flash.fallbackPeriodEnd)}
        </p>
      </Alert>
    ) : flash === "resumed" ? (
      <Alert tone="success">
        <p className="font-semibold">{copy.flash.resumedTitle}</p>
        <p className="mt-0.5">{copy.flash.resumedBody(periodEnd ?? copy.flash.fallbackPeriodEnd)}</p>
      </Alert>
    ) : null;

  return (
    <div>
      <PageHeader
        eyebrow={copy.header.eyebrow}
        title={copy.header.title}
        description={copy.header.description}
      />

      <div className="space-y-5">
        {flashContent}

        {!active && overFree ? (
          <Alert tone="warning">
            <p className="font-semibold">{copy.overFree.title}</p>
            <p className="mt-0.5">
              {copy.overFree.body(clientCount, FREE_CLIENT_LIMIT, FREE_CASHIER_LIMIT)}
            </p>
          </Alert>
        ) : null}

        {/* Current state */}
        <section className="card overflow-hidden">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3.5">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  active ? "bg-plum text-white" : "bg-mint-soft text-accent"
                }`}
              >
                {active ? <Sparkles size={21} aria-hidden /> : <ShieldCheck size={21} aria-hidden />}
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  {copy.current.label}
                </p>
                <h2 className="mt-0.5 font-display text-2xl leading-tight font-semibold text-ink">
                  {active
                    ? currentPlan === "annual"
                      ? copy.current.proAnnual
                      : copy.current.proMonthly
                    : copy.current.free}
                </h2>
                <p className="mt-1 text-[13px] leading-6 text-muted">
                  {active ? (
                    canceling ? (
                      <>
                        {copy.current.activeUntil}{" "}
                        <strong className="font-semibold text-ink">{periodEnd}</strong>
                        {copy.current.cancelingSuffix}
                      </>
                    ) : (
                      <>
                        {copy.current.activeUntil}{" "}
                        <strong className="font-semibold text-ink">{periodEnd}</strong>.{" "}
                        {currentPlan === "annual"
                          ? copy.current.priceAnnual(
                              formatMAD(PRO_ANNUAL_CENTS, locale),
                              formatMAD(monthlyEquivalent, locale),
                            )
                          : copy.current.priceMonthly(formatMAD(PRO_MONTHLY_CENTS, locale))}
                      </>
                    )
                  ) : expired ? (
                    copy.current.expired(
                      formatDateLong(sub!.currentPeriodEnd, ctx.location.timezone, locale),
                    )
                  ) : (
                    copy.current.freeUsage(
                      clientCount,
                      FREE_CLIENT_LIMIT,
                      deviceCount,
                      FREE_CASHIER_LIMIT,
                    )
                  )}
                </p>
              </div>
            </div>

            {active && !canceling ? (
              <CancelSubscriptionForm />
            ) : active && canceling ? (
              <form action={resumeSubscriptionAction} className="shrink-0">
                <SubmitButton
                  variant="secondary"
                  size="sm"
                  pendingText={copy.current.resumePending}
                  icon={<RotateCcw size={15} aria-hidden />}
                >
                  {copy.current.resume}
                </SubmitButton>
              </form>
            ) : null}
          </div>

          {!active ? (
            <div className="border-t border-line bg-ivory/60 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted">
                <span className="flex items-center gap-2">
                  <Users size={15} className="text-accent" aria-hidden />
                  <strong className="font-semibold text-ink">{clientCount}</strong> / {FREE_CLIENT_LIMIT}{" "}
                  {copy.usage.clients}
                </span>
                <span className="flex items-center gap-2">
                  <CreditCard size={15} className="text-accent" aria-hidden />
                  <strong className="font-semibold text-ink">{deviceCount}</strong> / {FREE_CASHIER_LIMIT}{" "}
                  {copy.usage.cashiers}
                </span>
                <Link href="/clients" className="link ms-auto inline-flex items-center gap-1">
                  {copy.usage.viewClients}
                  <ArrowRight size={14} className="rtl:-scale-x-100" aria-hidden />
                </Link>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden>
                <div
                  className={`h-full rounded-full ${clientCount >= FREE_CLIENT_LIMIT ? "bg-danger" : "bg-mint"}`}
                  style={{ width: `${Math.min(100, Math.round((clientCount / FREE_CLIENT_LIMIT) * 100))}%` }}
                />
              </div>
            </div>
          ) : null}
        </section>

        {/* Plans */}
        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          {/* Free */}
          <section className="card flex flex-col p-6">
            <p className="eyebrow">{copy.plans.free.eyebrow}</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">
              {copy.plans.free.name}
            </h2>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[2.6rem] leading-none font-semibold tracking-tight text-ink">0</span>
              <span className="text-sm font-medium text-muted">MAD</span>
              <span className="text-[13px] text-muted">{copy.plans.free.per}</span>
            </p>
            <p className="mt-3 text-[13px] leading-6 text-muted">
              {copy.plans.free.description}
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[13px] leading-5 text-ink">
              {copy.features.free.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.6} aria-hidden />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {!active ? (
                <span className="btn btn-secondary w-full pointer-events-none opacity-70" aria-current="true">
                  <Check size={16} aria-hidden />
                  {copy.actions.currentPlan}
                </span>
              ) : (
                <p className="rounded-2xl bg-ivory px-4 py-3 text-center text-[12px] leading-5 text-muted ring-1 ring-line">
                  {canceling ? copy.plans.free.willReturn : copy.plans.free.cancelHint}
                </p>
              )}
            </div>
          </section>

          {/* Monthly */}
          <section className="card flex flex-col border-accent/30 p-6 ring-1 ring-accent/10">
            <p className="eyebrow text-accent">{copy.plans.monthly.eyebrow}</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">
              {copy.plans.monthly.name}
            </h2>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[2.6rem] leading-none font-semibold tracking-tight text-ink">
                {formatNumber(PRO_MONTHLY_CENTS / 100, locale)}
              </span>
              <span className="text-sm font-medium text-muted">MAD</span>
              <span className="text-[13px] text-muted">{copy.plans.monthly.per}</span>
            </p>
            <p className="mt-3 text-[13px] leading-6 text-muted">
              {copy.plans.monthly.description}
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[13px] leading-5 text-ink">
              {copy.features.pro.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.6} aria-hidden />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {active && currentPlan === "monthly" ? (
                <span className="btn btn-secondary w-full pointer-events-none opacity-70" aria-current="true">
                  <Check size={16} aria-hidden />
                  {copy.actions.currentPlan}
                </span>
              ) : (
                <form action={subscribeAction}>
                  <input type="hidden" name="plan" value="monthly" />
                  <SubmitButton
                    className="w-full"
                    pendingText={copy.actions.activating}
                    icon={<Sparkles size={16} aria-hidden />}
                  >
                    {active ? copy.plans.monthly.switchTo : copy.plans.monthly.activate}
                  </SubmitButton>
                </form>
              )}
            </div>
          </section>

          {/* Annual */}
          <section className="relative flex flex-col overflow-hidden rounded-3xl bg-plum p-6 text-white shadow-pop">
            <span className="absolute top-5 end-5 rounded-full bg-saffron px-2.5 py-1 text-[11px] font-bold text-saffron-ink">
              {copy.plans.annual.badge}
            </span>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">
              {copy.plans.annual.eyebrow}
            </p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold">
              {copy.plans.annual.name}
            </h2>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[2.6rem] leading-none font-semibold tracking-tight">
                {formatNumber(PRO_ANNUAL_CENTS / 100, locale)}
              </span>
              <span className="text-sm font-medium text-white/80">MAD</span>
              <span className="text-[13px] text-white/70">{copy.plans.annual.per}</span>
            </p>
            <p className="mt-3 text-[13px] leading-6 text-white/80">
              {copy.plans.annual.equivalent(formatMAD(monthlyEquivalent, locale))}
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[13px] leading-5">
              {copy.features.pro.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-saffron" strokeWidth={2.8} aria-hidden />
                  <span className="text-white/95">{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {active && currentPlan === "annual" ? (
                <span className="btn btn-on-brand w-full pointer-events-none opacity-80" aria-current="true">
                  <Check size={16} aria-hidden />
                  {copy.actions.currentPlan}
                </span>
              ) : (
                <form action={subscribeAction}>
                  <input type="hidden" name="plan" value="annual" />
                  <SubmitButton
                    variant="saffron"
                    className="w-full"
                    pendingText={copy.actions.activating}
                    icon={<Sparkles size={16} aria-hidden />}
                  >
                    {active ? copy.plans.annual.switchTo : copy.plans.annual.activate}
                  </SubmitButton>
                </form>
              )}
            </div>
          </section>
        </div>

        {/* Simulated billing disclosure */}
        <section className="card p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Info size={16} className="text-saffron-strong" aria-hidden />
                {copy.demo.title}
              </h2>
              <p className="mt-2 text-[13px] leading-6 text-muted">
                {copy.demo.introBefore}{" "}
                <strong className="font-semibold text-ink">{copy.demo.introStrong}</strong>
                {copy.demo.introAfter}
              </p>
              <p className="mt-2 text-[13px] leading-6 text-muted">{copy.demo.production}</p>
            </div>
            <dl className="grid shrink-0 gap-3 text-[13px] sm:grid-cols-2 lg:w-[340px] lg:grid-cols-1">
              <div className="flex items-start gap-2.5 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
                <Clock size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                <div>
                  <dt className="font-semibold text-ink">{copy.demo.noCommitmentTitle}</dt>
                  <dd className="text-[12px] leading-5 text-muted">{copy.demo.noCommitmentBody}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
                <CalendarCheck size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                <div>
                  <dt className="font-semibold text-ink">{copy.demo.dataTitle}</dt>
                  <dd className="text-[12px] leading-5 text-muted">{copy.demo.dataBody}</dd>
                </div>
              </div>
            </dl>
          </div>
        </section>

        <p className="flex items-start gap-2 text-[12px] leading-5 text-muted">
          <X size={14} className="mt-0.5 shrink-0 text-muted" aria-hidden />
          <span>{copy.footerNote}</span>
        </p>
      </div>
    </div>
  );
}
