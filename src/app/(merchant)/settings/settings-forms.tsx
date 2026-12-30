"use client";

import { Building2, KeyRound, Save, Star, UserRound } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  changePasswordAction,
  updateGoogleReviewsAction,
  updateProfileAction,
} from "@/actions/settings";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { useI18n } from "@/lib/i18n/provider";

export function ProfileForm({
  initial,
}: {
  initial: { userName: string; email: string; merchantName: string; category: string; city: string };
}) {
  const [state, formAction] = useActionState(updateProfileAction, emptyFormState);
  const { t } = useI18n();
  const copy = t.merchantSettings.profileForm;
  const categories = t.merchantSettings.categories as Record<string, string>;
  const cities = t.merchantSettings.cities as Record<string, string>;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.ok ? <Alert tone="success">{state.message}</Alert> : null}
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="settings-user-name">
            <UserRound size={13} className="inline -mt-0.5 me-1 text-muted" aria-hidden />
            {copy.nameLabel}
          </label>
          <input
            id="settings-user-name"
            name="userName"
            type="text"
            required
            minLength={2}
            maxLength={80}
            defaultValue={initial.userName}
            autoComplete="name"
            aria-invalid={fieldError(state, "userName") ? true : undefined}
            className={`input ${fieldError(state, "userName") ? "input-error" : ""}`}
          />
          {fieldError(state, "userName") ? <p className="field-error">{fieldError(state, "userName")}</p> : null}
        </div>

        <div>
          <label className="label" htmlFor="settings-email">
            {copy.emailLabel}
          </label>
          <input
            id="settings-email"
            type="email"
            value={initial.email}
            readOnly
            disabled
            className="input cursor-not-allowed bg-ivory text-muted"
          />
          <p className="hint">{copy.emailHint}</p>
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Building2 size={16} className="text-accent" aria-hidden />
          {copy.merchantSection}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="settings-merchant-name">
            {copy.merchantNameLabel}
          </label>
          <input
            id="settings-merchant-name"
            name="merchantName"
            type="text"
            required
            minLength={2}
            maxLength={80}
            defaultValue={initial.merchantName}
            aria-invalid={fieldError(state, "merchantName") ? true : undefined}
            className={`input ${fieldError(state, "merchantName") ? "input-error" : ""}`}
          />
          {fieldError(state, "merchantName") ? (
            <p className="field-error">{fieldError(state, "merchantName")}</p>
          ) : (
            <p className="hint">{copy.merchantNameHint}</p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="settings-category">
            {copy.categoryLabel}
          </label>
          <select
            id="settings-category"
            name="category"
            defaultValue={initial.category}
            aria-invalid={fieldError(state, "category") ? true : undefined}
            className={`input ${fieldError(state, "category") ? "input-error" : ""}`}
          >
            {[...new Set([initial.category, ...CATEGORIES])].map((c) => (
              <option key={c} value={c}>
                {categories[c] ?? c}
              </option>
            ))}
          </select>
          {fieldError(state, "category") ? <p className="field-error">{fieldError(state, "category")}</p> : null}
        </div>

        <div>
          <label className="label" htmlFor="settings-city">
            {copy.cityLabel}
          </label>
          <select
            id="settings-city"
            name="city"
            defaultValue={initial.city}
            aria-invalid={fieldError(state, "city") ? true : undefined}
            className={`input ${fieldError(state, "city") ? "input-error" : ""}`}
          >
            {[...new Set([initial.city, ...CITIES])].map((c) => (
              <option key={c} value={c}>
                {cities[c] ?? c}
              </option>
            ))}
          </select>
          {fieldError(state, "city") ? <p className="field-error">{fieldError(state, "city")}</p> : null}
        </div>
      </div>

      <SubmitButton pendingText={copy.pending} icon={<Save size={16} aria-hidden />}>
        {copy.submit}
      </SubmitButton>
    </form>
  );
}

export function GoogleReviewForm({
  initial,
}: {
  initial: { enabled: boolean; url: string };
}) {
  const [state, formAction] = useActionState(updateGoogleReviewsAction, emptyFormState);
  const { t } = useI18n();
  const copy = t.merchantSettings.googleReviewForm;

  return (
    <form action={formAction} className="space-y-5" noValidate data-testid="google-review-form">
      {state.ok ? <Alert tone="success">{state.message}</Alert> : null}
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}

      <div className="rounded-2xl bg-ivory p-4 ring-1 ring-line">
        <label
          className="flex cursor-pointer items-start gap-3"
          htmlFor="settings-google-review-enabled"
        >
          <input
            id="settings-google-review-enabled"
            name="enabled"
            type="checkbox"
            defaultChecked={initial.enabled}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-accent"
          />
          <span>
            <span className="block text-sm font-medium text-ink">{copy.enabledLabel}</span>
            <span className="mt-1 block text-[12px] leading-5 text-muted">{copy.enabledHint}</span>
          </span>
        </label>
      </div>

      <div>
        <label className="label" htmlFor="settings-google-review-url">
          {copy.urlLabel}
        </label>
        <input
          id="settings-google-review-url"
          name="url"
          type="url"
          inputMode="url"
          maxLength={500}
          defaultValue={initial.url}
          placeholder={copy.urlPlaceholder}
          aria-invalid={fieldError(state, "url") ? true : undefined}
          className={`input ${fieldError(state, "url") ? "input-error" : ""}`}
        />
        {fieldError(state, "url") ? (
          <p className="field-error">{fieldError(state, "url")}</p>
        ) : (
          <p className="hint">{copy.urlHint}</p>
        )}
      </div>

      <SubmitButton pendingText={copy.pending} icon={<Star size={16} aria-hidden />}>
        {copy.submit}
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, emptyFormState);
  const formRef = useRef<HTMLFormElement | null>(null);
  const [show, setShow] = useState(false);
  const { t } = useI18n();
  const copy = t.merchantSettings.passwordForm;

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-5" noValidate>
      {state.ok ? <Alert tone="success">{state.message}</Alert> : null}
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}

      <div>
        <label className="label" htmlFor="password-current">
          {copy.currentLabel}
        </label>
        <input
          id="password-current"
          name="current"
          type={show ? "text" : "password"}
          required
          autoComplete="current-password"
          aria-invalid={fieldError(state, "current") ? true : undefined}
          className={`input ${fieldError(state, "current") ? "input-error" : ""}`}
        />
        {fieldError(state, "current") ? <p className="field-error">{fieldError(state, "current")}</p> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="password-next">
            {copy.newLabel}
          </label>
          <input
            id="password-next"
            name="next"
            type={show ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={fieldError(state, "next") ? true : undefined}
            aria-describedby="password-next-hint"
            className={`input ${fieldError(state, "next") ? "input-error" : ""}`}
          />
          {fieldError(state, "next") ? (
            <p className="field-error">{fieldError(state, "next")}</p>
          ) : (
            <p id="password-next-hint" className="hint">
              {copy.newHint}
            </p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="password-confirm">
            {copy.confirmLabel}
          </label>
          <input
            id="password-confirm"
            name="confirm"
            type={show ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={fieldError(state, "confirm") ? true : undefined}
            className={`input ${fieldError(state, "confirm") ? "input-error" : ""}`}
          />
          {fieldError(state, "confirm") ? <p className="field-error">{fieldError(state, "confirm")}</p> : null}
        </div>
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-[13px] text-muted">
        <input
          type="checkbox"
          checked={show}
          onChange={(e) => setShow(e.target.checked)}
          className="h-4 w-4 cursor-pointer accent-accent"
        />
        {copy.showPasswords}
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingText={copy.pending} icon={<KeyRound size={16} aria-hidden />}>
          {copy.submit}
        </SubmitButton>
        <p className="text-[13px] leading-5 text-muted">{copy.securityNote}</p>
      </div>
    </form>
  );
}
