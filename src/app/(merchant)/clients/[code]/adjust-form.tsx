"use client";

import { Minus, Plus, SlidersHorizontal } from "lucide-react";
import { useActionState, useState } from "react";
import { adjustClientAction } from "@/actions/clients";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";

export function AdjustForm({
  code,
  mode,
  creditAmount,
  currentBalance,
}: {
  code: string;
  mode: "stamps" | "points";
  creditAmount: number;
  currentBalance: number;
}) {
  const [state, formAction] = useActionState(adjustClientAction, emptyFormState);
  const [direction, setDirection] = useState<"add" | "remove">("add");
  const [delta, setDelta] = useState(String(creditAmount || 1));
  const unit = mode === "points" ? "points" : "tampons";
  const numeric = Math.abs(Math.trunc(Number(delta) || 0));
  const projected = direction === "add" ? currentBalance + numeric : currentBalance - numeric;
  const invalidDelta = !Number.isInteger(Number(delta)) || numeric < 1 || numeric > 1000;

  return (
    <div>
      {state.ok ? (
        <div className="mb-4">
          <Alert tone="success">{state.message}</Alert>
        </div>
      ) : null}
      {state.error ? (
        <div className="mb-4">
          <Alert tone="error">{state.error}</Alert>
        </div>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="code" value={code} />
        <input type="hidden" name="direction" value={direction} />

        <div>
          <span className="label">Type de correction</span>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Type de correction">
            <button
              type="button"
              onClick={() => setDirection("add")}
              aria-pressed={direction === "add"}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${
                direction === "add"
                  ? "border-accent bg-mint-mist text-accent"
                  : "border-line bg-surface text-muted hover:border-line-strong/50"
              }`}
            >
              <Plus size={16} aria-hidden />
              Ajouter
            </button>
            <button
              type="button"
              onClick={() => setDirection("remove")}
              aria-pressed={direction === "remove"}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${
                direction === "remove"
                  ? "border-plum-ink bg-plum-soft text-plum-ink"
                  : "border-line bg-surface text-muted hover:border-line-strong/50"
              }`}
            >
              <Minus size={16} aria-hidden />
              Retirer
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[150px_1fr]">
          <div>
            <label className="label" htmlFor="adjust-delta">
              Quantité
            </label>
            <div className="relative">
              <input
                id="adjust-delta"
                name="delta"
                type="number"
                inputMode="numeric"
                min={1}
                max={1000}
                step={1}
                value={delta}
                onChange={(e) => setDelta(e.target.value)}
                aria-invalid={invalidDelta ? true : undefined}
                className={`input pr-16 ${invalidDelta ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[12px] text-muted">
                {unit}
              </span>
            </div>
            {fieldError(state, "delta") ? <p className="field-error">{fieldError(state, "delta")}</p> : null}
          </div>

          <div>
            <label className="label" htmlFor="adjust-reason">
              Motif <span className="font-normal text-muted">(obligatoire, visible dans l&apos;historique)</span>
            </label>
            <input
              id="adjust-reason"
              name="reason"
              type="text"
              required
              minLength={2}
              maxLength={120}
              placeholder="Ex. Visite oubliée le 12, geste commercial…"
              className="input"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory px-4 py-3 text-[13px] ring-1 ring-line">
          <span className="text-muted">Solde après correction</span>
          <span className={`font-semibold tabular-nums ${projected < 0 ? "text-danger" : "text-ink"}`}>
            {projected < 0 ? "Solde insuffisant" : `${projected} ${unit}`}
          </span>
        </div>

        <SubmitButton
          variant={direction === "remove" ? "secondary" : "primary"}
          pendingText="Enregistrement…"
          icon={<SlidersHorizontal size={16} aria-hidden />}
        >
          Enregistrer l&apos;ajustement
        </SubmitButton>
        <p className="text-[12px] leading-5 text-muted">
          Pour créditer une visite normale, préférez le{" "}
          <a href="/scan" className="link">
            scanner
          </a>{" "}
          : l&apos;ajustement sert à corriger une erreur ou à accorder un geste commercial. Chaque
          correction est horodatée et conservée dans l&apos;historique.
        </p>
      </form>
    </div>
  );
}
