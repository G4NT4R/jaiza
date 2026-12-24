"use client";

import { Gift, Pencil, Plus, Power, Trash2, X } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { deleteRewardAction, saveRewardAction, toggleRewardAction } from "@/actions/rewards";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { unitLabel } from "@/lib/format";

export type RewardRow = {
  id: string;
  title: string;
  description: string | null;
  cost: number;
  active: boolean;
  /** How many clients currently hold enough balance to claim this reward. */
  affordableCount: number;
};

function RewardForm({
  reward,
  mode,
  defaultCost,
  onSaved,
  onCancel,
}: {
  reward: RewardRow | null;
  mode: "stamps" | "points";
  defaultCost: number;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [state, formAction] = useActionState(saveRewardAction, emptyFormState);
  const [active, setActive] = useState(reward ? reward.active : true);
  const unit = unitLabel(mode);

  useEffect(() => {
    if (state.ok) onSaved(state.message ?? "Récompense enregistrée.");
  }, [state, onSaved]);

  return (
    <section className="card animate-fade-up border-accent/30 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{reward ? "Modifier" : "Nouvelle"}</p>
          <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">
            {reward ? "Modifier la récompense" : "Ajouter une récompense"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
          aria-label="Fermer le formulaire"
        >
          <X size={18} aria-hidden />
        </button>
      </div>

      <form action={formAction} className="mt-5 space-y-4" noValidate>
        {reward ? <input type="hidden" name="id" value={reward.id} /> : null}
        <input type="hidden" name="active" value={active ? "on" : ""} />

        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        <div className="grid gap-4 sm:grid-cols-[1fr_190px]">
          <div>
            <label className="label" htmlFor="reward-title">
              Nom de la récompense
            </label>
            <input
              id="reward-title"
              name="title"
              type="text"
              required
              minLength={2}
              maxLength={60}
              defaultValue={reward?.title ?? ""}
              placeholder="Ex. Café offert"
              aria-invalid={fieldError(state, "title") ? true : undefined}
              className={`input ${fieldError(state, "title") ? "input-error" : ""}`}
            />
            {fieldError(state, "title") ? (
              <p className="field-error">{fieldError(state, "title")}</p>
            ) : (
              <p className="hint">Ce que le client voit sur sa carte et au comptoir.</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="reward-cost">
              Coût
            </label>
            <div className="relative">
              <input
                id="reward-cost"
                name="cost"
                type="number"
                inputMode="numeric"
                min={1}
                max={1000}
                step={1}
                required
                defaultValue={reward ? reward.cost : defaultCost}
                aria-invalid={fieldError(state, "cost") ? true : undefined}
                className={`input pr-20 ${fieldError(state, "cost") ? "input-error" : ""}`}
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] text-muted">
                {unit}
              </span>
            </div>
            {fieldError(state, "cost") ? <p className="field-error">{fieldError(state, "cost")}</p> : null}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="reward-description">
            Description <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <input
            id="reward-description"
            name="description"
            type="text"
            maxLength={120}
            defaultValue={reward?.description ?? ""}
            placeholder="Ex. Un espresso ou un allongé au choix."
            aria-invalid={fieldError(state, "description") ? true : undefined}
            className={`input ${fieldError(state, "description") ? "input-error" : ""}`}
          />
          {fieldError(state, "description") ? <p className="field-error">{fieldError(state, "description")}</p> : null}
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label="Récompense active"
            onClick={() => setActive((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
              active ? "bg-mint" : "bg-line-strong/40"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                active ? "translate-x-[22px]" : "translate-x-0.5"
              }`}
            />
          </button>
          <span className="text-sm">
            <span className="font-semibold text-ink">Récompense active</span>
            <span className="block text-[12px] text-muted">
              {active
                ? "Visible sur les cartes et proposée au comptoir."
                : "En pause : masquée des cartes, l'historique est conservé."}
            </span>
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <SubmitButton pendingText="Enregistrement…" icon={<Gift size={16} aria-hidden />}>
            {reward ? "Enregistrer les modifications" : "Ajouter la récompense"}
          </SubmitButton>
          <button type="button" onClick={onCancel} className="btn btn-ghost">
            Annuler
          </button>
        </div>
      </form>
    </section>
  );
}

export function RewardsManager({
  rewards,
  mode,
  stampGoal,
}: {
  rewards: RewardRow[];
  mode: "stamps" | "points";
  stampGoal: number;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const editingReward = editing && editing !== "new" ? (rewards.find((r) => r.id === editing) ?? null) : null;
  const defaultCost = mode === "stamps" ? stampGoal : 100;
  const activeCount = rewards.filter((r) => r.active).length;

  const handleSaved = (message: string) => {
    setEditing(null);
    setNotice(message);
  };

  return (
    <div>
      {notice ? (
        <div className="mb-5">
          <Alert tone="success">{notice}</Alert>
        </div>
      ) : null}

      {editing ? (
        <div className="mb-5">
          <RewardForm
            key={editing}
            reward={editingReward}
            mode={mode}
            defaultCost={defaultCost}
            onSaved={handleSaved}
            onCancel={() => setEditing(null)}
          />
        </div>
      ) : (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            <span className="font-semibold text-ink">{activeCount}</span> récompense{activeCount > 1 ? "s" : ""} active
            {activeCount > 1 ? "s" : ""} sur {rewards.length}. Les changements s&apos;appliquent immédiatement aux
            cartes.
          </p>
          <button type="button" onClick={() => { setNotice(null); setEditing("new"); }} className="btn btn-primary btn-sm">
            <Plus size={16} aria-hidden />
            Ajouter une récompense
          </button>
        </div>
      )}

      {rewards.length === 0 ? (
        <div className="card px-6 py-14 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-saffron-soft text-saffron-strong">
            <Gift size={26} aria-hidden />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink">Aucune récompense pour l&apos;instant.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            Une carte de fidélité sans récompense, c&apos;est un carnet sans promesse. Ajoutez un premier
            palier — un café offert, une retouche, une remise — et vos clients sauront pourquoi ils reviennent.
          </p>
          <button type="button" onClick={() => { setNotice(null); setEditing("new"); }} className="btn btn-primary mt-5">
            <Plus size={16} aria-hidden />
            Ajouter une première récompense
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {rewards.map((reward) => (
            <li key={reward.id} className={`card p-5 ${reward.active ? "" : "bg-ivory/60"}`}>
              <div className="flex items-start gap-3.5">
                <span
                  className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl text-base leading-none font-bold ${
                    reward.active ? "bg-saffron-soft text-saffron-strong" : "bg-ivory text-muted ring-1 ring-line"
                  }`}
                >
                  {reward.cost}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-[15px] font-semibold ${reward.active ? "text-ink" : "text-muted line-through"}`}>
                      {reward.title}
                    </h3>
                    {reward.active ? (
                      <span className="badge badge-success">Active</span>
                    ) : (
                      <span className="badge badge-neutral">En pause</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-muted">
                    {reward.cost} {unitLabel(mode, reward.cost)}
                  </p>
                  {reward.description ? (
                    <p className="mt-2 text-[13px] leading-5 text-muted">{reward.description}</p>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => { setNotice(null); setEditing(reward.id); }}
                  className="btn btn-secondary btn-sm"
                >
                  <Pencil size={14} aria-hidden />
                  Modifier
                </button>
                <form action={toggleRewardAction}>
                  <input type="hidden" name="id" value={reward.id} />
                  <button type="submit" className="btn btn-ghost btn-sm">
                    <Power size={14} aria-hidden />
                    {reward.active ? "Mettre en pause" : "Réactiver"}
                  </button>
                </form>
                <form
                  action={deleteRewardAction}
                  className="ml-auto"
                  onSubmit={(event) => {
                    if (!window.confirm(`Supprimer définitivement « ${reward.title} » ? L'historique des remises déjà effectuées est conservé.`)) {
                      event.preventDefault();
                    }
                  }}
                >
                  <input type="hidden" name="id" value={reward.id} />
                  <button type="submit" className="btn btn-ghost btn-sm text-danger hover:bg-danger-soft" aria-label={`Supprimer ${reward.title}`}>
                    <Trash2 size={14} aria-hidden />
                    Supprimer
                  </button>
                </form>
              </div>

              <p className="mt-3 text-[12px] text-muted">
                {reward.affordableCount > 0
                  ? `${reward.affordableCount} client${reward.affordableCount > 1 ? "s ont" : " a"} déjà le solde pour la réclamer.`
                  : "Aucun client n'a encore atteint ce palier."}
              </p>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 text-[12px] leading-5 text-muted">
        Astuce : le coût de la première récompense est aussi la cible affichée sur la carte (« Encore 3
        tampons avant Café offert »). Gardez vos paliers dans l&apos;ordre croissant pour une lecture limpide.
      </p>
    </div>
  );
}
