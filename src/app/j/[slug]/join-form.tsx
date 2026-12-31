"use client";

import { ArrowRight, Cake, Gift, Mail, ShieldCheck, Stamp, UserRound, Users } from "lucide-react";
import { useActionState } from "react";
import { joinAction } from "@/actions/join";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState } from "@/lib/action-state";
import { monthName, unitLabel, type ProgramMode } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";

export function JoinForm({
  slug,
  collectEmail,
  full,
  mode,
  creditAmount,
  merchantName,
  primaryLabel,
  referralCode = "",
  referralInvite = null,
}: {
  slug: string;
  collectEmail: boolean;
  full: boolean;
  mode: ProgramMode;
  creditAmount: number;
  merchantName: string;
  primaryLabel: string;
  referralCode?: string;
  referralInvite?: { code: string; refereeBonus: number } | null;
}) {
  const [state, formAction] = useActionState(joinAction, emptyFormState);
  const { locale, t } = useI18n();
  const m = t.join.form;

  return (
    <div
      id="rejoindre"
      className="scroll-mt-28 rounded-[28px] border border-line bg-surface p-6 shadow-pop sm:p-8"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-saffron text-saffron-ink">
          <Gift size={21} aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-2xl leading-tight font-semibold text-ink">{m.heading}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{m.intro}</p>
        </div>
      </div>

      {referralInvite ? (
        <div
          className="mt-5 flex items-start gap-3 rounded-2xl bg-mint-mist px-4 py-3.5 text-[13px] leading-5 text-accent-strong ring-1 ring-accent/10"
          data-testid="join-referral-banner"
        >
          <Users size={17} className="mt-0.5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">
              {m.referralInvite(
                referralInvite.code,
                referralInvite.refereeBonus,
                unitLabel(mode, referralInvite.refereeBonus || 1, locale),
              )}
            </p>
            {referralInvite.refereeBonus > 0 ? (
              <p className="mt-0.5 text-[12px]">{m.referralInviteNote}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      {full ? (
        <div className="mt-6">
          <Alert tone="warning">
            <p className="font-semibold">{m.fullTitle}</p>
            <p className="mt-1">{m.fullBody(merchantName)}</p>
          </Alert>
        </div>
      ) : (
        <form action={formAction} className="mt-6 space-y-5" noValidate>
          <input type="hidden" name="slug" value={slug} />
          {referralCode ? (
            <input type="hidden" name="referralCode" value={referralCode} />
          ) : null}

          {/* Honeypot — hidden from humans, tempting to bots. */}
          <div className="sr-only" aria-hidden>
            <label htmlFor="website">{m.honeypotLabel}</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          {state.error ? <Alert tone="error">{state.error}</Alert> : null}

          <div>
            <label className="label" htmlFor="join-first-name">
              {m.firstNameLabel} <span className="font-normal text-muted">{m.optional}</span>
            </label>
            <div className="relative">
              <UserRound
                size={17}
                className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                id="join-first-name"
                name="firstName"
                type="text"
                autoComplete="given-name"
                maxLength={60}
                placeholder={m.firstNamePlaceholder}
                className="input ps-10"
                aria-describedby="join-first-name-hint"
              />
            </div>
            <p id="join-first-name-hint" className="hint">
              {m.firstNameHint}
            </p>
          </div>

          {collectEmail ? (
            <div>
              <label className="label" htmlFor="join-email">
                {m.emailLabel} <span className="font-normal text-muted">{m.optional}</span>
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  id="join-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder={m.emailPlaceholder}
                  className="input ps-10"
                  aria-describedby="join-email-hint"
                />
              </div>
              <p id="join-email-hint" className="hint">
                {m.emailHint}
              </p>
            </div>
          ) : null}

          <fieldset className="rounded-2xl border border-line bg-surface p-4">
            <legend className="label mb-0 flex items-center gap-1.5 px-1">
              <Cake size={14} className="text-saffron-strong" aria-hidden />
              {m.birthdayLabel} <span className="font-normal text-muted">{m.optional}</span>
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <label className="sr-only" htmlFor="join-birthday-month">
                  {m.birthdayMonthLabel}
                </label>
                <select
                  id="join-birthday-month"
                  name="birthdayMonth"
                  defaultValue=""
                  className="input"
                  aria-describedby="join-birthday-hint"
                >
                  <option value="">{m.birthdayMonthPlaceholder}</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                    <option key={month} value={month}>
                      {monthName(month, locale)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="sr-only" htmlFor="join-birthday-day">
                  {m.birthdayDayLabel}
                </label>
                <select
                  id="join-birthday-day"
                  name="birthdayDay"
                  defaultValue=""
                  className="input"
                  aria-describedby="join-birthday-hint"
                >
                  <option value="">{m.birthdayDayPlaceholder}</option>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p id="join-birthday-hint" className="hint">
              {m.birthdayHint}
            </p>
          </fieldset>

          <fieldset className="space-y-3 rounded-2xl bg-ivory p-4 ring-1 ring-line">
            <legend className="sr-only">{m.consentsLegend}</legend>
            <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-5 text-ink">
              <input type="checkbox" name="termsAccepted" required className="checkbox" />
              <span>
                {m.termsBefore}
                <a href="/conditions" target="_blank" rel="noreferrer" className="link">
                  {m.termsLink}
                </a>
                {m.termsAfter(merchantName)}
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-5 text-ink">
              <input type="checkbox" name="privacyAccepted" required className="checkbox" />
              <span>
                {m.privacyBefore}
                <a href="/confidentialite" target="_blank" rel="noreferrer" className="link">
                  {m.privacyLink}
                </a>
                {m.privacyAfter}
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-5 text-ink">
              <input type="checkbox" name="marketingOptIn" className="checkbox" />
              <span>
                {m.marketingBefore(merchantName)}
                <span className="text-muted">{m.marketingOptional}</span>
                {m.marketingAfter}
              </span>
            </label>
          </fieldset>

          <SubmitButton
            className="w-full"
            size="lg"
            pendingText={m.pending}
            icon={<ArrowRight size={18} className="rtl:-scale-x-100" aria-hidden />}
          >
            {primaryLabel}
          </SubmitButton>

          <div className="flex items-start gap-2.5 text-[12px] leading-5 text-muted">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <p>{m.existing}</p>
          </div>

          <p className="flex items-center justify-center gap-2 border-t border-line pt-4 text-[12px] text-muted">
            <Stamp size={14} className="text-saffron-strong" aria-hidden />
            {m.visitEquals(creditAmount, unitLabel(mode, creditAmount, locale))} ·{" "}
            {mode === "stamps" ? m.cardTypeStamps : m.cardTypePoints}
          </p>
        </form>
      )}
    </div>
  );
}
