import {
  ArrowRight,
  BarChart3,
  Check,
  Gift,
  Play,
  Plus,
  QrCode,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stamp,
  WifiOff,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import { loginDemoAction } from "@/actions/auth";
import { AnimatedStats } from "@/components/landing/animated-stats";
import { LandingCalculator } from "@/components/landing/calculator";
import { LanguageToggle } from "@/components/language-toggle";
import { LoyaltyCard } from "@/components/loyalty-card";
import { JaizaLogo } from "@/components/logo";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { BRAND_PRESETS } from "@/lib/brand";
import type { Locale } from "@/lib/i18n/config";
import type { LandingMessages } from "@/lib/i18n/messages/fr/landing";
import { getI18n } from "@/lib/i18n/server";
import type { RewardView } from "@/lib/reward-summary";

const OG_LOCALE = { fr: "fr_MA", en: "en_US", ar: "ar_MA" } as const;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const title = t.landing.meta.title;
  const description = t.landing.meta.description;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: "Jaiza",
      locale: OG_LOCALE[locale],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

const NAV_LINKS = [
  { href: "#fonctionnalites", key: "features" },
  { href: "#comment", key: "how" },
  { href: "#tarifs", key: "pricing" },
  { href: "#faq", key: "faq" },
] as const;

const FEATURE_ICONS = [Smartphone, Gift, ScanLine, WifiOff, BarChart3, ShieldCheck];

async function DemoQr() {
  const svg = await QRCode.toString("https://jaiza.app/j/cafe-zellige", {
    type: "svg",
    margin: 1,
    width: 132,
    errorCorrectionLevel: "M",
    color: { dark: "#0D5C4B", light: "#FFFFFF" },
  });
  return (
    <span
      className="block overflow-hidden rounded-xl bg-white p-1 shadow-sm ring-1 ring-line [&>svg]:h-28 [&>svg]:w-28"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function HeroCard({
  locale,
  card,
  rewards,
}: {
  locale: Locale;
  card: LandingMessages["hero"]["card"];
  rewards: RewardView[];
}) {
  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div
        className="absolute -inset-x-6 -top-8 bottom-2 -z-10 rounded-[44px] bg-mint-soft/80 rotate-[-5deg]"
        aria-hidden
      />
      <div
        className="absolute -end-4 -bottom-6 -z-10 h-44 w-44 rounded-full bg-saffron-soft blur-2xl"
        aria-hidden
      />
      <div className="relative animate-fade-up">
        <LoyaltyCard
          locale={locale}
          merchantName="Café Zellige"
          brandColor="#5B2A56"
          tagline={card.tagline}
          mode="stamps"
          creditAmount={1}
          stampGoal={8}
          balance={5}
          rewards={rewards}
          code="C-7K2M9Q"
          memberSince={Date.UTC(2026, 9, 12)}
          animate
          className="rotate-[-2.2deg] transition duration-500 hover:rotate-0"
        />
      </div>

      <div className="animate-float absolute -top-5 -end-3 hidden items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-pop sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron text-saffron-ink">
          <Sparkles size={15} aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold text-muted">{card.readyMerchant}</p>
          <p className="text-[13px] font-semibold text-ink">{card.readyLabel}</p>
        </div>
      </div>

      <div className="animate-float absolute -bottom-6 -start-2 flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-pop [animation-delay:1.4s] sm:-start-8">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mint text-white">
          <Stamp size={15} aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold text-muted">{card.counterLabel}</p>
          <p className="text-[13px] font-semibold text-ink">{card.counterDetail}</p>
        </div>
      </div>
    </div>
  );
}

function MiniBrandCard({
  name,
  tagline,
  color,
  mode,
  filled,
  goal,
  balance,
  labels,
}: {
  name: string;
  tagline: string;
  color: string;
  mode: "stamps" | "points";
  filled?: number;
  goal?: number;
  balance?: number;
  labels: LandingMessages["brand"]["cards"];
}) {
  return (
    <div
      className="card-pattern relative flex aspect-[1.55/1] flex-col justify-between overflow-hidden rounded-2xl p-4 text-white shadow-card"
      style={{ background: color }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-semibold">{name}</p>
        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase">
          {mode === "stamps" ? labels.mode.stamps : labels.mode.points}
        </span>
      </div>
      {mode === "stamps" ? (
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: goal ?? 8 }, (_, i) => (
            <span
              key={i}
              className={
                i < (filled ?? 0)
                  ? "flex h-5 w-5 items-center justify-center rounded-full bg-saffron text-saffron-ink"
                  : "h-5 w-5 rounded-full border border-dashed border-white/35"
              }
            >
              {i < (filled ?? 0) ? <Check size={11} strokeWidth={3} aria-hidden /> : null}
            </span>
          ))}
        </div>
      ) : (
        <div>
          <p className="font-display text-3xl leading-none font-semibold">{balance ?? 120}</p>
          <p className="mt-1 text-[11px] text-white/80">{labels.pointsSuffix}</p>
        </div>
      )}
      <p className="truncate text-[10px] text-white/80">{tagline}</p>
    </div>
  );
}

export default async function LandingPage() {
  const { locale, t } = await getI18n();
  const copy = t.landing;
  const costs = [8, 12, 20];
  const demoRewards: RewardView[] = copy.demoRewards.map((reward, index) => ({
    id: `demo-${index + 1}`,
    title: reward.title,
    description: reward.description,
    cost: costs[index] ?? 8,
  }));

  return (
    <div className="min-h-screen overflow-x-clip bg-ivory">
      {/* ---------------- Header ---------------- */}
      <header className="glass-header sticky top-3 z-40 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-3 rounded-full px-3 sm:px-4">
        <JaizaLogo href="/" size={30} />
        <nav aria-label={copy.nav.label} className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted transition hover:text-ink"
            >
              {copy.nav[link.key]}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <Link href="/login" className="btn btn-ghost btn-sm hidden sm:inline-flex">
            {copy.header.login}
          </Link>
          <Link href="/signup" className="btn btn-primary btn-sm">
            {copy.header.signup}
          </Link>
        </div>
      </header>

      <main>
        {/* ---------------- Hero ---------------- */}
        <section className="relative">
          <div className="hero-glow pointer-events-none absolute inset-0 -z-10" aria-hidden />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-12 pb-20 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pt-20 lg:pb-28">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12px] font-medium text-muted shadow-card">
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden />
                {copy.hero.badge}
              </span>
              <h1 className="mt-6 font-display text-[2.65rem] leading-[1.04] font-semibold tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.15rem]">
                {copy.hero.titleBefore}
                <span className="relative inline-block text-accent italic">
                  {copy.hero.titleHighlight}
                  <svg
                    className="absolute -bottom-2 start-0 h-3 w-full text-saffron"
                    viewBox="0 0 220 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d="M2 8.5C48 3.5 132 2 218 6.5"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-[17px] leading-8 text-muted">{copy.hero.body}</p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup" className="btn btn-primary btn-lg">
                  {copy.hero.signup}
                  <ArrowRight size={18} className="rtl:-scale-x-100" aria-hidden />
                </Link>
                <form action={loginDemoAction}>
                  <SubmitButton
                    variant="secondary"
                    size="lg"
                    pendingText={copy.hero.demoPending}
                    icon={<Play size={17} aria-hidden />}
                  >
                    {copy.hero.demo}
                  </SubmitButton>
                </form>
              </div>
              <p className="mt-4 text-[13px] text-muted">
                {copy.hero.demoPrefix}
                <span className="mono text-ink">demo@jaiza.app</span> ·{" "}
                <span className="mono text-ink">demo1234</span>
                {copy.hero.demoSuffix}
              </p>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
                {copy.hero.bullets.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint-soft text-accent">
                      <Check size={12} strokeWidth={3} aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pb-6 lg:pb-0">
              <HeroCard locale={locale} card={copy.hero.card} rewards={demoRewards} />
            </div>
          </div>

          <div className="border-y border-line bg-surface/60">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-5 py-4 text-[13px] text-muted">
              <span className="font-medium text-ink">{copy.sectors.intro}</span>
              {copy.sectors.items.map((label, i) => (
                <span key={label} className="flex items-center gap-8">
                  {i > 0 ? <span className="hidden h-1 w-1 rounded-full bg-line-strong/50 sm:block" aria-hidden /> : null}
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- How it works ---------------- */}
        <section id="comment" className="scroll-mt-28 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">{copy.how.eyebrow}</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                {copy.how.title}
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">{copy.how.body}</p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <article className="card p-6">
                <div className="flex h-36 items-center justify-center gap-3 rounded-2xl bg-ivory">
                  {["#0D5C4B", "#5B2A56", "#1E3A5F", "#7A2E2E"].map((c, i) => (
                    <span
                      key={c}
                      className="flex h-14 w-10 items-end justify-center rounded-xl pb-2 shadow-sm ring-2 ring-white"
                      style={{ background: c, transform: `rotate(${[-8, -3, 3, 8][i]}deg)` }}
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-saffron" aria-hidden />
                    </span>
                  ))}
                </div>
                <p className="mt-6 mono text-xs font-semibold tracking-[0.18em] text-accent">01</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">{copy.how.steps[0].title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{copy.how.steps[0].body}</p>
              </article>

              <article className="card p-6">
                <div className="flex h-36 items-center justify-center gap-4 rounded-2xl bg-ivory">
                  <DemoQr />
                  <div className="hidden text-start sm:block">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
                      {copy.how.poster.eyebrow}
                    </p>
                    <p className="mt-1 font-display text-lg leading-tight font-semibold text-ink">
                      {copy.how.poster.line1}
                      <br />
                      {copy.how.poster.line2}
                    </p>
                    <p className="mt-1.5 text-[11px] text-muted">{copy.how.poster.note}</p>
                  </div>
                </div>
                <p className="mt-6 mono text-xs font-semibold tracking-[0.18em] text-accent">02</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">{copy.how.steps[1].title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{copy.how.steps[1].body}</p>
              </article>

              <article className="card p-6">
                <div className="flex h-36 flex-col items-center justify-center gap-3 rounded-2xl bg-ivory">
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 8 }, (_, i) => (
                      <span
                        key={i}
                        className={
                          i < 5
                            ? "flex h-7 w-7 items-center justify-center rounded-full bg-mint text-white shadow-sm"
                            : "h-7 w-7 rounded-full border-2 border-dashed border-line-strong/40"
                        }
                      >
                        {i < 5 ? <Check size={13} strokeWidth={3} aria-hidden /> : null}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs font-medium text-muted">{copy.how.progress}</p>
                </div>
                <p className="mt-6 mono text-xs font-semibold tracking-[0.18em] text-accent">03</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">{copy.how.steps[2].title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{copy.how.steps[2].body}</p>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------- Guided tour ---------------- */}
        <section id="visite" className="scroll-mt-28 py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1fr_0.82fr] lg:gap-16">
            <div>
              <p className="eyebrow">{copy.tour.eyebrow}</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                {copy.tour.title}
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">{copy.tour.body}</p>
              <ol className="mt-8 space-y-4">
                {copy.tour.steps.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-4">
                    <span className="mono mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint-soft text-xs font-semibold text-accent">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-[15px] font-semibold text-ink">{step.title}</p>
                      <p className="mt-1 text-sm leading-6 text-muted">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <form action={loginDemoAction} className="mt-8">
                <SubmitButton
                  variant="secondary"
                  pendingText={copy.tour.demoPending}
                  icon={<Play size={16} aria-hidden />}
                >
                  {copy.tour.demo}
                </SubmitButton>
              </form>
            </div>

            <div className="relative mx-auto w-full max-w-[360px]">
              <div
                className="absolute -inset-x-5 -top-6 bottom-4 -z-10 rotate-[3deg] rounded-[40px] bg-saffron-soft"
                aria-hidden
              />
              <div
                className="absolute -start-6 -bottom-4 -z-10 h-36 w-36 rounded-full bg-mint-soft blur-2xl"
                aria-hidden
              />
              <figure className="card overflow-hidden p-2.5 shadow-lift">
                <figcaption className="flex items-center justify-between gap-3 px-2 py-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-saffron" aria-hidden />
                    {copy.tour.badge}
                  </span>
                  <span className="mono text-[10px] text-muted">/j/cafe-zellige</span>
                </figcaption>
                <div className="overflow-hidden rounded-2xl bg-ivory">
                  <Image
                    src="/demo/guided-tour.gif"
                    width={390}
                    height={780}
                    unoptimized
                    alt={copy.tour.gifAlt}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full motion-reduce:hidden"
                  />
                  <Image
                    src="/demo/guided-tour-poster.png"
                    width={390}
                    height={780}
                    unoptimized
                    alt={copy.tour.gifAlt}
                    loading="lazy"
                    decoding="async"
                    className="hidden h-auto w-full motion-reduce:block"
                  />
                </div>
              </figure>
            </div>
          </div>
        </section>

        {/* ---------------- Features ---------------- */}
        <section id="fonctionnalites" className="scroll-mt-28 bg-surface/70 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <div className="max-w-2xl">
              <p className="eyebrow">{copy.features.eyebrow}</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                {copy.features.title}
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">{copy.features.body}</p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {copy.features.items.map((feature, index) => {
                const Icon = FEATURE_ICONS[index] ?? Smartphone;
                const highlight = index === 0;
                return (
                  <article
                    key={feature.title}
                    className={
                      highlight
                        ? "card relative overflow-hidden bg-mint p-7 text-white md:col-span-2 md:flex md:items-center md:gap-8"
                        : "card p-7"
                    }
                  >
                    {highlight ? (
                      <>
                        <div className="md:flex-1">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-saffron ring-1 ring-white/20">
                            <Icon size={21} aria-hidden />
                          </span>
                          <h3 className="mt-5 font-display text-2xl leading-tight font-semibold">{feature.title}</h3>
                          <p className="mt-3 text-[15px] leading-7 text-white/85">{feature.body}</p>
                        </div>
                        <div className="mt-6 shrink-0 md:mt-0">
                          <LoyaltyCard
                            locale={locale}
                            merchantName="Café Zellige"
                            brandColor="#5B2A56"
                            mode="stamps"
                            creditAmount={1}
                            stampGoal={8}
                            balance={8}
                            rewards={demoRewards}
                            code="C-7K2M9Q"
                            className="max-w-[260px] scale-[0.92] shadow-none"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                          <Icon size={21} aria-hidden />
                        </span>
                        <h3 className="mt-5 text-lg font-semibold text-ink">{feature.title}</h3>
                        <p className="mt-2 text-[15px] leading-7 text-muted">{feature.body}</p>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------- Brand ---------------- */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="eyebrow">{copy.brand.eyebrow}</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                {copy.brand.title}
              </h2>
              <p className="mt-5 text-[16px] leading-7 text-muted">{copy.brand.body}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 shadow-card">
                  {BRAND_PRESETS.map((preset) => (
                    <span
                      key={preset.hex}
                      title={preset.name}
                      className="h-6 w-6 rounded-full ring-2 ring-surface shadow-sm"
                      style={{ background: preset.hex }}
                    />
                  ))}
                  <span className="ms-1 text-xs font-medium text-muted">{copy.brand.yourColors}</span>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-saffron-soft px-3.5 py-2 text-xs font-semibold text-saffron-strong">
                  <Sparkles size={13} aria-hidden />
                  {copy.brand.contrast}
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:pt-8">
                <MiniBrandCard
                  name="Café Zellige"
                  tagline={copy.brand.cards.cafe.tagline}
                  color="#5B2A56"
                  mode="stamps"
                  filled={5}
                  goal={8}
                  labels={copy.brand.cards}
                />
              </div>
              <div className="space-y-4">
                <MiniBrandCard
                  name="Studio Nour"
                  tagline={copy.brand.cards.studio.tagline}
                  color="#1E3A5F"
                  mode="points"
                  balance={120}
                  labels={copy.brand.cards}
                />
                <MiniBrandCard
                  name="Épicerie Lalla"
                  tagline={copy.brand.cards.grocery.tagline}
                  color="#0D5C4B"
                  mode="stamps"
                  filled={8}
                  goal={8}
                  labels={copy.brand.cards}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Animated stats ---------------- */}
        <AnimatedStats locale={locale} copy={copy.stats} />

        {/* ---------------- Calculator ---------------- */}
        <LandingCalculator />

        {/* ---------------- Pricing ---------------- */}
        <section id="tarifs" className="scroll-mt-28 bg-surface/70 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">{copy.pricing.eyebrow}</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                {copy.pricing.titleLine1}
                <br />
                {copy.pricing.titleLine2}
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">{copy.pricing.body}</p>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl items-stretch gap-5 md:grid-cols-2">
              <article className="card flex flex-col p-7 sm:p-8">
                <p className="text-sm font-semibold text-accent">{copy.pricing.free.name}</p>
                <div className="mt-4 flex items-end gap-1.5">
                  <span className="font-display text-5xl leading-none font-semibold text-ink">
                    {copy.pricing.free.price}
                  </span>
                  <span className="pb-1 text-sm font-medium text-muted">{copy.pricing.free.period}</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">{copy.pricing.free.body}</p>
                <ul className="mt-6 space-y-3 text-sm text-ink">
                  {copy.pricing.free.features.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.5} aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="btn btn-secondary btn-lg mt-8 w-full">
                  {copy.pricing.free.cta}
                </Link>
              </article>

              <article className="relative flex flex-col overflow-hidden rounded-3xl bg-mint p-7 text-white shadow-lift sm:p-8">
                <div className="bg-zellige pointer-events-none absolute inset-0 opacity-60" aria-hidden />
                <div className="relative flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-saffron">{copy.pricing.pro.name}</p>
                    <span className="rounded-full bg-saffron px-2.5 py-1 text-[11px] font-semibold text-saffron-ink">
                      {copy.pricing.pro.badge}
                    </span>
                  </div>
                  <div className="mt-4 flex items-end gap-1.5">
                    <span className="font-display text-5xl leading-none font-semibold">
                      {copy.pricing.pro.price}
                    </span>
                    <span className="pb-1 text-sm font-medium text-white/80">{copy.pricing.pro.period}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-white/80">{copy.pricing.pro.yearly}</p>
                  <p className="mt-3 text-sm leading-6 text-white/85">{copy.pricing.pro.body}</p>
                  <ul className="mt-6 space-y-3 text-sm text-white">
                    {copy.pricing.pro.features.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check size={16} className="mt-0.5 shrink-0 text-saffron" strokeWidth={2.5} aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-8">
                    <Link href="/login" className="btn btn-saffron btn-lg w-full">
                      {copy.pricing.pro.cta}
                    </Link>
                    <p className="mt-3 text-center text-[12px] text-white/70">{copy.pricing.pro.note}</p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section id="faq" className="scroll-mt-28 py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="eyebrow">{copy.faq.eyebrow}</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.5rem]">
                {copy.faq.title}
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-muted">{copy.faq.body}</p>
              <form action={loginDemoAction} className="mt-6">
                <SubmitButton
                  variant="secondary"
                  pendingText={copy.faq.demoPending}
                  icon={<QrCode size={16} aria-hidden />}
                >
                  {copy.faq.demo}
                </SubmitButton>
              </form>
            </div>
            <div className="divide-y divide-line rounded-3xl border border-line bg-surface px-6 shadow-card sm:px-8">
              {copy.faq.items.map((item) => (
                <details key={item.q} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-start text-[16px] font-semibold text-ink">
                    {item.q}
                    <Plus
                      size={18}
                      className="shrink-0 text-accent transition duration-300 group-open:rotate-45"
                      aria-hidden
                    />
                  </summary>
                  <p className="pb-5 text-[15px] leading-7 text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Final CTA ---------------- */}
        <section className="pb-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="bg-zellige relative overflow-hidden rounded-[36px] px-6 py-14 text-center text-white sm:px-12 sm:py-16">
              <div className="relative mx-auto max-w-2xl">
                <p className="font-arabic text-2xl text-saffron" lang="ar" dir="rtl">
                  جائزة
                </p>
                <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] sm:text-5xl">
                  {copy.cta.title}
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-[16px] leading-7 text-white/85">{copy.cta.body}</p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link href="/signup" className="btn btn-saffron btn-lg">
                    {copy.cta.signup}
                    <ArrowRight size={18} className="rtl:-scale-x-100" aria-hidden />
                  </Link>
                  <form action={loginDemoAction}>
                    <SubmitButton
                      variant="on-brand"
                      size="lg"
                      pendingText={copy.cta.demoPending}
                      icon={<Play size={17} aria-hidden />}
                    >
                      {copy.cta.demo}
                    </SubmitButton>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <JaizaLogo href="/" size={34} />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted">{copy.footer.about}</p>
            <p className="mt-3 font-arabic text-sm text-muted" lang="ar" dir="rtl">
              جائزة · كل زيارة عندها جائزتها
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">{copy.footer.productTitle}</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <a href="#comment" className="transition hover:text-ink">
                  {copy.footer.product.how}
                </a>
              </li>
              <li>
                <a href="#fonctionnalites" className="transition hover:text-ink">
                  {copy.footer.product.features}
                </a>
              </li>
              <li>
                <a href="#visite" className="transition hover:text-ink">
                  {copy.footer.product.tour}
                </a>
              </li>
              <li>
                <a href="#calculateur" className="transition hover:text-ink">
                  {copy.footer.product.calculator}
                </a>
              </li>
              <li>
                <a href="#tarifs" className="transition hover:text-ink">
                  {copy.footer.product.pricing}
                </a>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-ink">
                  {copy.footer.product.merchantSpace}
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition hover:text-ink">
                  {copy.footer.product.signup}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">{copy.footer.infoTitle}</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/conditions" className="transition hover:text-ink">
                  {copy.footer.info.conditions}
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="transition hover:text-ink">
                  {copy.footer.info.privacy}
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className="transition hover:text-ink">
                  {copy.footer.info.notice}
                </Link>
              </li>
              <li>
                <Link href="/j/cafe-zellige" className="transition hover:text-ink">
                  {copy.footer.info.joinExample}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-[12px] leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>{copy.footer.copyright}</p>
            <p className="max-w-2xl sm:text-end">{copy.footer.disclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
