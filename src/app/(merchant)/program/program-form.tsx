"use client";

import { Coins, Lock, Save, Stamp } from "lucide-react";
import { useActionState, useState } from "react";
import { updateProgramAction } from "@/actions/program";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { STAMP_GOAL_MAX, STAMP_GOAL_MIN } from "@/lib/constants";
import { unitLabel } from "@/lib/format";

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
  };
  clientsCount: number;
}) {
  const [state, formAction] = useActionState(updateProgramAction, emptyFormState);
  const modeLocked = clientsCount > 0;
  const [mode, setMode] = useState<"stamps" | "points">(initial.mode);
  const [creditAmount, setCreditAmount] = useState(String(initial.creditAmount));
  const [stampGoal, setStampGoal] = useState(initial.stampGoal);
  const [minPurchase, setMinPurchase] = useState(
    initial.minPurchaseCents > 0 ? String(initial.minPurchaseCents / 100).replace(".", ",") : "0",
  );
  const [collectEmail, setCollectEmail] = useState(initial.collectEmail);

  const isStamps = mode === "stamps";

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.ok ? <Alert tone="success">{state.message}</Alert> : null}
      {state.error ? <Alert tone="error">{state.error}</Alert> : null}

      {/* Mode */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">Mode de fidélité</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">
              Tampons pour une carte visuelle, points pour un solde libre.
            </p>
          </div>
          {modeLocked ? (
            <span className="badge badge-neutral shrink-0">
              <Lock size={12} aria-hidden />
              Verrouillé
            </span>
          ) : null}
        </div>

        {modeLocked ? (
          <div className="mt-4">
            <Alert tone="info">
              Le mode est verrouillé car {clientsCount} client{clientsCount > 1 ? "s ont" : " a"} déjà un solde.
              Mélanger tampons et points fausserait les cartes. Vous pouvez toujours régler le rythme et les
              récompenses.
            </Alert>
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Mode de fidélité">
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
                Tampons
              </span>
              <span className="mt-1 block text-[13px] leading-5 text-muted">
                Une carte à {stampGoal} cases : chaque visite remplit des cases.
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
                Points
              </span>
              <span className="mt-1 block text-[13px] leading-5 text-muted">
                Un solde en points, des récompenses à 100, 250, 500…
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* Rhythm */}
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Rythme des visites</h2>
        <p className="mt-1 text-[13px] leading-6 text-muted">
          Ce que le comptoir ajoute à chaque passage et la façon dont la carte se dessine.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="program-credit">
              {isStamps ? "Tampons ajoutés par visite" : "Points ajoutés par visite"}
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
                {isStamps
                  ? "Ex. 2 lors d'une opération « double tampon »."
                  : `Ex. 10 points par visite : le compteur grimpe vite.`}
              </p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="program-goal">
              Cases dessinées sur la carte : <span className="font-semibold text-accent">{stampGoal}</span>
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
              <span>{STAMP_GOAL_MIN} cases</span>
              <span>{STAMP_GOAL_MAX} cases</span>
            </div>
            {fieldError(state, "stampGoal") ? (
              <p className="field-error">{fieldError(state, "stampGoal")}</p>
            ) : (
              <p className="hint">
                {isStamps
                  ? `La grille montre ${stampGoal} cases, même si une récompense coûte plus cher.`
                  : "La grille sert d'aperçu ; en mode points, le solde s'affiche en grand."}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label className="label" htmlFor="program-min">
            Montant d&apos;achat minimum <span className="font-normal text-muted">(facultatif)</span>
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
              className={`input pr-14 ${fieldError(state, "minPurchaseMAD") ? "input-error" : ""}`}
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] text-muted">
              MAD
            </span>
          </div>
          {fieldError(state, "minPurchaseMAD") ? (
            <p className="field-error">{fieldError(state, "minPurchaseMAD")}</p>
          ) : (
            <p className="hint">
              Affiché à titre indicatif au comptoir (0 = aucun minimum). Le personnel reste juge de
              l&apos;application.
            </p>
          )}
        </div>
      </section>

      {/* Email collection */}
      <section className="card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">Proposer la saisie de l&apos;e-mail</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">
              Facultative pour le client. Elle sert uniquement à retrouver sa carte sur un autre téléphone :
              chiffrée (AES-256-GCM), jamais affichée dans votre espace ni exportée.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={collectEmail}
            aria-label="Proposer la saisie de l'e-mail"
            onClick={() => setCollectEmail((v) => !v)}
            className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
              collectEmail ? "bg-mint" : "bg-line-strong/40"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                collectEmail ? "translate-x-[22px]" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
        {/* A single explicit value so the server action can tell "on" from "off". */}
        <input type="hidden" name="collectEmail" value={collectEmail ? "on" : "off"} />
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pendingText="Enregistrement…" icon={<Save size={16} aria-hidden />}>
          Enregistrer les règles
        </SubmitButton>
        <p className="text-[13px] leading-5 text-muted">
          Actuellement : 1 visite = +{initial.creditAmount} {unitLabel(initial.mode, initial.creditAmount)} ·{" "}
          {clientsCount} client{clientsCount > 1 ? "s" : ""} inscrit{clientsCount > 1 ? "s" : ""}.
        </p>
      </div>
      {isStamps !== (initial.mode === "stamps") ? (
        <p className="text-[12px] leading-5 text-muted">
          Le mode « {isStamps ? "Tampons" : "Points"} » s&apos;appliquera après enregistrement (possible tant
          qu&apos;aucun client n&apos;a de solde).
        </p>
      ) : null}
    </form>
  );
}
