import { Cake, Clock, Gift, Info, Medal, Sparkles, Users } from "lucide-react";
import { eq, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { formatNumber, formatWeekdays, unitLabel } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { listActiveRewards } from "@/lib/loyalty";
import { formatMinutes, parseHappyHourDays } from "@/lib/program-rules";
import { ProgramForm } from "./program-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantProgram.meta.title };
}

export default async function ProgramPage() {
  const ctx = await requireMerchant();
  const { locale, t } = await getI18n();
  const copy = t.merchantProgram;
  const live = copy.live;
  const rules = copy.rules;
  const [countRows, activeRewards] = await Promise.all([
    db.select({ value: sql<number>`count(*)` }).from(clients).where(eq(clients.locationId, ctx.location.id)),
    listActiveRewards(ctx.location.id),
  ]);
  const clientsCount = countRows[0]?.value ?? 0;
  const mode = ctx.program.mode;
  const cheapest = activeRewards[0] ?? null;
  const visitsForCheapest = cheapest ? Math.ceil(cheapest.cost / ctx.program.creditAmount) : null;

  const happyHourDays = parseHappyHourDays(ctx.program.happyHourDays);
  const happyHourStart = formatMinutes(ctx.program.happyHourStartMinute);
  const happyHourEnd = formatMinutes(ctx.program.happyHourEndMinute);
  const silverUnit = unitLabel(mode, ctx.program.tierSilverBonus || 1, locale);
  const goldUnit = unitLabel(mode, ctx.program.tierGoldBonus || 1, locale);
  const welcomeUnit = unitLabel(mode, ctx.program.welcomeBonus, locale);
  const birthdayUnit = unitLabel(mode, ctx.program.birthdayBonus, locale);
  const referralReferrerUnit = unitLabel(
    mode,
    ctx.program.referralReferrerBonus || 1,
    locale,
  );
  const referralRefereeUnit = unitLabel(mode, ctx.program.referralRefereeBonus || 1, locale);
  const referralActive =
    ctx.program.referralEnabled &&
    (ctx.program.referralReferrerBonus > 0 || ctx.program.referralRefereeBonus > 0);
  const referralBody = referralActive
    ? [
        rules.referral.body(
          ctx.program.referralReferrerBonus,
          referralReferrerUnit,
          ctx.program.referralRefereeBonus,
          referralRefereeUnit,
        ),
        ctx.program.referralCap > 0 ? rules.referral.cap(ctx.program.referralCap) : "",
      ]
        .filter(Boolean)
        .join(" ")
    : rules.referral.off;

  const ruleCards = [
    {
      key: "welcome",
      icon: Gift,
      tint: "bg-saffron-soft text-saffron-strong",
      active: ctx.program.welcomeBonus > 0,
      title: rules.welcome.title,
      body:
        ctx.program.welcomeBonus > 0
          ? rules.welcome.body(ctx.program.welcomeBonus, welcomeUnit)
          : rules.welcome.off,
    },
    {
      key: "birthday",
      icon: Cake,
      tint: "bg-plum-soft text-plum-ink",
      active: ctx.program.birthdayBonus > 0,
      title: rules.birthday.title,
      body:
        ctx.program.birthdayBonus > 0
          ? rules.birthday.body(ctx.program.birthdayBonus, birthdayUnit)
          : rules.birthday.off,
    },
    {
      key: "happyHour",
      icon: Clock,
      tint: "bg-mint-soft text-accent",
      active: ctx.program.happyHourEnabled,
      title: rules.happyHour.title,
      body: ctx.program.happyHourEnabled
        ? rules.happyHour.body(formatWeekdays(happyHourDays, locale), happyHourStart, happyHourEnd)
        : rules.happyHour.off,
    },
    {
      key: "referral",
      icon: Users,
      tint: "bg-mint-soft text-accent",
      active: referralActive,
      title: rules.referral.title,
      body: referralBody,
    },
  ];

  return (
    <div>
      <PageHeader eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <ProgramForm
          initial={{
            mode,
            creditAmount: ctx.program.creditAmount,
            stampGoal: ctx.program.stampGoal,
            minPurchaseCents: ctx.program.minPurchaseCents,
            collectEmail: ctx.program.collectEmail,
            welcomeBonus: ctx.program.welcomeBonus,
            birthdayBonus: ctx.program.birthdayBonus,
            referralEnabled: ctx.program.referralEnabled,
            referralReferrerBonus: ctx.program.referralReferrerBonus,
            referralRefereeBonus: ctx.program.referralRefereeBonus,
            referralCap: ctx.program.referralCap,
            happyHourEnabled: ctx.program.happyHourEnabled,
            happyHourDays,
            happyHourStart,
            happyHourEnd,
            tierSilverAt: ctx.program.tierSilverAt,
            tierGoldAt: ctx.program.tierGoldAt,
            tierSilverBonus: ctx.program.tierSilverBonus,
            tierGoldBonus: ctx.program.tierGoldBonus,
          }}
          clientsCount={clientsCount}
        />

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="card p-5 sm:p-6">
            <p className="eyebrow">{live.eyebrow}</p>
            <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
              {live.title}
            </h2>
            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">{live.visit}</dt>
                <dd className="font-semibold text-ink">
                  +{ctx.program.creditAmount} {unitLabel(mode, ctx.program.creditAmount, locale)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">{live.cardType}</dt>
                <dd className="font-semibold text-ink">
                  {mode === "stamps" ? live.cardTypes.stamps(ctx.program.stampGoal) : live.cardTypes.points}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">{live.firstReward}</dt>
                <dd className="text-end font-semibold text-ink">
                  {cheapest ? (
                    <>
                      {cheapest.title}
                      <span className="block text-[12px] font-normal text-muted">
                        {cheapest.cost} {unitLabel(mode, cheapest.cost, locale)}
                        {visitsForCheapest ? live.visits(visitsForCheapest) : ""}
                      </span>
                    </>
                  ) : (
                    live.noActive
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">{live.minPurchase}</dt>
                <dd className="font-semibold text-ink">
                  {ctx.program.minPurchaseCents > 0
                    ? `${formatNumber(ctx.program.minPurchaseCents / 100, locale)} MAD`
                    : live.none}
                </dd>
              </div>
            </dl>
            <a href="/branding" className="btn btn-secondary btn-sm mt-5 w-full">
              <Sparkles size={15} aria-hidden />
              {live.viewCard}
            </a>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Info size={16} className="text-accent" aria-hidden />
              {copy.tips.title}
            </h2>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-6 text-muted">
              <li className="flex gap-2.5">
                <Gift size={15} className="mt-1 shrink-0 text-saffron-strong" aria-hidden />
                {copy.tips.rewards}
              </li>
              <li className="flex gap-2.5">
                <Gift size={15} className="mt-1 shrink-0 text-saffron-strong" aria-hidden />
                {copy.tips.rhythm}
              </li>
              <li className="flex gap-2.5">
                <Gift size={15} className="mt-1 shrink-0 text-saffron-strong" aria-hidden />
                {copy.tips.mode}
              </li>
            </ul>
          </section>
        </aside>
      </div>

      {/* Rules recap shown to customers */}
      <section className="card mt-6 p-5 sm:p-6" aria-labelledby="rules-summary-title">
        <p className="eyebrow">{rules.eyebrow}</p>
        <h2
          id="rules-summary-title"
          className="mt-1 font-display text-xl leading-tight font-semibold text-ink"
        >
          {rules.title}
        </h2>
        <p className="mt-1 max-w-2xl text-[13px] leading-6 text-muted">{rules.description}</p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {ruleCards.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.key}
                className="flex items-start gap-3.5 rounded-2xl border border-line bg-ivory/60 p-4"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${item.tint}`}>
                  <Icon size={18} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                    <span className={`badge ${item.active ? "badge-success" : "badge-neutral"}`}>
                      {item.active ? rules.active : rules.inactive}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-6 text-muted">{item.body}</p>
                </div>
              </article>
            );
          })}

          <article className="flex items-start gap-3.5 rounded-2xl border border-line bg-ivory/60 p-4 sm:col-span-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-accent">
              <Medal size={18} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">{rules.tiers.title}</h3>
                <span className="badge badge-success">{rules.active}</span>
              </div>
              <ul className="mt-2 grid gap-1.5 text-[13px] leading-6 text-muted sm:grid-cols-3">
                <li>{rules.tiers.bronze}</li>
                <li>
                  {rules.tiers.silver(
                    ctx.program.tierSilverAt,
                    ctx.program.tierSilverBonus,
                    silverUnit,
                  )}
                </li>
                <li>
                  {rules.tiers.gold(ctx.program.tierGoldAt, ctx.program.tierGoldBonus, goldUnit)}
                </li>
              </ul>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
