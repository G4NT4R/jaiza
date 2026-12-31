import { and, eq, sql } from "drizzle-orm";
import {
  ArrowDown,
  Cake,
  Check,
  Clock,
  Gift,
  MapPin,
  Medal,
  Smartphone,
  Sparkles,
  Stamp,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo, JaizaMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { FREE_CLIENT_LIMIT } from "@/lib/constants";
import { normalizeHex, shadeHex } from "@/lib/brand";
import { normalizeClientCode } from "@/lib/crypto";
import { formatWeekdays, initials, unitLabel } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { getPublicProgramBySlug } from "@/lib/loyalty";
import { formatMinutes, parseHappyHourDays } from "@/lib/program-rules";
import { JoinForm } from "./join-form";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { t } = await getI18n();
  const context = await getPublicProgramBySlug(slug);
  if (!context) return { title: t.join.meta.notFound };
  return {
    title: t.join.meta.title(context.merchant.name),
    description:
      context.merchant.tagline ?? t.join.meta.descriptionFallback(context.merchant.name),
  };
}

export default async function JoinPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const { locale, t } = await getI18n();
  const copy = t.join;
  const context = await getPublicProgramBySlug(slug);
  if (!context) notFound();

  const { merchant, location, program, rewards, isPro } = context;

  // Referral link (?ref=C-XXXXXX): only honoured while the option is enabled and
  // when the code belongs to a client of this programme.
  let inviter: { code: string; refereeBonus: number } | null = null;
  const rawRef = typeof sp.ref === "string" ? sp.ref.trim() : "";
  if (program.referralEnabled && rawRef.length > 0) {
    const normalizedRef = normalizeClientCode(rawRef);
    if (normalizedRef.length >= 4) {
      const referrerRows = await db
        .select({ code: clients.code })
        .from(clients)
        .where(and(eq(clients.locationId, location.id), eq(clients.code, normalizedRef)))
        .limit(1);
      const referrer = referrerRows[0];
      if (
        referrer &&
        (program.referralReferrerBonus > 0 || program.referralRefereeBonus > 0)
      ) {
        inviter = { code: referrer.code, refereeBonus: Math.max(0, program.referralRefereeBonus) };
      }
    }
  }
  const countRows = await db
    .select({ value: sql<number>`count(*)` })
    .from(clients)
    .where(eq(clients.locationId, location.id));
  const clientCount = countRows[0]?.value ?? 0;
  const full = !isPro && clientCount >= FREE_CLIENT_LIMIT;

  const color = normalizeHex(merchant.brandColor);
  const dark = shadeHex(color, 0.7);
  const isStamps = program.mode === "stamps";
  const cheapest = rewards[0] ?? null;
  const goal = cheapest?.cost ?? program.stampGoal;

  const stepUnit = unitLabel(program.mode, program.creditAmount, locale);
  const steps = [
    { icon: Smartphone, title: copy.steps.items[0].title, body: copy.steps.items[0].body(stepUnit) },
    {
      icon: Stamp,
      title: copy.steps.items[1].title,
      body: copy.steps.items[1].body(stepUnit),
    },
    { icon: Gift, title: copy.steps.items[2].title, body: copy.steps.items[2].body(stepUnit) },
  ];

  const happyHourDays = parseHappyHourDays(program.happyHourDays);
  const ruleItems: { key: string; icon: typeof Gift; text: string }[] = [];
  if (program.welcomeBonus > 0) {
    ruleItems.push({
      key: "welcome",
      icon: Gift,
      text: copy.rules.welcome(
        program.welcomeBonus,
        unitLabel(program.mode, program.welcomeBonus, locale),
      ),
    });
  }
  if (program.birthdayBonus > 0) {
    ruleItems.push({
      key: "birthday",
      icon: Cake,
      text: copy.rules.birthday(
        program.birthdayBonus,
        unitLabel(program.mode, program.birthdayBonus, locale),
      ),
    });
  }
  if (program.happyHourEnabled) {
    ruleItems.push({
      key: "happyHour",
      icon: Clock,
      text: copy.rules.happyHour(
        formatWeekdays(happyHourDays, locale),
        formatMinutes(program.happyHourStartMinute),
        formatMinutes(program.happyHourEndMinute),
      ),
    });
  }
  if (
    program.referralEnabled &&
    (program.referralReferrerBonus > 0 || program.referralRefereeBonus > 0)
  ) {
    ruleItems.push({
      key: "referral",
      icon: Users,
      text: copy.rules.referral(
        program.referralReferrerBonus,
        unitLabel(program.mode, program.referralReferrerBonus || 1, locale),
        program.referralRefereeBonus,
        unitLabel(program.mode, program.referralRefereeBonus || 1, locale),
      ),
    });
  }
  ruleItems.push(
    {
      key: "tierSilver",
      icon: Medal,
      text: copy.rules.tierSilver(
        program.tierSilverAt,
        program.tierSilverBonus,
        unitLabel(program.mode, program.tierSilverBonus || 1, locale),
      ),
    },
    {
      key: "tierGold",
      icon: Sparkles,
      text: copy.rules.tierGold(
        program.tierGoldAt,
        program.tierGoldBonus,
        unitLabel(program.mode, program.tierGoldBonus || 1, locale),
      ),
    },
  );

  return (
    <div className="min-h-screen bg-ivory">
      <header className="glass-header sticky top-3 z-40 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-3 rounded-full px-3 sm:px-4">
        <span className="inline-flex items-center gap-2 ps-1 text-[13px] font-medium text-ink">
          <JaizaMark size={24} />
          <span>
            {copy.header.poweredByBefore}
            <span className="font-semibold">{copy.header.poweredByBrand}</span>
          </span>
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-ivory px-3 py-1.5 text-[12px] font-medium text-muted ring-1 ring-line sm:inline-flex">
            <MapPin size={13} aria-hidden />
            {merchant.city}
          </span>
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Branded hero */}
      <section
        className="card-pattern relative isolate mt-3 overflow-hidden text-white"
        style={{ background: `linear-gradient(140deg, ${color} 0%, ${dark} 100%)` }}
      >
        <div className="card-sheen pointer-events-none absolute inset-0 -z-10" aria-hidden />
        <div className="mx-auto max-w-6xl px-5 pt-10 pb-24 sm:pt-14 sm:pb-28">
          <div className="flex items-center gap-4">
            {merchant.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={merchant.logoUrl}
                alt=""
                className="h-16 w-16 rounded-2xl bg-white object-cover shadow-pop ring-2 ring-white/30"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold tracking-wide ring-1 ring-white/25">
                {initials(merchant.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-white/75 uppercase">
                {copy.hero.eyebrow}
              </p>
              <h1 className="mt-1 truncate font-display text-3xl leading-tight font-semibold tracking-[-0.01em] sm:text-5xl">
                {merchant.name}
              </h1>
            </div>
          </div>
          <p className="mt-6 max-w-2xl font-display text-2xl leading-snug font-medium text-white/95 italic sm:text-[2rem]">
            {merchant.tagline ?? copy.hero.defaultTagline}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#rejoindre" className="btn btn-saffron btn-lg">
              {copy.hero.cta}
              <ArrowDown size={18} aria-hidden />
            </a>
            <span className="rounded-full bg-white/10 px-3.5 py-2 text-[13px] font-medium text-white/85 ring-1 ring-white/15">
              {isStamps
                ? copy.hero.stampsSummary(
                    program.creditAmount,
                    unitLabel("stamps", program.creditAmount, locale),
                    program.stampGoal,
                  )
                : copy.hero.pointsSummary(program.creditAmount)}
            </span>
          </div>
        </div>
      </section>

      <main className="mx-auto -mt-12 max-w-6xl px-5 pb-20">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
          {/* Explanation column */}
          <div className="space-y-6">
            {/* Stamps preview */}
            <section className="card p-6 sm:p-7">
              <p className="eyebrow">{copy.card.eyebrow}</p>
              <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-ink sm:text-[1.8rem]">
                {isStamps ? copy.card.stampsTitle : copy.card.pointsTitle}
              </h2>
              <p className="mt-2 max-w-lg text-[15px] leading-7 text-muted">
                {isStamps
                  ? copy.card.stampsBody(
                      program.creditAmount,
                      unitLabel("stamps", program.creditAmount, locale),
                    )
                  : copy.card.pointsBody(program.creditAmount)}
              </p>

              {isStamps ? (
                <div className="mt-6 rounded-3xl bg-ivory p-5 ring-1 ring-line">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">
                      {goal} {unitLabel("stamps", goal, locale)} →{" "}
                      {cheapest ? cheapest.title : copy.card.rewardFallback}
                    </p>
                    <span className="badge badge-mint">
                      <Stamp size={12} aria-hidden />
                      {copy.card.cases(program.stampGoal)}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                    {Array.from({ length: Math.min(12, goal) }, (_, i) => (
                      <div
                        key={i}
                        className={
                          i < Math.min(3, Math.min(12, goal))
                            ? "flex aspect-square items-center justify-center rounded-full bg-mint text-white shadow-sm"
                            : "flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-line-strong/35 text-[12px] font-semibold text-muted/60"
                        }
                      >
                        {i < 3 ? (
                          <Check size={17} strokeWidth={3} aria-hidden />
                        ) : (
                          <span className="mono">{i + 1}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[12px] text-muted">{copy.card.sample(Math.min(12, goal))}</p>
                </div>
              ) : null}
            </section>

            {/* Programme perks */}
            {ruleItems.length > 0 ? (
              <section className="card p-6 sm:p-7">
                <p className="eyebrow">{copy.rules.eyebrow}</p>
                <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-ink">
                  {copy.rules.title}
                </h2>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {ruleItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.key}
                        className="flex items-start gap-2.5 rounded-2xl bg-ivory px-3.5 py-3 text-[13px] leading-5 text-ink ring-1 ring-line"
                      >
                        <Icon size={16} className="mt-0.5 shrink-0 text-saffron-strong" aria-hidden />
                        <span>{item.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}

            {/* Steps */}
            <section className="card p-6 sm:p-7">
              <p className="eyebrow">{copy.steps.eyebrow}</p>
              <ol className="mt-5 space-y-5">
                {steps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.title} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                        <Icon size={19} aria-hidden />
                      </span>
                      <div>
                        <p className="text-[15px] font-semibold text-ink">{step.title}</p>
                        <p className="mt-0.5 text-sm leading-6 text-muted">{step.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* Rewards */}
            <section className="card p-6 sm:p-7">
              <p className="eyebrow">{copy.rewards.eyebrow}</p>
              <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-ink">
                {copy.rewards.title}
              </h2>
              {rewards.length === 0 ? (
                <p className="mt-3 text-sm leading-6 text-muted">{copy.rewards.empty}</p>
              ) : (
                <ul className="mt-5 divide-y divide-line">
                  {rewards.map((reward, i) => (
                    <li key={reward.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-saffron-soft text-lg font-semibold text-saffron-strong">
                        {reward.cost}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[15px] font-semibold text-ink">{reward.title}</p>
                          {i === 0 ? <span className="badge badge-saffron">{copy.rewards.firstBadge}</span> : null}
                        </div>
                        {reward.description ? (
                          <p className="mt-0.5 text-sm leading-6 text-muted">{reward.description}</p>
                        ) : null}
                        <p className="mt-1 text-[12px] text-muted">
                          {copy.rewards.meta(
                            reward.cost,
                            unitLabel(program.mode, reward.cost, locale),
                            Math.ceil(reward.cost / program.creditAmount),
                          )}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Join column */}
          <div className="lg:sticky lg:top-24">
            <JoinForm
              slug={slug}
              collectEmail={program.collectEmail}
              full={full}
              mode={program.mode}
              creditAmount={program.creditAmount}
              merchantName={merchant.name}
              primaryLabel={full ? copy.form.primaryFull : copy.form.primary}
              referralCode={inviter?.code ?? ""}
              referralInvite={inviter}
            />
            <p className="mt-4 flex items-center justify-center gap-2 text-center text-[12px] text-muted">
              <Clock size={13} aria-hidden />
              {copy.aside.note}
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 text-[12px] leading-5 text-muted sm:flex-row">
          <JaizaLogo href="/" size={24} className="scale-90" />
          <p className="text-center sm:text-end">
            <a href="/conditions" className="hover:text-ink">
              {copy.footer.conditions}
            </a>{" "}
            ·{" "}
            <a href="/confidentialite" className="hover:text-ink">
              {copy.footer.privacy}
            </a>{" "}
            · {copy.footer.note}
          </p>
        </div>
      </footer>
    </div>
  );
}
