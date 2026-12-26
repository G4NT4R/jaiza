"use client";

import { ArrowRight, Gift, Mail, ShieldCheck, Stamp } from "lucide-react";
import { useActionState } from "react";
import { joinAction } from "@/actions/join";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState } from "@/lib/action-state";
import { unitLabel, type ProgramMode } from "@/lib/format";

export function JoinForm({
  slug,
  collectEmail,
  full,
  mode,
  creditAmount,
  merchantName,
  primaryLabel,
}: {
  slug: string;
  collectEmail: boolean;
  full: boolean;
  mode: ProgramMode;
  creditAmount: number;
  merchantName: string;
  primaryLabel: string;
}) {
  const [state, formAction] = useActionState(joinAction, emptyFormState);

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
          <h2 className="font-display text-2xl leading-tight font-semibold text-ink">Obtenez votre carte</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Elle s&apos;affiche tout de suite sur ce téléphone. Gardez cette page en favori.
          </p>
        </div>
      </div>

      {full ? (
        <div className="mt-6">
          <Alert tone="warning">
            <p className="font-semibold">Ce programme est complet pour le moment.</p>
            <p className="mt-1">
              {merchantName} a atteint la limite de clients de son offre gratuite. Revenez bientôt, ou
              demandez-leur de passer à Jaiza Pro.
            </p>
          </Alert>
        </div>
      ) : (
        <form action={formAction} className="mt-6 space-y-5" noValidate>
          <input type="hidden" name="slug" value={slug} />

          {/* Honeypot — hidden from humans, tempting to bots. */}
          <div className="sr-only" aria-hidden>
            <label htmlFor="website">Site web</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          {state.error ? <Alert tone="error">{state.error}</Alert> : null}

          {collectEmail ? (
            <div>
              <label className="label" htmlFor="join-email">
                E-mail <span className="font-normal text-muted">(facultatif)</span>
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  id="join-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="vous@exemple.ma"
                  className="input pl-10"
                  aria-describedby="join-email-hint"
                />
              </div>
              <p id="join-email-hint" className="hint">
                Pour retrouver votre carte sur un autre téléphone. Votre e-mail est chiffré et
                n&apos;est jamais affiché au commerce.
              </p>
            </div>
          ) : null}

          <fieldset className="space-y-3 rounded-2xl bg-ivory p-4 ring-1 ring-line">
            <legend className="sr-only">Consentements</legend>
            <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-5 text-ink">
              <input type="checkbox" name="termsAccepted" required className="checkbox" />
              <span>
                J&apos;accepte les{" "}
                <a href="/conditions" target="_blank" rel="noreferrer" className="link">
                  conditions d&apos;utilisation
                </a>{" "}
                du programme de fidélité de {merchantName}.
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-5 text-ink">
              <input type="checkbox" name="privacyAccepted" required className="checkbox" />
              <span>
                Je consens au traitement de mes données (carte, visites, e-mail si fourni) selon la{" "}
                <a href="/confidentialite" target="_blank" rel="noreferrer" className="link">
                  politique de confidentialité
                </a>
                .
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-5 text-ink">
              <input type="checkbox" name="marketingOptIn" className="checkbox" />
              <span>
                J&apos;accepte de recevoir les offres de {merchantName}{" "}
                <span className="text-muted">(facultatif — aucun e-mail n&apos;est envoyé dans la démo)</span>.
              </span>
            </label>
          </fieldset>

          <SubmitButton className="w-full" size="lg" pendingText="Création de votre carte…" icon={<ArrowRight size={18} aria-hidden />}>
            {primaryLabel}
          </SubmitButton>

          <div className="flex items-start gap-2.5 text-[12px] leading-5 text-muted">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <p>
              Vous avez déjà une carte ? Utilisez le même e-mail : on vous la retrouve. Sans e-mail,
              aucune donnée de contact n&apos;est demandée — votre carte reste sur ce téléphone.
            </p>
          </div>

          <p className="flex items-center justify-center gap-2 border-t border-line pt-4 text-[12px] text-muted">
            <Stamp size={14} className="text-saffron-strong" aria-hidden />1 visite = {creditAmount}{" "}
            {unitLabel(mode, creditAmount)} · {mode === "stamps" ? "carte à tampons" : "carte à points"}
          </p>
        </form>
      )}
    </div>
  );
}
