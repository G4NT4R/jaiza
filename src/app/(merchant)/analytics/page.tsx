import {
  ArrowUpRight,
  CalendarRange,
  ChartColumn,
  Download,
  FileDown,
  FileText,
  Gift,
  Repeat,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import {
  ANALYTICS_RANGES,
  currentReportMonth,
  getAnalyticsData,
  parseAnalyticsRange,
  type DailyVisitPoint,
  type HourlyVisitPoint,
} from "@/lib/analytics";
import {
  formatDateShort,
  formatNumber,
  formatRelative,
  intlLocale,
  monthKey,
  monthKeyLabel,
  unitLabel,
} from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/messages";
import { getI18n } from "@/lib/i18n/server";
import { nowMs } from "@/lib/time";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantAnalytics.meta.title };
}

const CHART = {
  mint: "var(--jaiza-mint)",
  line: "var(--jaiza-line)",
  muted: "var(--jaiza-muted)",
  saffron: "#e8a33d",
};

function keyToDate(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

function shortMonthLabel(key: string, locale: Locale): string {
  const [year, month] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(intlLocale(locale), {
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(year, month - 1, 1)))
    .replace(".", "");
}

function hourRange(hour: number): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(hour)}h–${pad((hour + 1) % 24)}h`;
}

function DailyVisitsChart({
  data,
  locale,
  copy,
}: {
  data: DailyVisitPoint[];
  locale: Locale;
  copy: Dictionary["merchantAnalytics"]["daily"];
}) {
  const width = 720;
  const height = 200;
  const left = 8;
  const right = width - 8;
  const plotTop = 14;
  const plotBottom = 170;
  const plotHeight = plotBottom - plotTop;
  const plotWidth = right - left;
  const max = Math.max(1, ...data.map((point) => point.count));
  const total = data.reduce((sum, point) => sum + point.count, 0);
  const peak = Math.max(...data.map((point) => point.count));
  const peakIndex = peak > 0 ? data.findIndex((point) => point.count === peak) : -1;
  const step = plotWidth / Math.max(1, data.length);
  const barWidth = Math.max(1.2, Math.min(22, step * 0.68));
  const longRange = data.length > 200;

  const tickIndices = new Set<number>();
  if (longRange) {
    data.forEach((point, index) => {
      if (point.key.endsWith("-01")) tickIndices.add(index);
    });
    tickIndices.add(data.length - 1);
  } else {
    const labelStep = data.length <= 31 ? 5 : 15;
    for (let index = 0; index < data.length; index += labelStep) tickIndices.add(index);
    tickIndices.add(data.length - 1);
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
      role="img"
      aria-label={copy.ariaLabel(total, data.length)}
      data-testid="daily-chart"
    >
      {[0.25, 0.5, 0.75, 1].map((fraction) => (
        <line
          key={fraction}
          x1={left}
          x2={right}
          y1={plotBottom - plotHeight * fraction}
          y2={plotBottom - plotHeight * fraction}
          stroke={CHART.line}
          strokeWidth="1"
          strokeDasharray="3 5"
          opacity="0.55"
        />
      ))}
      <line x1={left} x2={right} y1={plotBottom} y2={plotBottom} stroke={CHART.line} strokeWidth="1" />
      {data.map((point, index) => {
        const barHeight =
          point.count === 0 ? 2 : Math.max(4, Math.round((point.count / max) * (plotHeight - 4)));
        const x = left + index * step + (step - barWidth) / 2;
        const y = plotBottom - barHeight;
        const isPeak = index === peakIndex;
        return (
          <g key={point.key}>
            <title>{copy.barTitle(formatDateShort(keyToDate(point.key).getTime(), "UTC", locale), point.count)}</title>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={Math.min(4, barWidth / 3)}
              fill={isPeak ? CHART.saffron : point.count > 0 ? CHART.mint : CHART.line}
              opacity={point.count > 0 ? (isPeak ? 1 : 0.88) : 1}
            />
          </g>
        );
      })}
      {Array.from(tickIndices)
        .filter((index) => index >= 0 && index < data.length)
        .map((index) => {
          const point = data[index];
          const label = longRange ? shortMonthLabel(point.key, locale) : String(Number(point.key.slice(-2)));
          return (
            <text
              key={point.key}
              x={left + index * step + step / 2}
              y={190}
              textAnchor="middle"
              fontSize="10.5"
              fill={CHART.muted}
            >
              {label}
            </text>
          );
        })}
    </svg>
  );
}

function HourlyVisitsChart({
  data,
  peakHour,
  copy,
}: {
  data: HourlyVisitPoint[];
  peakHour: number | null;
  copy: Dictionary["merchantAnalytics"]["hourly"];
}) {
  const width = 380;
  const height = 140;
  const left = 12;
  const right = width - 12;
  const plotTop = 12;
  const plotBottom = 104;
  const plotHeight = plotBottom - plotTop;
  const plotWidth = right - left;
  const max = Math.max(1, ...data.map((point) => point.count));
  const total = data.reduce((sum, point) => sum + point.count, 0);
  const step = plotWidth / 24;
  const barWidth = Math.max(3, step * 0.62);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
      role="img"
      aria-label={copy.ariaLabel(total)}
      data-testid="hourly-chart"
    >
      <line x1={left} x2={right} y1={plotBottom} y2={plotBottom} stroke={CHART.line} strokeWidth="1" />
      {data.map((point) => {
        const barHeight =
          point.count === 0 ? 2 : Math.max(3, Math.round((point.count / max) * (plotHeight - 4)));
        const x = left + point.hour * step + (step - barWidth) / 2;
        const y = plotBottom - barHeight;
        const isPeak = peakHour === point.hour && point.count > 0;
        const hourLabel = `${String(point.hour).padStart(2, "0")}h`;
        return (
          <g key={point.hour}>
            <title>{copy.barTitle(hourLabel, point.count)}</title>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={Math.min(3, barWidth / 3)}
              fill={isPeak ? CHART.saffron : point.count > 0 ? CHART.mint : CHART.line}
              opacity={point.count > 0 ? (isPeak ? 1 : 0.88) : 1}
            />
            {point.hour % 6 === 0 || point.hour === 23 ? (
              <text
                x={left + point.hour * step + step / 2}
                y={124}
                textAnchor="middle"
                fontSize="9"
                fill={CHART.muted}
              >
                {point.hour}h
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tint,
  testId,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: typeof Users;
  tint: string;
  testId: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tint}`}>
          <Icon size={18} aria-hidden />
        </span>
      </div>
      <p
        data-testid={testId}
        className="mt-3 font-display text-[2.1rem] leading-none font-semibold tracking-tight text-ink"
      >
        {value}
      </p>
      <p className="mt-2 text-[12px] leading-5 text-muted">{sub}</p>
    </div>
  );
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireMerchant();
  const sp = await searchParams;
  const { locale, t } = await getI18n();
  const copy = t.merchantAnalytics;
  const rawRange = Array.isArray(sp.range) ? sp.range[0] : sp.range;
  const range = parseAnalyticsRange(rawRange);
  const data = await getAnalyticsData(ctx.location, range);
  const { kpis } = data;
  const now = nowMs();
  const mode = ctx.program.mode;
  const currentMonth = currentReportMonth(ctx.location, now);
  const minMonth = monthKey(ctx.merchant.createdAt, ctx.location.timezone);
  const dailyPeak = Math.max(0, ...data.daily.map((point) => point.count));
  const hourlyPeak =
    data.peakHour !== null ? (data.hourly.find((point) => point.hour === data.peakHour)?.count ?? 0) : 0;
  const hasCohorts = data.cohorts.some((cohort) => cohort.joined > 0);

  return (
    <div>
      <PageHeader
        eyebrow={copy.header.eyebrow}
        title={copy.header.title}
        description={copy.header.description}
        actions={
          <a
            href={`/api/analytics/export?range=${range}`}
            className="btn btn-secondary btn-sm"
            download
          >
            <Download size={15} aria-hidden />
            {copy.header.exportCsv}
          </a>
        }
      />

      {/* Period selector */}
      <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2 text-sm font-medium text-muted">
          <CalendarRange size={17} className="text-accent" aria-hidden />
          <span>{copy.range.label}</span>
        </div>
        <div
          role="group"
          aria-label={copy.range.label}
          className="inline-flex w-fit rounded-full border border-line bg-ivory p-1"
        >
          {ANALYTICS_RANGES.map((option) => {
            const active = option === range;
            return (
              <Link
                key={option}
                href={`/analytics?range=${option}`}
                aria-label={copy.range.ariaLabel(option)}
                aria-current={active ? "true" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  active
                    ? "bg-mint text-white shadow-[0_8px_18px_-10px_rgba(13,92,75,0.8)]"
                    : "text-muted hover:text-ink"
                }`}
              >
                {copy.range.days(option)}
              </Link>
            );
          })}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={copy.kpis.visits.label}
          value={formatNumber(kpis.visits, locale)}
          sub={copy.kpis.visits.sub(kpis.unitsCredited, unitLabel(mode, undefined, locale))}
          icon={ChartColumn}
          tint="bg-mint-soft text-accent"
          testId="kpi-visits"
        />
        <KpiCard
          label={copy.kpis.activeClients.label}
          value={formatNumber(kpis.activeClients, locale)}
          sub={copy.kpis.activeClients.sub(kpis.activeClients, kpis.totalClients)}
          icon={Users}
          tint="bg-saffron-soft text-saffron-strong"
          testId="kpi-active-clients"
        />
        <KpiCard
          label={copy.kpis.retention.label}
          value={`${kpis.retentionRate}%`}
          sub={copy.kpis.retention.sub(kpis.retainedClients, kpis.totalClients)}
          icon={Repeat}
          tint="bg-plum-soft text-plum-ink"
          testId="kpi-retention"
        />
        <KpiCard
          label={copy.kpis.redemption.label}
          value={`${kpis.redemptionRate}%`}
          sub={copy.kpis.redemption.sub(kpis.redeemers, kpis.activeClients, kpis.rewardsRedeemed)}
          icon={Gift}
          tint="bg-success-soft text-success"
          testId="kpi-redemption"
        />
      </div>

      {/* Daily visits */}
      <section className="card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{copy.daily.eyebrow}</p>
            <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
              {copy.daily.title}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-2xl leading-none font-semibold text-ink">
              {formatNumber(kpis.visits, locale)}
              <span className="ms-1.5 font-sans text-[13px] font-medium text-muted">
                {copy.daily.visits(kpis.visits)}
              </span>
            </span>
            {dailyPeak > 0 ? <span className="badge badge-mint">{copy.daily.peak(dailyPeak)}</span> : null}
          </div>
        </div>
        <div dir="ltr" className="mt-5">
          <DailyVisitsChart data={data.daily} locale={locale} copy={copy.daily} />
        </div>
        <p className="mt-3 text-[12px] leading-5 text-muted">{copy.daily.description}</p>
      </section>

      {/* Hourly visits + retention cohorts */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">{copy.hourly.eyebrow}</p>
              <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                {copy.hourly.title}
              </h2>
            </div>
            {data.peakHour !== null ? (
              <span className="badge badge-saffron">
                {copy.hourly.peak(hourRange(data.peakHour), hourlyPeak)}
              </span>
            ) : null}
          </div>
          <div dir="ltr" className="mt-5">
            <HourlyVisitsChart data={data.hourly} peakHour={data.peakHour} copy={copy.hourly} />
          </div>
          <p className="mt-3 text-[12px] leading-5 text-muted">
            {data.peakHour === null ? copy.hourly.noPeak : copy.hourly.description}
          </p>
        </section>

        <section className="card p-5 sm:p-6">
          <p className="eyebrow">{copy.retention.eyebrow}</p>
          <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
            {copy.retention.title}
          </h2>
          <p className="mt-1.5 text-[13px] leading-6 text-muted">{copy.retention.description}</p>
          {hasCohorts ? (
            <div className="mt-5 space-y-4">
              {data.cohorts.map((cohort) => {
                const label = monthKeyLabel(cohort.month, locale);
                return (
                  <div key={cohort.month}>
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="font-medium text-ink">{label}</span>
                      <span className="tabular-nums text-muted">
                        {cohort.joined > 0
                          ? `${copy.retention.value(cohort.retained, cohort.joined)} · ${copy.retention.percent(cohort.rate)}`
                          : "—"}
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-2 overflow-hidden rounded-full bg-ivory ring-1 ring-line"
                      role="img"
                      aria-label={copy.retention.row(
                        label,
                        cohort.retained,
                        cohort.joined,
                        cohort.rate,
                      )}
                    >
                      <div
                        className="h-full rounded-full bg-mint transition-[width]"
                        style={{ width: `${cohort.rate}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-5 text-sm leading-6 text-muted">{copy.retention.empty}</p>
          )}
        </section>
      </div>

      {/* Top clients + monthly report */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <section className="card overflow-hidden">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <p className="eyebrow">{copy.top.eyebrow}</p>
            <h2 className="mt-0.5 font-display text-xl leading-tight font-semibold text-ink">
              {copy.top.title}
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-muted">{copy.top.description}</p>
          </div>
          {data.topClients.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                <Users size={21} aria-hidden />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">{copy.top.emptyTitle}</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted">{copy.top.emptyBody}</p>
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[32px_minmax(0,1fr)_80px_80px_80px_120px] items-center gap-3 border-b border-line bg-ivory/60 px-5 py-2.5 sm:px-6 md:grid">
                <span className="table-head px-0">{copy.top.rank}</span>
                <span className="table-head px-0">{copy.top.card}</span>
                <span className="table-head px-0 text-end">{copy.top.visitsPeriod}</span>
                <span className="table-head px-0 text-end">{copy.top.visitsTotal}</span>
                <span className="table-head px-0 text-end">{copy.top.balance}</span>
                <span className="table-head px-0 text-end">{copy.top.lastVisit}</span>
              </div>
              <ul className="divide-y divide-line">
                {data.topClients.map((client, index) => (
                  <li key={client.code}>
                    <Link
                      href={`/clients/${client.code}`}
                      aria-label={copy.top.seeCard(client.code)}
                      className="group grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5 transition hover:bg-mint-mist/60 sm:px-6 md:grid-cols-[32px_minmax(0,1fr)_80px_80px_80px_120px]"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mint-soft text-[12px] font-bold text-accent">
                        {index + 1}
                      </span>
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="mono truncate text-sm font-semibold tracking-wide text-ink">
                          {client.code}
                        </span>
                        <ArrowUpRight
                          size={15}
                          className="shrink-0 text-muted transition group-hover:text-accent rtl:-scale-x-100"
                          aria-hidden
                        />
                      </span>
                      <span className="text-end text-sm font-semibold text-ink tabular-nums md:text-start">
                        <span className="md:hidden">{client.visitsPeriod}</span>
                        <span className="hidden md:inline">{client.visitsPeriod}</span>
                      </span>
                      <span className="hidden text-end text-sm text-muted tabular-nums md:block">
                        {client.visitsTotal}
                      </span>
                      <span className="hidden text-end text-sm text-ink tabular-nums md:block">
                        {client.balance}
                      </span>
                      <span className="hidden text-end text-[12px] text-muted md:block">
                        {client.lastVisitAt
                          ? formatRelative(client.lastVisitAt, now, ctx.location.timezone, locale)
                          : "—"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="card flex flex-col p-5 sm:p-6">
          <p className="eyebrow">{copy.report.eyebrow}</p>
          <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
            {copy.report.title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">{copy.report.description}</p>
          <form action="/api/analytics/report" method="get" className="mt-5 space-y-3">
            <div>
              <label htmlFor="report-month" className="label">
                {copy.report.monthLabel}
              </label>
              <input
                id="report-month"
                name="month"
                type="month"
                defaultValue={currentMonth}
                min={minMonth}
                max={currentMonth}
                className="input"
              />
            </div>
            <button type="submit" className="btn btn-primary w-full">
              <FileDown size={16} aria-hidden />
              {copy.report.download}
            </button>
          </form>
          <p className="mt-3 flex items-start gap-2 text-[12px] leading-5 text-muted">
            <FileText size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <span>{copy.report.hint}</span>
          </p>
        </section>
      </div>
    </div>
  );
}
