import {
  ArrowRight,
  ArrowUpRight,
  Gift,
  PlusCircle,
  QrCode,
  Repeat,
  ScanLine,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { requireMerchant } from "@/lib/auth";
import { FREE_CLIENT_LIMIT } from "@/lib/constants";
import { dayLabel, formatNumber, formatRelative, greeting, progressPercent, unitLabel } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/messages";
import { getI18n } from "@/lib/i18n/server";
import { getDashboardData, listActiveRewards } from "@/lib/loyalty";
import { nowMs } from "@/lib/time";

const INTL_LOCALE: Record<Locale, string> = {
  fr: "fr-FR",
  ar: "ar-MA",
  en: "en-GB",
};

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantDashboard.meta.title };
}

function VisitsChart({
  data,
  locale,
  copy,
}: {
  data: { key: string; label: string; count: number }[];
  locale: Locale;
  copy: Dictionary["merchantDashboard"]["visitsChart"];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const peak = Math.max(...data.map((d) => d.count));

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-muted">{copy.title}</p>
          <p className="mt-1 font-display text-3xl leading-none font-semibold text-ink">
            {total}
            <span className="ms-1.5 font-sans text-[13px] font-medium text-muted">
              {copy.visits(total)}
            </span>
          </p>
        </div>
        <span className="badge badge-mint">{copy.peak(peak)}</span>
      </div>

      <div className="mt-6 flex h-44 items-end gap-1 sm:gap-2" role="img" aria-label={copy.ariaLabel(total)}>
        {data.map((day, i) => {
          const height = day.count === 0 ? 3 : Math.max(8, Math.round((day.count / max) * 100));
          const isToday = i === data.length - 1;
          const [year, month, dayOfMonth] = day.key.split("-").map(Number);
          const label = dayLabel(Date.UTC(year, month - 1, dayOfMonth, 12), "UTC", locale);
          const dayNumber = formatNumber(dayOfMonth, locale);
          return (
            <div key={day.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span
                className={`text-[10px] font-semibold tabular-nums transition ${
                  day.count > 0 ? "text-muted group-hover:text-ink" : "text-transparent"
                }`}
              >
                {day.count}
              </span>
              <div
                className={`w-full max-w-[26px] rounded-t-lg transition-[height] duration-500 ${
                  isToday
                    ? "bg-saffron shadow-[0_8px_18px_-8px_rgba(232,163,61,0.9)]"
                    : day.count > 0
                      ? "bg-mint/80 group-hover:bg-mint"
                      : "bg-line"
                }`}
                style={{ height: `${height}%` }}
                title={copy.barTitle(label, day.count)}
              />
              <span
                className={`h-4 text-[10px] leading-4 whitespace-nowrap ${
                  isToday ? "font-semibold text-ink" : "text-muted"
                } ${i % 2 === 0 || isToday ? "opacity-100" : "opacity-0 sm:opacity-100"}`}
              >
                {isToday ? copy.today : dayNumber}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[12px] leading-5 text-muted">{copy.description}</p>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: typeof Users;
  tint: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tint}`}>
          <Icon size={18} aria-hidden />
        </span>
      </div>
      <p className="mt-3 font-display text-[2.1rem] leading-none font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-2 text-[12px] leading-5 text-muted">{sub}</p>
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireMerchant();
  const sp = await searchParams;
  const { locale, t } = await getI18n();
  const copy = t.merchantDashboard;
  const activeRewards = await listActiveRewards(ctx.location.id);
  const data = await getDashboardData(ctx.location, activeRewards);

  const firstName = ctx.user.name.split(" ")[0];
  const today = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: ctx.location.timezone,
  }).format(new Date());
  const isStamps = ctx.program.mode === "stamps";
  const cheapest = activeRewards[0] ?? null;
  const remaining = Math.max(0, FREE_CLIENT_LIMIT - data.totalClients);
  const usage = progressPercent(data.totalClients, FREE_CLIENT_LIMIT);
  const now = nowMs();

  return (
    <div>
      <PageHeader
        eyebrow={today}
        title={`${greeting(ctx.location.timezone, undefined, locale)}, ${firstName}.`}
        description={isStamps ? copy.header.stampsDescription : copy.header.pointsDescription}
        actions={
          <>
            <Link href="/qr" className="btn btn-secondary btn-sm">
              <QrCode size={15} aria-hidden />
              {copy.header.showQr}
            </Link>
            <Link href="/scan" className="btn btn-primary btn-sm">
              <ScanLine size={15} aria-hidden />
              {copy.header.scanCard}
            </Link>
          </>
        }
      />

      {sp.welcome === "1" ? (
        <div className="mb-6">
          <Alert tone="success">
            <p className="font-semibold">{copy.welcome.title}</p>
            <p className="mt-0.5">
              {copy.welcome.body}{" "}
              <Link href="/qr" className="font-semibold underline underline-offset-2">
                {copy.welcome.openPoster}
              </Link>
            </p>
          </Alert>
        </div>
      ) : null}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={copy.kpis.clients.label}
          value={data.totalClients}
          sub={copy.kpis.clients.sub(data.newClients30d)}
          icon={Users}
          tint="bg-mint-soft text-accent"
        />
        <KpiCard
          label={copy.kpis.visits.label}
          value={data.visits30d}
          sub={copy.kpis.visits.sub(data.rewardsGiven)}
          icon={ScanLine}
          tint="bg-saffron-soft text-saffron-strong"
        />
        <KpiCard
          label={copy.kpis.returnRate.label}
          value={`${data.returnRate}%`}
          sub={copy.kpis.returnRate.sub(data.returningClients)}
          icon={Repeat}
          tint="bg-plum-soft text-plum-ink"
        />
        <KpiCard
          label={copy.kpis.ready.label}
          value={data.readyCount}
          sub={
            cheapest
              ? copy.kpis.ready.subWithReward(
                  cheapest.cost,
                  unitLabel(
                    ctx.program.mode,
                    locale === "fr" ? undefined : cheapest.cost,
                    locale,
                  ),
                )
              : copy.kpis.ready.subWithoutReward
          }
          icon={Gift}
          tint="bg-success-soft text-success"
        />
      </div>

      {/* Chart + side cards */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
        <section className="card p-5 sm:p-6">
          <VisitsChart data={data.visitsChart} locale={locale} copy={copy.visitsChart} />
        </section>

        <div className="space-y-5">
          {/* Ready clients */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">{copy.readyClients.eyebrow}</p>
                <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                  {copy.readyClients.title}
                </h2>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-saffron-soft text-saffron-strong">
                <Sparkles size={19} aria-hidden />
              </span>
            </div>

            {data.readyClients.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted">
                {cheapest
                  ? copy.readyClients.emptyWithReward(
                      cheapest.cost,
                      unitLabel(ctx.program.mode, cheapest.cost, locale),
                    )
                  : copy.readyClients.emptyWithoutReward}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {data.readyClients.map((client) => (
                  <li key={client.code}>
                    <Link
                      href={`/clients/${client.code}`}
                      className="group flex items-center justify-between gap-3 rounded-xl py-2.5 transition hover:bg-mint-mist"
                    >
                      <span className="mono ps-1 text-sm font-semibold tracking-wide text-ink">{client.code}</span>
                      <span className="flex items-center gap-2">
                        <span className="badge badge-success">
                          {client.balance} {unitLabel(ctx.program.mode, client.balance, locale)}
                        </span>
                        <ArrowUpRight
                          size={15}
                          className="text-muted transition group-hover:text-accent rtl:-scale-x-100"
                          aria-hidden
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {data.readyCount > data.readyClients.length ? (
              <Link href="/clients" className="link mt-3 inline-flex text-[13px]">
                {copy.readyClients.seeAll(data.readyCount)}
              </Link>
            ) : null}
          </section>

          {/* Plan usage */}
          <section className="card p-5 sm:p-6">
            {ctx.isPro ? (
              <>
                <span className="badge badge-plum">{copy.plan.proBadge}</span>
                <h2 className="mt-3 font-display text-xl leading-tight font-semibold text-ink">
                  {copy.plan.proTitle}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">{copy.plan.proBody}</p>
                <Link href="/subscription" className="link mt-3 inline-flex text-[13px]">
                  {copy.plan.manageSubscription}
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="badge badge-mint">{copy.plan.freeBadge}</span>
                  <span className="text-[13px] font-semibold text-ink">
                    {copy.plan.freeUsage(data.totalClients, FREE_CLIENT_LIMIT)}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-ivory ring-1 ring-line" aria-hidden>
                  <div
                    className={`h-full rounded-full transition-[width] ${usage >= 100 ? "bg-danger" : "bg-mint"}`}
                    style={{ width: `${usage}%` }}
                  />
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">
                  {remaining === 0 ? copy.plan.limitReached : copy.plan.remaining(remaining)}
                </p>
                <Link
                  href="/subscription"
                  className="btn btn-secondary btn-sm mt-4 w-full"
                >
                  {copy.plan.upgrade}
                  <ArrowRight size={15} className="rtl:-scale-x-100" aria-hidden />
                </Link>
              </>
            )}
          </section>
        </div>
      </div>

      {/* Recent activity */}
      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">{copy.recent.eyebrow}</p>
            <h2 className="mt-0.5 font-display text-xl leading-tight font-semibold text-ink">
              {copy.recent.title}
            </h2>
          </div>
          <Link href="/clients" className="link inline-flex items-center gap-1 text-[13px]">
            {copy.recent.allClients}
            <ArrowRight size={14} className="rtl:-scale-x-100" aria-hidden />
          </Link>
        </div>

        {data.recent.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-semibold text-ink">{copy.recent.emptyTitle}</p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
              {copy.recent.emptyBody}
            </p>
            <Link href="/scan" className="btn btn-primary btn-sm mt-4">
              <ScanLine size={15} aria-hidden />
              {copy.recent.openScanner}
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {data.recent.map((tx) => {
              const meta =
                tx.type === "credit"
                  ? { icon: PlusCircle, tint: "bg-mint-soft text-accent", sign: "+" }
                  : tx.type === "redeem"
                    ? { icon: Gift, tint: "bg-saffron-soft text-saffron-strong", sign: "−" }
                    : { icon: SlidersHorizontal, tint: "bg-plum-soft text-plum-ink", sign: tx.amount > 0 ? "+" : "−" };
              const Icon = meta.icon;
              return (
                <li key={tx.id}>
                  <Link
                    href={`/clients/${tx.clientCode}`}
                    className="flex items-center gap-3.5 px-5 py-3.5 transition hover:bg-ivory sm:px-6"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tint}`}>
                      <Icon size={17} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        <span className="mono me-2 font-semibold">{tx.clientCode}</span>
                        {tx.note ??
                          (tx.type === "credit"
                            ? copy.recent.noteCredit
                            : tx.type === "redeem"
                              ? copy.recent.noteRedeem
                              : copy.recent.noteAdjust)}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted">
                        {tx.type === "credit"
                          ? copy.recent.labelCredit
                          : tx.type === "redeem"
                            ? copy.recent.labelRedeem
                            : copy.recent.labelAdjust}{" "}
                        · {formatRelative(tx.createdAt, now, ctx.location.timezone, locale)}
                      </p>
                    </div>
                    <div className="shrink-0 text-end">
                      <p
                        className={`text-sm font-semibold tabular-nums ${
                          tx.amount > 0 ? "text-success" : "text-ink"
                        }`}
                      >
                        {meta.sign}
                        {Math.abs(tx.amount)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">{copy.recent.balance(tx.balanceAfter)}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Referral tracking */}
      <section className="card mt-6 overflow-hidden" data-testid="dashboard-referral">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-accent">
              <Users size={18} aria-hidden />
            </span>
            <div>
              <p className="eyebrow">{copy.referral.eyebrow}</p>
              <h2 className="mt-0.5 font-display text-xl leading-tight font-semibold text-ink">
                {copy.referral.title}
              </h2>
            </div>
          </div>
          <Link href="/program" className="link inline-flex items-center gap-1 text-[13px]">
            {copy.referral.configure}
            <ArrowRight size={14} className="rtl:-scale-x-100" aria-hidden />
          </Link>
        </div>

        {!ctx.program.referralEnabled ? (
          <div className="px-5 py-6 sm:px-6">
            <p className="text-sm font-semibold text-ink" data-testid="referral-disabled">
              {copy.referral.disabled}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
              {copy.referral.empty}
            </p>
          </div>
        ) : (
          <div className="px-5 py-5 sm:px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="text-sm font-semibold text-ink" data-testid="referral-total">
                {copy.referral.total(data.referral.totalReferrals)}
              </p>
              <p className="text-[13px] text-muted" data-testid="referral-pending">
                {copy.referral.pending(data.referral.pendingReferrals)}
              </p>
            </div>

            <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
                <dt className="text-[12px] text-muted">{copy.referral.signupsLabel}</dt>
                <dd className="mt-1 font-display text-2xl leading-none font-semibold text-ink" data-testid="referral-signups">
                  {data.referral.totalReferrals}
                </dd>
              </div>
              <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
                <dt className="text-[12px] text-muted">{copy.referral.cameLabel}</dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-2xl leading-none font-semibold text-ink" data-testid="referral-came">
                    {data.referral.validatedReferrals}
                  </span>
                  <span className="text-[12px] text-muted" data-testid="referral-conversion">
                    {copy.referral.conversion(data.referral.conversionRate)}
                  </span>
                </dd>
              </div>
              <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
                <dt className="text-[12px] text-muted">{copy.referral.visitsLabel}</dt>
                <dd className="mt-1 font-display text-2xl leading-none font-semibold text-ink" data-testid="referral-visits">
                  {data.referral.visitsGenerated}
                </dd>
              </div>
              <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
                <dt className="text-[12px] text-muted">{copy.referral.bonusesLabel}</dt>
                <dd className="mt-1 font-display text-2xl leading-none font-semibold text-ink" data-testid="referral-total-bonuses">
                  {data.referral.referrerBonusTotal + data.referral.refereeBonusTotal}
                </dd>
                <dd className="mt-1 text-[12px] leading-5 text-muted" data-testid="referral-bonuses">
                  {copy.referral.bonuses(
                    data.referral.referrerBonusTotal,
                    unitLabel(ctx.program.mode, data.referral.referrerBonusTotal || 1, locale),
                    data.referral.refereeBonusTotal,
                    unitLabel(ctx.program.mode, data.referral.refereeBonusTotal || 1, locale),
                  )}
                </dd>
              </div>
            </dl>

            {data.referral.recent.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted">{copy.referral.empty}</p>
            ) : (
              <div className="mt-4">
                <p className="text-[12px] font-semibold tracking-wide text-muted uppercase">
                  {copy.referral.journalTitle}
                </p>
                <ul className="mt-2 divide-y divide-line">
                  {data.referral.recent.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 text-[13px]"
                    >
                      <span className="text-ink">
                        {entry.status === "pending"
                          ? copy.referral.rowPending(entry.referrerCode, entry.refereeCode)
                          : copy.referral.row(
                              entry.referrerCode,
                              entry.refereeCode,
                              entry.referrerBonus,
                              unitLabel(ctx.program.mode, entry.referrerBonus || 1, locale),
                              entry.refereeBonus,
                              unitLabel(ctx.program.mode, entry.refereeBonus || 1, locale),
                            )}
                      </span>
                      <span className="text-[12px] text-muted">
                        {formatRelative(
                          entry.validatedAt ?? entry.createdAt,
                          now,
                          ctx.location.timezone,
                          locale,
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Quick links */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            href: "/rewards",
            icon: Gift,
            title: copy.quickLinks.rewardsTitle,
            body: copy.quickLinks.rewardsBody(activeRewards.length),
          },
          {
            href: "/branding",
            icon: Sparkles,
            title: copy.quickLinks.brandingTitle,
            body: copy.quickLinks.brandingBody,
          },
          {
            href: "/cashiers",
            icon: QrCode,
            title: copy.quickLinks.cashiersTitle,
            body: copy.quickLinks.cashiersBody,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="card group block p-5 transition hover:border-accent/40 hover:shadow-lift">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-soft text-accent">
                <Icon size={17} aria-hidden />
              </span>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-ink">
                {item.title}
                <ArrowRight
                  size={14}
                  className="text-muted transition group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  aria-hidden
                />
              </p>
              <p className="mt-1 text-[13px] leading-5 text-muted">{item.body}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
