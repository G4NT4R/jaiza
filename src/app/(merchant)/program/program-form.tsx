"use client";

import { Cake, Clock, Coins, Gift, Lock, Medal, Save, Stamp, Users } from "lucide-react";
import { useActionState, useState } from "react";
import { updateProgramAction } from "@/actions/program";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { STAMP_GOAL_MAX, STAMP_GOAL_MIN } from "@/lib/constants";
import { unitLabel, weekdayShort } from "@/lib/format";
import { useI18n } from "@/lib/i18n/provider";
import { WEEKDAYS } from "@/lib/program-rules";

export function ProgramForm({
  initial,
  clientsCount,
}: {
  initial: {
    mode: "stamps" | "points";
    creditAmount: number;
    stampGoal: number;
    minPurchaseCents: number;
    collectEmail: boolean;
    welcomeBonus: number;
    birthdayBonus: number;
    referralEnabled: boolean;
    referralReferrerBonus: number;
    referralRefereeBonus: number;
    referralCap: number;
    happyHourEnabled: boolean;
    happyHourDays: number[];
    happyHourStart: string;
    happyHourEnd: string;
    tierSilverAt: number;
    tierGoldAt: number;
    tierSilverBonus: number;
    tierGoldBonus: number;
  };
  clientsCount: number;
}) {
  const { locale, t } = useI18n();
  const form = t.merchantProgram.form;
  const [state, formAction] = useActionState(updateProgramAction, emptyFormState);
  const modeLocked = clientsCount > 0;
  const [mode, setMode] = useState<"stamps" | "points">(initial.mode);
  const [creditAmount, setCreditAmount] = useState(String(initial.creditAmount));
  const [stampGoal, setStampGoal] = useState(initial.stampGoal);
  const [minPurchase, setMinPurchase] = useState(
    initial.minPurchaseCents > 0 ? String(initial.minPurchaseCents / 100).replace(".", ",") : "0",
  );
  const [collectEmail, setCollectEmail] = useState(initial.collectEmail);
  const [welcomeBonus, setWelcomeBonus] = useState(String(initial.welcomeBonus));
  const [birthdayBonus, setBirthdayBonus] = useState(String(initial.birthdayBonus));
  const [referralEnabled, setReferralEnabled] = useState(initial.referralEnabled);
  const [referralReferrerBonus, setReferralReferrerBonus] = useState(
    String(initial.referralReferrerBonus),
  );
  const [referralRefereeBonus, setReferralRefereeBonus] = useState(
    String(initial.referralRefereeBonus),
  );
  const [referralCap, setReferralCap] = useState(String(initial.referralCap));
  const [happyHourEnabled, setHappyHourEnabled] = useState(initial.happyHourEnabled);
  const [happyHourDays, setHappyHourDays] = useState<number[]>(initial.happyHourDays);
  const [happyHourStart, setHappyHourStart] = useState(initial.happyHourStart);
  const [happyHourEnd, setHappyHourEnd] = useState(initial.happyHourEnd);
  const [tierSilverAt, setTierSilverAt] = useState(String(initial.tierSilverAt));
  const [tierGoldAt, setTierGoldAt] = useState(String(initial.tierGoldAt));
  const [tierSilverBonus, setTierSilverBonus] = useState(String(initial.tierSilverBonus));
  const [tierGoldBonus, setTierGoldBonus] = useState(String(initial.tierGoldBonus));

  const isStamps = mode === "stamps";

  const toggleDay = (day: number) => {
    setHappyHourDays((days) =>
      days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b),
    );
  };

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.ok ? <Alert tone="success">{state.message}</Alert> : null}
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}

      {/* Mode */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">{form.mode.title}</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">{form.mode.description}</p>
          </div>
          {modeLocked ? (
            <span className="badge badge-neutral shrink-0">
              <Lock size={12} aria-hidden />
              {form.mode.locked}
            </span>
          ) : null}
        </div>

        {modeLocked ? (
          <div className="mt-4">
            <Alert tone="info">{form.mode.lockedNote(clientsCount)}</Alert>
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={form.mode.groupLabel}>
          <label
            className={`flex items-start gap-3 rounded-2xl border-2 p-4 transition ${
              isStamps ? "border-accent bg-mint-mist" : "border-line bg-surface"
            } ${modeLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:border-line-strong/50"}`}
          >
            <input
              type="radio"
              name="mode"
              value="stamps"
              checked={isStamps}
              disabled={modeLocked}
              onChange={() => setMode("stamps")}
              className="mt-1 accent-accent"
            />
            <span>
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Stamp size={16} className="text-accent" aria-hidden />
                {form.mode.stamps.title}
              </span>
              <span className="mt-1 block text-[13px] leading-5 text-muted">
                {form.mode.stamps.description(stampGoal)}
              </span>
            </span>
          </label>
          <label
            className={`flex items-start gap-3 rounded-2xl border-2 p-4 transition ${
              !isStamps ? "border-accent bg-mint-mist" : "border-line bg-surface"
            } ${modeLocked ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:border-line-strong/50"}`}
          >
            <input
              type="radio"
              name="mode"
              value="points"
              checked={!isStamps}
              disabled={modeLocked}
              onChange={() => setMode("points")}
              className="mt-1 accent-accent"
            />
            <span>
              <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Coins size={16} className="text-accent" aria-hidden />
                {form.mode.points.title}
              </span>
              <span className="mt-1 block text-[13px] leading-5 text-muted">
                {form.mode.points.description}
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* Rhythm */}
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">{form.rhythm.title}</h2>
        <p className="mt-1 text-[13px] leading-6 text-muted">{form.rhythm.description}</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="program-credit">
              {isStamps ? form.rhythm.creditStamps : form.rhythm.creditPoints}
            </label>
            <input
              id="program-credit"
              name="creditAmount"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              step={1}
              required
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
              aria-invalid={fieldError(state, "creditAmount") ? true : undefined}
              className={`input ${fieldError(state, "creditAmount") ? "input-error" : ""}`}
            />
            {fieldError(state, "creditAmount") ? (
              <p className="field-error">{fieldError(state, "creditAmount")}</p>
            ) : (
              <p className="hint">
                {isStamps ? form.rhythm.creditStampsHint : form.rhythm.creditPointsHint}
              </p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="program-goal">
              {form.rhythm.goalLabel} <span className="font-semibold text-accent">{stampGoal}</span>
            </label>
            <input
              id="program-goal"
              name="stampGoal"
              type="range"
              min={STAMP_GOAL_MIN}
              max={STAMP_GOAL_MAX}
              step={1}
              value={stampGoal}
              onChange={(e) => setStampGoal(Number(e.target.value))}
              className="mt-3 w-full cursor-pointer accent-accent"
              aria-valuemin={STAMP_GOAL_MIN}
              aria-valuemax={STAMP_GOAL_MAX}
              aria-valuenow={stampGoal}
            />
            <div className="mt-1 flex justify-between text-[11px] text-muted">
              <span>{form.rhythm.cases(STAMP_GOAL_MIN)}</span>
              <span>{form.rhythm.cases(STAMP_GOAL_MAX)}</span>
            </div>
            {fieldError(state, "stampGoal") ? (
              <p className="field-error">{fieldError(state, "stampGoal")}</p>
            ) : (
              <p className="hint">
                {isStamps ? form.rhythm.goalStampsHint(stampGoal) : form.rhythm.goalPointsHint}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label className="label" htmlFor="program-min">
            {form.rhythm.minPurchaseLabel} <span className="font-normal text-muted">{form.optional}</span>
          </label>
          <div className="relative max-w-xs">
            <input
              id="program-min"
              name="minPurchaseMAD"
              type="text"
              inputMode="decimal"
              value={minPurchase}
              onChange={(e) => setMinPurchase(e.target.value)}
              aria-invalid={fieldError(state, "minPurchaseMAD") ? true : undefined}
              className={`input pe-14 ${fieldError(state, "minPurchaseMAD") ? "input-error" : ""}`}
            />
            <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-[13px] text-muted">
              MAD
            </span>
          </div>
          {fieldError(state, "minPurchaseMAD") ? (
            <p className="field-error">{fieldError(state, "minPurchaseMAD")}</p>
          ) : (
            <p className="hint">{form.rhythm.minPurchaseHint}</p>
          )}
        </div>
      </section>

      {/* Welcome & birthday bonuses */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-saffron-soft text-saffron-strong">
            <Gift size={18} aria-hidden />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-ink">{form.bonuses.title}</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">{form.bonuses.description}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="program-welcome">
              {form.bonuses.welcomeLabel}
            </label>
            <div className="relative">
              <input
                id="program-welcome"
                name="welcomeBonus"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                step={1}
                value={welcomeBonus}
                onChange={(e) => setWelcomeBonus(e.target.value)}
                aria-invalid={fieldError(state, "welcomeBonus") ? true : undefined}
                className={`input pe-24 ${fieldError(state, "welcomeBonus") ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-[13px] text-muted">
                {unitLabel(mode, Number(welcomeBonus) || 0, locale)}
              </span>
            </div>
            {fieldError(state, "welcomeBonus") ? (
              <p className="field-error">{fieldError(state, "welcomeBonus")}</p>
            ) : (
              <p className="hint">{form.bonuses.welcomeHint}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="program-birthday">
              <Cake size={14} className="inline text-saffron-strong" aria-hidden />{" "}
              {form.bonuses.birthdayLabel}
            </label>
            <div className="relative">
              <input
                id="program-birthday"
                name="birthdayBonus"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                step={1}
                value={birthdayBonus}
                onChange={(e) => setBirthdayBonus(e.target.value)}
                aria-invalid={fieldError(state, "birthdayBonus") ? true : undefined}
                className={`input pe-24 ${fieldError(state, "birthdayBonus") ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-[13px] text-muted">
                {unitLabel(mode, Number(birthdayBonus) || 0, locale)}
              </span>
            </div>
            {fieldError(state, "birthdayBonus") ? (
              <p className="field-error">{fieldError(state, "birthdayBonus")}</p>
            ) : (
              <p className="hint">{form.bonuses.birthdayHint}</p>
            )}
          </div>
        </div>
        <p className="mt-3 text-[12px] leading-5 text-muted">{form.bonuses.hint}</p>
      </section>

      {/* Happy hour */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-accent">
              <Clock size={18} aria-hidden />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">{form.happyHour.title}</h2>
              <p className="mt-1 text-[13px] leading-6 text-muted">{form.happyHour.description}</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={happyHourEnabled}
            aria-label={form.happyHour.toggle}
            onClick={() => setHappyHourEnabled((v) => !v)}
            className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
              happyHourEnabled ? "bg-mint" : "bg-line-strong/40"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                happyHourEnabled
                  ? "translate-x-[22px] rtl:-translate-x-[22px]"
                  : "translate-x-0.5 rtl:-translate-x-0.5"
              }`}
            />
          </button>
        </div>
        <input type="hidden" name="happyHourEnabled" value={happyHourEnabled ? "on" : "off"} />

        <div className="mt-5">
          <p className="label">{form.happyHour.daysLabel}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={form.happyHour.daysLabel}>
            {WEEKDAYS.map((day) => {
              const checked = happyHourDays.includes(day);
              return (
                <label
                  key={day}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition ${
                    checked
                      ? "border-accent bg-mint-mist text-accent-strong"
                      : "border-line bg-surface text-muted hover:border-line-strong/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    id={`program-happy-day-${day}`}
                    name="happyHourDays"
                    value={day}
                    checked={checked}
                    onChange={() => toggleDay(day)}
                    className="accent-accent"
                  />
                  {weekdayShort(day, locale)}
                </label>
              );
            })}
          </div>
          {fieldError(state, "happyHourDays") ? (
            <p className="field-error">{fieldError(state, "happyHourDays")}</p>
          ) : null}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="program-happy-start">
              {form.happyHour.startLabel}
            </label>
            <input
              id="program-happy-start"
              name="happyHourStart"
              type="time"
              value={happyHourStart}
              onChange={(e) => setHappyHourStart(e.target.value)}
              aria-invalid={fieldError(state, "happyHourStart") ? true : undefined}
              className={`input ${fieldError(state, "happyHourStart") ? "input-error" : ""}`}
            />
          </div>
          <div>
            <label className="label" htmlFor="program-happy-end">
              {form.happyHour.endLabel}
            </label>
            <input
              id="program-happy-end"
              name="happyHourEnd"
              type="time"
              value={happyHourEnd}
              onChange={(e) => setHappyHourEnd(e.target.value)}
              aria-invalid={fieldError(state, "happyHourEnd") ? true : undefined}
              className={`input ${fieldError(state, "happyHourEnd") ? "input-error" : ""}`}
            />
          </div>
        </div>
        {fieldError(state, "happyHourStart") ? (
          <p className="field-error">{fieldError(state, "happyHourStart")}</p>
        ) : (
          <p className="hint mt-3">{form.happyHour.hint}</p>
        )}
      </section>

      {/* Referral */}
      <section className="card p-5 sm:p-6" data-testid="program-referral">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-accent">
              <Users size={18} aria-hidden />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">{form.referral.title}</h2>
              <p className="mt-1 text-[13px] leading-6 text-muted">{form.referral.description}</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={referralEnabled}
            aria-label={form.referral.toggle}
            onClick={() => setReferralEnabled((v) => !v)}
            className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
              referralEnabled ? "bg-mint" : "bg-line-strong/40"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                referralEnabled
                  ? "translate-x-[22px] rtl:-translate-x-[22px]"
                  : "translate-x-0.5 rtl:-translate-x-0.5"
              }`}
            />
          </button>
        </div>
        <input type="hidden" name="referralEnabled" value={referralEnabled ? "on" : "off"} />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="program-referral-referrer">
              {form.referral.referrerLabel}
            </label>
            <div className="relative">
              <input
                id="program-referral-referrer"
                name="referralReferrerBonus"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                step={1}
                value={referralReferrerBonus}
                onChange={(e) => setReferralReferrerBonus(e.target.value)}
                aria-invalid={fieldError(state, "referralReferrerBonus") ? true : undefined}
                className={`input pe-24 ${fieldError(state, "referralReferrerBonus") ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-[13px] text-muted">
                {unitLabel(mode, Number(referralReferrerBonus) || 0, locale)}
              </span>
            </div>
            {fieldError(state, "referralReferrerBonus") ? (
              <p className="field-error">{fieldError(state, "referralReferrerBonus")}</p>
            ) : (
              <p className="hint">{form.referral.referrerHint}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="program-referral-referee">
              {form.referral.refereeLabel}
            </label>
            <div className="relative">
              <input
                id="program-referral-referee"
                name="referralRefereeBonus"
                type="number"
                inputMode="numeric"
                min={0}
                max={1000}
                step={1}
                value={referralRefereeBonus}
                onChange={(e) => setReferralRefereeBonus(e.target.value)}
                aria-invalid={fieldError(state, "referralRefereeBonus") ? true : undefined}
                className={`input pe-24 ${fieldError(state, "referralRefereeBonus") ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-[13px] text-muted">
                {unitLabel(mode, Number(referralRefereeBonus) || 0, locale)}
              </span>
            </div>
            {fieldError(state, "referralRefereeBonus") ? (
              <p className="field-error">{fieldError(state, "referralRefereeBonus")}</p>
            ) : (
              <p className="hint">{form.referral.refereeHint}</p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label className="label" htmlFor="program-referral-cap">
            {form.referral.capLabel}
          </label>
          <input
            id="program-referral-cap"
            name="referralCap"
            type="number"
            inputMode="numeric"
            min={0}
            max={100000}
            step={1}
            value={referralCap}
            onChange={(e) => setReferralCap(e.target.value)}
            aria-invalid={fieldError(state, "referralCap") ? true : undefined}
            className={`input max-w-xs ${fieldError(state, "referralCap") ? "input-error" : ""}`}
          />
          {fieldError(state, "referralCap") ? (
            <p className="field-error">{fieldError(state, "referralCap")}</p>
          ) : (
            <p className="hint">{form.referral.capHint}</p>
          )}
        </div>
        <p className="mt-3 text-[12px] leading-5 text-muted">{form.referral.hint}</p>
      </section>

      {/* Tiers */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-plum-soft text-plum-ink">
            <Medal size={18} aria-hidden />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-ink">{form.tiers.title}</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">{form.tiers.description}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="program-tier-silver-at">
              {form.tiers.silverAt}
            </label>
            <input
              id="program-tier-silver-at"
              name="tierSilverAt"
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              step={1}
              value={tierSilverAt}
              onChange={(e) => setTierSilverAt(e.target.value)}
              aria-invalid={fieldError(state, "tierSilverAt") ? true : undefined}
              className={`input ${fieldError(state, "tierSilverAt") ? "input-error" : ""}`}
            />
            {fieldError(state, "tierSilverAt") ? (
              <p className="field-error">{fieldError(state, "tierSilverAt")}</p>
            ) : null}
          </div>
          <div>
            <label className="label" htmlFor="program-tier-gold-at">
              {form.tiers.goldAt}
            </label>
            <input
              id="program-tier-gold-at"
              name="tierGoldAt"
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              step={1}
              value={tierGoldAt}
              onChange={(e) => setTierGoldAt(e.target.value)}
              aria-invalid={fieldError(state, "tierGoldAt") ? true : undefined}
              className={`input ${fieldError(state, "tierGoldAt") ? "input-error" : ""}`}
            />
            {fieldError(state, "tierGoldAt") ? (
              <p className="field-error">{fieldError(state, "tierGoldAt")}</p>
            ) : null}
          </div>
          <div>
            <label className="label" htmlFor="program-tier-silver-bonus">
              {form.tiers.silverBonus}
            </label>
            <div className="relative">
              <input
                id="program-tier-silver-bonus"
                name="tierSilverBonus"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                value={tierSilverBonus}
                onChange={(e) => setTierSilverBonus(e.target.value)}
                aria-invalid={fieldError(state, "tierSilverBonus") ? true : undefined}
                className={`input pe-28 ${fieldError(state, "tierSilverBonus") ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-[12px] text-muted">
                {form.tiers.unitSuffix(unitLabel(mode, 1, locale))}
              </span>
            </div>
            {fieldError(state, "tierSilverBonus") ? (
              <p className="field-error">{fieldError(state, "tierSilverBonus")}</p>
            ) : null}
          </div>
          <div>
            <label className="label" htmlFor="program-tier-gold-bonus">
              {form.tiers.goldBonus}
            </label>
            <div className="relative">
              <input
                id="program-tier-gold-bonus"
                name="tierGoldBonus"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                value={tierGoldBonus}
                onChange={(e) => setTierGoldBonus(e.target.value)}
                aria-invalid={fieldError(state, "tierGoldBonus") ? true : undefined}
                className={`input pe-28 ${fieldError(state, "tierGoldBonus") ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-[12px] text-muted">
                {form.tiers.unitSuffix(unitLabel(mode, 1, locale))}
              </span>
            </div>
            {fieldError(state, "tierGoldBonus") ? (
              <p className="field-error">{fieldError(state, "tierGoldBonus")}</p>
            ) : null}
          </div>
        </div>
        <p className="hint mt-3">{form.tiers.hint}</p>
      </section>

      {/* Email collection */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">{form.email.title}</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">{form.email.description}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={collectEmail}
            aria-label={form.email.title}
            onClick={() => setCollectEmail((v) => !v)}
            className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
              collectEmail ? "bg-mint" : "bg-line-strong/40"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                collectEmail
                  ? "translate-x-[22px] rtl:-translate-x-[22px]"
                  : "translate-x-0.5 rtl:-translate-x-0.5"
              }`}
            />
          </button>
        </div>
        {/* A single explicit value so the server action can tell "on" from "off". */}
        <input type="hidden" name="collectEmail" value={collectEmail ? "on" : "off"} />
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingText={form.saving} icon={<Save size={16} aria-hidden />}>
          {form.save}
        </SubmitButton>
        <p className="text-[13px] leading-5 text-muted">
          {form.currentSummary(
            initial.creditAmount,
            unitLabel(initial.mode, initial.creditAmount, locale),
            clientsCount,
          )}
        </p>
      </div>
      {isStamps !== (initial.mode === "stamps") ? (
        <p className="text-[12px] leading-5 text-muted">
          {form.modeSwitchNote(isStamps ? form.mode.stamps.title : form.mode.points.title)}
        </p>
      ) : null}
    </form>
  );
}
