"use client";

import { CalendarDays, Gift, Sparkles } from "lucide-react";
import { useId, useState } from "react";
import { FREE_CLIENT_LIMIT, PRO_MONTHLY_CENTS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";
import { CountUp } from "./count-up";

const CLIENTS_MIN = 10;
const CLIENTS_MAX = 500;
const CLIENTS_STEP = 10;
const CLIENTS_DEFAULT = 200;
const VISITS_MIN = 1;
const VISITS_MAX = 12;
const VISITS_DEFAULT = 4;
const REWARD_EVERY = 8;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

/** Interactive "200 customers × 4 visits = …" calculator on the landing page. */
export function LandingCalculator() {
  const { locale, t } = useI18n();
  const copy = t.landing.calculator;
  const clientsId = useId();
  const visitsId = useId();
  const [clients, setClients] = useState(CLIENTS_DEFAULT);
  const [visits, setVisits] = useState(VISITS_DEFAULT);

  const visitsPerMonth = clients * visits;
  const visitsPerYear = visitsPerMonth * 12;
  const rewards = Math.floor(visitsPerMonth / REWARD_EVERY);
  const isPro = clients > FREE_CLIENT_LIMIT;
  const proPrice = PRO_MONTHLY_CENTS / 100;

  const fmt = (value: number) => formatNumber(value, locale);

  return (
    <section id="calculateur" className="scroll-mt-28 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
            {copy.title}
          </h2>
          <p className="mt-4 text-[16px] leading-7 text-muted">{copy.body}</p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-5 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="card p-6 sm:p-8">
            <div className="space-y-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor={clientsId} className="text-sm font-semibold text-ink">
                    {copy.clientsLabel}
                  </label>
                  <output htmlFor={clientsId} className="rounded-full bg-mint-soft px-3 py-1 text-sm font-semibold text-accent">
                    <span className="tabular" data-testid="calc-clients-value">
                      {fmt(clients)}
                    </span>{" "}
                    <span className="font-medium">{copy.clientsUnit}</span>
                  </output>
                </div>
                <input
                  id={clientsId}
                  data-testid="calc-clients"
                  type="range"
                  min={CLIENTS_MIN}
                  max={CLIENTS_MAX}
                  step={CLIENTS_STEP}
                  value={clients}
                  onChange={(event) => setClients(clamp(Number(event.target.value), CLIENTS_MIN, CLIENTS_MAX))}
                  aria-valuetext={`${fmt(clients)} ${copy.clientsUnit}`}
                  className="mt-4 h-2 w-full cursor-pointer accent-accent"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor={visitsId} className="text-sm font-semibold text-ink">
                    {copy.visitsLabel}
                  </label>
                  <output htmlFor={visitsId} className="rounded-full bg-mint-soft px-3 py-1 text-sm font-semibold text-accent">
                    <span className="tabular" data-testid="calc-visits-value">
                      {fmt(visits)}
                    </span>{" "}
                    <span className="font-medium">{copy.visitsUnit}</span>
                  </output>
                </div>
                <input
                  id={visitsId}
                  data-testid="calc-visits"
                  type="range"
                  min={VISITS_MIN}
                  max={VISITS_MAX}
                  step={1}
                  value={visits}
                  onChange={(event) => setVisits(clamp(Number(event.target.value), VISITS_MIN, VISITS_MAX))}
                  aria-valuetext={`${fmt(visits)} ${copy.visitsUnit}`}
                  className="mt-4 h-2 w-full cursor-pointer accent-accent"
                />
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-line bg-ivory px-4 py-4">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
                {copy.formulaLabel}
              </p>
              <p className="mt-2 text-[15px] leading-7 font-semibold text-ink" data-testid="calc-formula">
                {fmt(clients)} {copy.clientsUnit} <span className="text-muted">×</span> {fmt(visits)}{" "}
                {copy.visitsUnit} <span className="text-muted">=</span> {fmt(visitsPerMonth)}{" "}
                {copy.perMonthUnit}
              </p>
            </div>
            <p className="mt-4 text-[13px] leading-5 text-muted">{copy.footnote}</p>
          </div>

          <div className="bg-zellige relative overflow-hidden rounded-3xl p-6 text-white shadow-lift sm:p-8">
            <div className="relative">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <dt className="flex items-center gap-2 text-[13px] font-medium text-white/80">
                    <CalendarDays size={15} className="text-saffron" aria-hidden />
                    {copy.results.visitsPerMonth}
                  </dt>
                  <dd className="mt-2 font-display text-4xl leading-none font-semibold">
                    <CountUp
                      value={visitsPerMonth}
                      locale={locale}
                      testId="calc-visits-month"
                      durationMs={550}
                    />
                  </dd>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <dt className="flex items-center gap-2 text-[13px] font-medium text-white/80">
                    <CalendarDays size={15} className="text-saffron" aria-hidden />
                    {copy.results.visitsPerYear}
                  </dt>
                  <dd className="mt-2 font-display text-4xl leading-none font-semibold">
                    <CountUp
                      value={visitsPerYear}
                      locale={locale}
                      testId="calc-visits-year"
                      durationMs={550}
                    />
                  </dd>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 sm:col-span-2">
                  <dt className="flex items-center gap-2 text-[13px] font-medium text-white/80">
                    <Gift size={15} className="text-saffron" aria-hidden />
                    {copy.results.rewards}
                  </dt>
                  <dd className="mt-2 flex items-baseline gap-3">
                    <span className="font-display text-4xl leading-none font-semibold">
                      <CountUp value={rewards} locale={locale} testId="calc-rewards" durationMs={550} />
                    </span>
                    <span className="text-[13px] leading-5 text-white/75">{copy.results.rewardsHint}</span>
                  </dd>
                </div>
              </dl>

              <div
                className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-5"
                data-testid="calc-plan"
                data-plan={isPro ? "pro" : "free"}
              >
                <p className="flex items-center gap-2 text-[13px] font-medium text-white/80">
                  <Sparkles size={15} className="text-saffron" aria-hidden />
                  {copy.results.plan}
                </p>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                  <p className="font-display text-3xl leading-none font-semibold">
                    {isPro ? copy.results.pro : copy.results.free}
                  </p>
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-display text-3xl leading-none font-semibold text-saffron">
                      <CountUp
                        value={isPro ? proPrice : 0}
                        locale={locale}
                        testId="calc-plan-price"
                        durationMs={550}
                      />
                    </span>
                    <span className="text-[13px] font-medium text-white/80">{copy.results.pricePeriod}</span>
                  </p>
                </div>
                <p className="mt-2 text-[13px] leading-5 text-white/75">
                  {isPro ? copy.results.proHint : copy.results.freeHint}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
