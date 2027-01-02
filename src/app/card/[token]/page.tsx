import {
  BellRing,
  Cake,
  Check,
  Clock,
  ExternalLink,
  Gift,
  Medal,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { AutoRefresh } from "@/components/auto-refresh";
import { CopyButton } from "@/components/copy-button";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { LoyaltyCard } from "@/components/loyalty-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Alert } from "@/components/ui/alert";
import { markRunOpenedAction } from "@/actions/card-notifications";
import { getClientCardNotifications } from "@/lib/automations";
import { normalizeHex } from "@/lib/brand";
import {
  formatDateLong,
  formatDateTime,
  formatWeekdays,
  initials,
  progressPercent,
  unitLabel,
} from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { getPublicCardByToken } from "@/lib/loyalty";
import { formatMinutes, parseHappyHourDays } from "@/lib/program-rules";
import { getOrigin } from "@/lib/url";
import { CardNotificationPrefs } from "./card-notification-prefs";

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const { locale, t } = await getI18n();
  const copy = t.card.page;
  const card = await getPublicCardByToken(token);
  if (!card) return { title: copy.meta.notFound, robots: { index: false, follow: false } };
  return {
    title: copy.meta.title(card.merchant.name),
    description: copy.meta.description(
      card.merchant.name,
      card.balance,
      unitLabel(card.program.mode, card.balance, locale),
    ),
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function CardPage({ params, searchParams }: Props) {
  const { token } = await params;
  const sp = await searchParams;
  const { locale, t } = await getI18n();
  const copy = t.card.page;
  const [card, notifications] = await Promise.all([
    getPublicCardByToken(token),
    getClientCardNotifications(token),
  ]);
  if (!card) notFound();

  const { merchant, program, rewards, balance, code } = card;
  const color = normalizeHex(merchant.brandColor);
  const isNew = sp.new === "1";
  const isReturning = sp.returning === "1";
  const isStamps = program.mode === "stamps";
  const goal = rewards.featured?.cost ?? program.stampGoal;
  const tierNames = t.common.tiers;
  const tierLine = card.nextTier
    ? copy.how.tierProgress(tierNames[card.tier], tierNames[card.nextTier.tier], card.nextTier.remaining)
    : copy.how.tierTop(tierNames[card.tier]);

  const ruleItems: { key: string; icon: typeof Gift; text: string }[] = [];
  if (program.welcomeBonus > 0) {
    ruleItems.push({
      key: "welcome",
      icon: Gift,
      text: copy.rules.welcome(program.welcomeBonus, unitLabel(program.mode, program.welcomeBonus, locale)),
    });
  }
  if (program.birthdayBonus > 0) {
    ruleItems.push({
      key: "birthday",
      icon: Cake,
      text: copy.rules.birthday(program.birthdayBonus, unitLabel(program.mode, program.birthdayBonus, locale)),
    });
  }
  if (program.happyHourEnabled) {
    ruleItems.push({
      key: "happyHour",
      icon: Clock,
      text: copy.rules.happyHour(
        formatWeekdays(parseHappyHourDays(program.happyHourDays), locale),
        formatMinutes(program.happyHourStartMinute),
        formatMinutes(program.happyHourEndMinute),
      ),
    });
  }
  if (
    card.referral &&
    (card.referral.referrerBonus > 0 || card.referral.refereeBonus > 0)
  ) {
    ruleItems.push({
      key: "referral",
      icon: Users,
      text: copy.rules.referral(
        card.referral.referrerBonus,
        unitLabel(program.mode, card.referral.referrerBonus || 1, locale),
        card.referral.refereeBonus,
        unitLabel(program.mode, card.referral.refereeBonus || 1, locale),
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

  const qrSvg = await QRCode.toString(`JAIZA:${code}`, {
    type: "svg",
    margin: 1,
    width: 216,
    errorCorrectionLevel: "M",
    color: { dark: "#1C1B18", light: "#FFFFFF" },
  });

  const referralLink = card.referral
    ? `${await getOrigin()}/j/${card.location.slug}?ref=${code}`
    : null;
  const referralUnitReferee = card.referral
    ? unitLabel(program.mode, card.referral.refereeBonus || 1, locale)
    : "";
  const referralUnitReferrer = card.referral
    ? unitLabel(program.mode, card.referral.referrerBonus || 1, locale)
    : "";

  return (
    <div className="min-h-screen bg-ivory">
      {/* Top bar */}
      <header className="glass-header sticky top-3 z-30 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-5xl items-center justify-between gap-3 rounded-full px-3.5">
        <span className="flex min-w-0 items-center gap-2.5 ps-1">
          {merchant.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={merchant.logoUrl} alt="" className="h-7 w-7 shrink-0 rounded-lg object-cover" />
          ) : (
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
              style={{ background: color }}
            >
              {initials(merchant.name)}
            </span>
          )}
          <span className="truncate text-sm font-semibold text-ink">{merchant.name}</span>
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <AutoRefresh />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-5">
        {/* Contextual banner */}
        {isNew ? (
          <div className="mb-6 animate-fade-up">
            <Alert tone="success">
              <p className="font-semibold">{copy.newBanner.title}</p>
              <p className="mt-0.5">{copy.newBanner.body}</p>
            </Alert>
          </div>
        ) : isReturning ? (
          <div className="mb-6 animate-fade-up">
            <Alert tone="info">
              <p className="font-semibold">{copy.returningBanner.title}</p>
              <p className="mt-0.5">{copy.returningBanner.body}</p>
            </Alert>
          </div>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          {/* Left: the card + how to earn */}
          <div className="min-w-0 space-y-6">
            <div className="animate-fade-up">
              <LoyaltyCard
                locale={locale}
                merchantName={merchant.name}
                logoUrl={merchant.logoUrl}
                brandColor={color}
                tagline={merchant.tagline}
                city={merchant.city}
                mode={program.mode}
                creditAmount={program.creditAmount}
                stampGoal={program.stampGoal}
                balance={balance}
                code={code}
                summary={rewards}
                memberSince={card.createdAt}
                eyebrow={copy.eyebrow}
                tier={card.tier}
                animate
              />
            </div>

            {/* How to earn */}
            <section className="card p-5 sm:p-6">
              <p className="eyebrow">{copy.how.eyebrow}</p>
              <div className="mt-4 flex items-start gap-4">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
                  style={{ background: color }}
                >
                  <Sparkles size={20} aria-hidden />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-ink">
                    {isStamps
                      ? copy.how.stamps(program.creditAmount, unitLabel("stamps", program.creditAmount, locale))
                      : copy.how.points(program.creditAmount)}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    {rewards.ready && rewards.featured
                      ? copy.how.ready(rewards.featured.title)
                      : rewards.featured
                        ? copy.how.remaining(
                            rewards.remaining,
                            unitLabel(program.mode, rewards.remaining, locale),
                            rewards.featured.title,
                          )
                        : copy.how.noRewards}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-5 font-medium text-accent-strong">
                    {tierLine}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-2.5 border-t border-line pt-4 text-[13px] leading-5 text-muted sm:grid-cols-3">
                <p className="flex items-center gap-2">
                  <Check size={14} className="text-accent" strokeWidth={3} aria-hidden />
                  {copy.how.noApp}
                </p>
                <p className="flex items-center gap-2">
                  <Check size={14} className="text-accent" strokeWidth={3} aria-hidden />
                  {copy.how.memberSince(formatDateLong(card.createdAt, undefined, locale))}
                </p>
                <p className="flex items-center gap-2">
                  <Check size={14} className="text-accent" strokeWidth={3} aria-hidden />
                  {copy.how.visits(card.visitsCount)}
                </p>
              </div>
            </section>

            {/* Web card inbox */}
            <section className="card p-5 sm:p-6" data-testid="card-inbox">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">{copy.inbox.eyebrow}</p>
                  <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                    {copy.inbox.title}
                  </h2>
                </div>
                <BellRing size={20} className="shrink-0 text-saffron-strong" aria-hidden />
              </div>
              {notifications.inbox.length === 0 ? (
                <p className="mt-4 text-sm leading-6 text-muted">{copy.inbox.empty}</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {notifications.inbox.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-2xl bg-ivory p-4 ring-1 ring-line"
                      data-testid="card-inbox-item"
                    >
                      <p className="text-[13px] leading-6 whitespace-pre-line text-ink">
                        {item.message}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
                        <span>{formatDateTime(item.sentAt, card.location.timezone, locale)}</span>
                        <span aria-hidden>·</span>
                        {item.openedAt ? (
                          <span>
                            {copy.inbox.openedAt(
                              formatDateTime(item.openedAt, card.location.timezone, locale),
                            )}
                          </span>
                        ) : (
                          <form action={markRunOpenedAction}>
                            <input type="hidden" name="token" value={token} />
                            <input type="hidden" name="runId" value={item.id} />
                            <button
                              type="submit"
                              className="inline-flex cursor-pointer items-center gap-1 font-semibold text-accent hover:underline"
                            >
                              <Check size={13} aria-hidden />
                              {copy.inbox.markRead}
                            </button>
                          </form>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Programme rules */}
            <section className="card p-5 sm:p-6">
              <p className="eyebrow">{copy.rules.eyebrow}</p>
              <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                {copy.rules.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {ruleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.key} className="flex items-start gap-2.5 text-[13px] leading-5 text-ink">
                      <Icon size={15} className="mt-0.5 shrink-0 text-saffron-strong" aria-hidden />
                      <span>{item.text}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* Right: QR + rewards */}
          <div className="min-w-0 space-y-6">
            <section className="card p-5 text-center sm:p-6">
              <p className="eyebrow">{copy.qr.eyebrow}</p>
              <div className="mx-auto mt-4 w-fit rounded-3xl bg-white p-3 shadow-sm ring-1 ring-line">
                <div
                  className="[&>svg]:block [&>svg]:h-[196px] [&>svg]:w-[196px]"
                  aria-label={copy.qr.aria(code)}
                  role="img"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
              </div>
              <p className="mono mt-4 text-[22px] leading-none font-semibold tracking-[0.14em] text-ink">{code}</p>
              <p className="mt-2 text-[13px] leading-5 text-muted">{copy.qr.hint}</p>
              <div className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-muted">
                <QrCode size={14} aria-hidden />
                {copy.qr.personal}
              </div>
            </section>

            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">{copy.rewards.eyebrow}</p>
                  <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                    {copy.rewards.title}
                  </h2>
                </div>
                <Gift size={20} className="shrink-0 text-saffron-strong" aria-hidden />
              </div>

              {rewards.active.length === 0 ? (
                <p className="mt-4 text-sm leading-6 text-muted">{copy.rewards.empty}</p>
              ) : (
                <ul className="mt-5 space-y-5">
                  {rewards.active.map((reward) => {
                    const ready = balance >= reward.cost;
                    const percent = progressPercent(balance, reward.cost);
                    const missing = Math.max(0, reward.cost - balance);
                    return (
                      <li key={reward.id}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">{reward.title}</p>
                            {reward.description ? (
                              <p className="mt-0.5 text-[13px] leading-5 text-muted">{reward.description}</p>
                            ) : null}
                          </div>
                          <span className={`badge shrink-0 ${ready ? "badge-success" : "badge-neutral"}`}>
                            {ready ? copy.rewards.ready : `${missing} ${unitLabel(program.mode, missing, locale)}`}
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-ivory ring-1 ring-line">
                            <div
                              className={`h-full rounded-full transition-[width] duration-700 ${ready ? "bg-saffron" : "bg-mint"}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="mono w-[72px] shrink-0 text-end text-[12px] text-muted">
                            {Math.min(balance, reward.cost)} / {reward.cost}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {balance > goal && rewards.ready ? (
                <p className="mt-5 rounded-2xl bg-saffron-soft px-4 py-3 text-[13px] leading-5 text-saffron-strong">
                  {copy.rewards.multi}
                </p>
              ) : null}
            </section>

            {card.referral && referralLink ? (
              <section className="card p-5 sm:p-6" data-testid="card-referral">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">{copy.referral.eyebrow}</p>
                    <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                      {copy.referral.title}
                    </h2>
                  </div>
                  <Users size={20} className="shrink-0 text-saffron-strong" aria-hidden />
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">
                  {copy.referral.body(
                    card.referral.referrerBonus,
                    referralUnitReferrer,
                    card.referral.refereeBonus,
                    referralUnitReferee,
                  )}
                </p>
                <p className="mt-4 text-[12px] font-medium text-muted">
                  {copy.referral.linkLabel}
                </p>
                <div className="mt-1.5 rounded-xl border border-line-strong/70 bg-ivory px-3.5 py-2.5 shadow-[inset_0_1px_2px_rgba(28,27,24,0.04)]">
                  <p
                    dir="ltr"
                    className="mono text-start text-[12px] leading-5 break-all text-ink select-all"
                    data-testid="referral-link"
                  >
                    {referralLink}
                  </p>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <CopyButton
                    value={referralLink}
                    label={copy.referral.copy}
                    copiedLabel={copy.referral.copied}
                  />
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      copy.referral.shareText(merchant.name, referralLink),
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    {copy.referral.whatsapp}
                  </a>
                </div>
                <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-[12px] leading-5 text-muted">
                  <p className="font-medium text-ink" data-testid="referral-stats">
                    {copy.referral.stats(
                      card.referral.filleulCount,
                      card.referral.pendingCount,
                      card.referral.bonusEarned,
                      unitLabel(program.mode, card.referral.bonusEarned || 1, locale),
                    )}
                  </p>
                  {card.referral.referrerCode ? (
                    <p>{copy.referral.referredBy(card.referral.referrerCode)}</p>
                  ) : null}
                  <p>{copy.referral.note}</p>
                </div>
              </section>
            ) : null}

            {card.googleReview ? (
              <section className="card p-5 sm:p-6" data-testid="card-google-review">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">{copy.googleReview.eyebrow}</p>
                    <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                      {copy.googleReview.title}
                    </h2>
                  </div>
                  <Star size={20} className="shrink-0 text-saffron-strong" aria-hidden />
                </div>

                {card.googleReview.invitedThisPeriod ? (
                  <div className="mt-4" data-testid="card-google-review-invited">
                    <p className="text-sm font-semibold text-ink">{copy.googleReview.invitedTitle}</p>
                    <p className="mt-1 text-[13px] leading-5 text-muted">
                      {copy.googleReview.invitedBody}
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="mt-3 text-sm leading-6 text-muted">
                      {copy.googleReview.body(merchant.name)}
                    </p>
                    <form
                      action={`/card/${token}/review`}
                      method="post"
                      target="_blank"
                      className="mt-4"
                    >
                      <button type="submit" className="btn btn-primary w-full sm:w-auto">
                        <ExternalLink size={15} className="rtl:-scale-x-100" aria-hidden />
                        {copy.googleReview.cta}
                      </button>
                    </form>
                    <p className="mt-3 text-[12px] leading-5 text-muted">{copy.googleReview.note}</p>
                  </>
                )}
              </section>
            ) : null}

            <CardNotificationPrefs token={token} prefs={notifications.prefs} />

            <div className="flex items-start gap-2.5 rounded-2xl bg-mint-mist px-4 py-3.5 text-[12px] leading-5 text-accent-strong ring-1 ring-accent/10">
              <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden />
              <p>{copy.privacy}</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 py-7 text-center text-[12px] leading-5 text-muted sm:flex-row sm:text-start">
          <JaizaLogo href="/" size={24} className="scale-90" />
          <p>
            <Link href="/conditions" className="hover:text-ink">
              {copy.footer.conditions}
            </Link>{" "}
            ·{" "}
            <Link href="/confidentialite" className="hover:text-ink">
              {copy.footer.privacy}
            </Link>{" "}
            · {copy.footer.question(merchant.name)}
          </p>
        </div>
      </footer>
    </div>
  );
}
