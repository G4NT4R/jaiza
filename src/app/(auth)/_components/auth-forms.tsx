"use client";

import { ArrowRight, Eye, EyeOff, KeyRound, Mail, Play, UserRound } from "lucide-react";
import Link from "next/link";
import { useActionState, useId, useState } from "react";
import {
  loginAction,
  loginDemoAction,
  requestPasswordResetAction,
  resetPasswordAction,
  signupAction,
} from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/submit-button";
import { fieldError, emptyFormState } from "@/lib/action-state";

const inputBase = "input";

function PasswordInput({
  name,
  autoComplete,
  placeholder,
  error,
  invalid,
  hint,
}: {
  name: string;
  autoComplete?: string;
  placeholder?: string;
  error?: string;
  invalid?: boolean;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  return (
    <div>
      <label className="label" htmlFor={id}>
        Mot de passe
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder ?? "••••••••"}
          required
          aria-invalid={invalid || undefined}
          aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
          className={`${inputBase} pr-11 ${invalid ? "input-error" : ""}`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink"
          tabIndex={-1}
        >
          {visible ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function Divider({ children }: { children: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
      <span className="h-px flex-1 bg-line" aria-hidden />
      {children}
      <span className="h-px flex-1 bg-line" aria-hidden />
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function LoginForm({ next, nextError }: { next?: string; nextError?: boolean }) {
  const [state, formAction] = useActionState(loginAction, emptyFormState);

  return (
    <div>
      <p className="eyebrow">Espace commerçant</p>
      <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-[-0.015em] text-ink">
        Ravi de vous revoir.
      </h1>
      <p className="mt-2 text-[15px] leading-7 text-muted">
        Connectez-vous pour retrouver vos clients, vos récompenses et votre scanner.
      </p>

      <div className="mt-7 space-y-4">
        {nextError ? (
          <Alert tone="warning">
            Le compte de démonstration n&apos;est pas encore initialisé. Lancez{" "}
            <span className="mono">npm run db:setup</span> puis réessayez.
          </Alert>
        ) : null}
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        <form action={loginDemoAction}>
          <SubmitButton
            variant="secondary"
            className="w-full"
            pendingText="Ouverture de la démo…"
            icon={<Play size={16} aria-hidden />}
          >
            Essayer la démo sans compte
          </SubmitButton>
        </form>

        <Divider>ou avec votre e-mail</Divider>

        <form action={formAction} className="space-y-4" noValidate>
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <div>
            <label className="label" htmlFor="login-email">
              E-mail
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="vous@votre-commerce.ma"
                className={`${inputBase} pl-10`}
              />
            </div>
          </div>

          <PasswordInput name="password" autoComplete="current-password" />

          <div className="flex items-center justify-end">
            <Link href="/forgot-password" className="text-[13px] font-medium text-accent hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>

          <SubmitButton className="w-full" pendingText="Connexion…" icon={<ArrowRight size={17} aria-hidden />}>
            Se connecter
          </SubmitButton>
        </form>

        <p className="text-center text-sm text-muted">
          Pas encore de programme ?{" "}
          <Link href="/signup" className="link">
            Créer mon programme
          </Link>
        </p>

        <p className="rounded-2xl bg-ivory px-4 py-3 text-center text-[13px] leading-6 text-muted ring-1 ring-line">
          Démo : <span className="mono text-ink">demo@jaiza.app</span> ·{" "}
          <span className="mono text-ink">demo1234</span>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function SignupForm() {
  const [state, formAction] = useActionState(signupAction, emptyFormState);
  const nameErr = fieldError(state, "name");
  const emailErr = fieldError(state, "email");
  const passwordErr = fieldError(state, "password");

  return (
    <div>
      <p className="eyebrow">Nouveau programme</p>
      <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-[-0.015em] text-ink">
        Ouvrez votre comptoir à la fidélité.
      </h1>
      <p className="mt-2 text-[15px] leading-7 text-muted">
        Gratuit jusqu&apos;à 30 clients. Pas de carte bancaire, pas d&apos;engagement. Vous
        configurez tout à l&apos;étape suivante.
      </p>

      <form action={formAction} className="mt-7 space-y-4" noValidate>
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        <div>
          <label className="label" htmlFor="signup-name">
            Votre nom
          </label>
          <div className="relative">
            <UserRound
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Yassine El Amrani"
              aria-invalid={nameErr ? true : undefined}
              className={`${inputBase} pl-10 ${nameErr ? "input-error" : ""}`}
            />
          </div>
          {nameErr ? <p className="field-error">{nameErr}</p> : null}
        </div>

        <div>
          <label className="label" htmlFor="signup-email">
            E-mail professionnel
          </label>
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="vous@votre-commerce.ma"
              aria-invalid={emailErr ? true : undefined}
              className={`${inputBase} pl-10 ${emailErr ? "input-error" : ""}`}
            />
          </div>
          {emailErr ? <p className="field-error">{emailErr}</p> : null}
        </div>

        <PasswordInput
          name="password"
          autoComplete="new-password"
          invalid={Boolean(passwordErr)}
          error={passwordErr}
          hint="8 caractères minimum, avec au moins une lettre et un chiffre."
        />

        <SubmitButton className="w-full" pendingText="Création du compte…" icon={<ArrowRight size={17} aria-hidden />}>
          Créer mon compte
        </SubmitButton>

        <p className="text-center text-[12px] leading-5 text-muted">
          En créant un compte, vous acceptez les{" "}
          <Link href="/conditions" className="link">
            conditions d&apos;utilisation
          </Link>{" "}
          et la{" "}
          <Link href="/confidentialite" className="link">
            politique de confidentialité
          </Link>
          .
        </p>

        <p className="text-center text-sm text-muted">
          Déjà un compte ?{" "}
          <Link href="/login" className="link">
            Se connecter
          </Link>
        </p>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function ForgotForm() {
  const [state, formAction] = useActionState(requestPasswordResetAction, emptyFormState);
  const emailErr = fieldError(state, "email");

  return (
    <div>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-accent">
        <KeyRound size={22} aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-[2.1rem] leading-tight font-semibold tracking-[-0.015em] text-ink">
        Mot de passe oublié ?
      </h1>
      <p className="mt-2 text-[15px] leading-7 text-muted">
        Entrez votre e-mail : nous vous envoyons un lien pour choisir un nouveau mot de passe.
      </p>

      <form action={formAction} className="mt-7 space-y-4" noValidate>
        {state.ok ? (
          <Alert tone="success">
            <p>{state.message}</p>
            {state.data?.resetPath ? (
              <Link href={state.data.resetPath} className="btn btn-primary btn-sm mt-3">
                Ouvrir le lien de réinitialisation
              </Link>
            ) : null}
          </Alert>
        ) : null}
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        <div>
          <label className="label" htmlFor="forgot-email">
            E-mail
          </label>
          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="vous@votre-commerce.ma"
              aria-invalid={emailErr ? true : undefined}
              className={`${inputBase} pl-10 ${emailErr ? "input-error" : ""}`}
            />
          </div>
          {emailErr ? <p className="field-error">{emailErr}</p> : null}
        </div>

        <SubmitButton className="w-full" pendingText="Envoi…">
          Envoyer le lien
        </SubmitButton>

        <p className="text-center text-sm text-muted">
          <Link href="/login" className="link">
            Retour à la connexion
          </Link>
        </p>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function ResetForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(resetPasswordAction, emptyFormState);
  const passwordErr = fieldError(state, "password");
  const confirmErr = fieldError(state, "confirm");

  return (
    <div>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-soft text-accent">
        <KeyRound size={22} aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-[2.1rem] leading-tight font-semibold tracking-[-0.015em] text-ink">
        Nouveau mot de passe
      </h1>
      <p className="mt-2 text-[15px] leading-7 text-muted">
        Choisissez un mot de passe solide. Vos autres appareils seront déconnectés.
      </p>

      <form action={formAction} className="mt-7 space-y-4" noValidate>
        <input type="hidden" name="token" value={token} />
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        <PasswordInput
          name="password"
          autoComplete="new-password"
          invalid={Boolean(passwordErr)}
          error={passwordErr}
          hint="8 caractères minimum, avec au moins une lettre et un chiffre."
        />

        <div>
          <label className="label" htmlFor="reset-confirm">
            Confirmer le mot de passe
          </label>
          <input
            id="reset-confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            placeholder="••••••••"
            aria-invalid={confirmErr ? true : undefined}
            className={`${inputBase} ${confirmErr ? "input-error" : ""}`}
          />
          {confirmErr ? <p className="field-error">{confirmErr}</p> : null}
        </div>

        <SubmitButton className="w-full" pendingText="Enregistrement…">
          Changer mon mot de passe
        </SubmitButton>

        <p className="text-center text-sm text-muted">
          <Link href="/forgot-password" className="link">
            Demander un nouveau lien
          </Link>
        </p>
      </form>
    </div>
  );
}
