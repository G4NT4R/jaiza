"use client";

import { Check, Coins, Stamp, Sparkles } from "lucide-react";
import { useActionState, useState } from "react";
import { completeOnboardingAction } from "@/actions/onboarding";
import { LoyaltyCard } from "@/components/loyalty-card";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { BRAND_PRESETS, isHexColor, isValidBrandColor, type BrandPreset } from "@/lib/brand";
import { CATEGORIES, CITIES, STAMP_GOAL_MAX, STAMP_GOAL_MIN } from "@/lib/constants";

const TAGLINE_SUGGESTIONS = [
  "Le café qui vous connaît.",
  "Votre pause préférée, à deux pas.",
  "Les bons produits, près de chez vous.",
];

export function OnboardingForm({ userName, memberSince }: { userName: string; memberSince: number }) {
  const [state, formAction] = useActionState(completeOnboardingAction, emptyFormState);

  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [city, setCity] = useState<string>(CITIES[0]);
  const [locationName, setLocationName] = useState("Comptoir principal");
  const [mode, setMode] = useState<"stamps" | "points">("stamps");
  const [creditAmount, setCreditAmount] = useState("1");
  const [stampGoal, setStampGoal] = useState("8");
  const [rewardTitle, setRewardTitle] = useState("Boisson offerte");
  const [rewardCost, setRewardCost] = useState("8");
  const [brandColor, setBrandColor] = useState("#0D5C4B");
  const [tagline, setTagline] = useState("");

  const colorValid = isValidBrandColor(brandColor);
  const goal = Math.min(STAMP_GOAL_MAX, Math.max(STAMP_GOAL_MIN, Number(stampGoal) || 8));
  const cost = Math.max(1, Number(rewardCost) || 8);
  const amount = Math.max(1, Number(creditAmount) || 1);
  const isStamps = mode === "stamps";
  const previewBalance = isStamps ? Math.max(0, Math.min(goal - 1, Math.round(goal * 0.62))) : Math.min(cost - 1, amount * 5);

  const pickPreset = (preset: BrandPreset) => setBrandColor(preset.hex);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      {/* ---------------- Form ---------------- */}
      <form action={formAction} className="space-y-6" noValidate>
        <div>
          <p className="eyebrow">Bienvenue {userName.split(" ")[0]}</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-ink sm:text-[2.65rem]">
            Posons votre programme de fidélité.
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">
            Trois minutes suffisent. Vous pourrez tout modifier ensuite depuis votre espace : les
            récompenses, le rythme, la couleur de la carte.
          </p>
        </div>

        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        {/* Votre commerce */}
        <section className="card p-6 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-soft text-sm font-bold text-accent">
              1
            </span>
            <h2 className="text-lg font-semibold text-ink">Votre commerce</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="businessName">
                Nom du commerce
              </label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                required
                maxLength={80}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Ex. Café Zellige"
                aria-invalid={fieldError(state, "businessName") ? true : undefined}
                className={`input ${fieldError(state, "businessName") ? "input-error" : ""}`}
              />
              {fieldError(state, "businessName") ? (
                <p className="field-error">{fieldError(state, "businessName")}</p>
              ) : (
                <p className="hint">C&apos;est le nom que verront vos clients sur leur carte.</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="category">
                Catégorie
              </label>
              <select
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {fieldError(state, "category") ? (
                <p className="field-error">{fieldError(state, "category")}</p>
              ) : null}
            </div>

            <div>
              <label className="label" htmlFor="city">
                Ville
              </label>
              <select id="city" name="city" value={city} onChange={(e) => setCity(e.target.value)} className="input">
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {fieldError(state, "city") ? <p className="field-error">{fieldError(state, "city")}</p> : null}
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="locationName">
                Nom du point de vente
              </label>
              <input
                id="locationName"
                name="locationName"
                type="text"
                maxLength={80}
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Ex. Café Zellige — Gauthier"
                className={`input ${fieldError(state, "locationName") ? "input-error" : ""}`}
              />
              {fieldError(state, "locationName") ? (
                <p className="field-error">{fieldError(state, "locationName")}</p>
              ) : (
                <p className="hint">Utile si vous avez plusieurs comptoirs. Un seul est proposé dans la démo.</p>
              )}
            </div>
          </div>
        </section>

        {/* Votre programme */}
        <section className="card p-6 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-soft text-sm font-bold text-accent">
              2
            </span>
            <h2 className="text-lg font-semibold text-ink">Votre programme</h2>
          </div>

          <div className="mt-5">
            <span className="label">Mode de fidélité</span>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Mode de fidélité">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                  isStamps ? "border-accent bg-mint-mist" : "border-line bg-surface hover:border-line-strong/50"
                }`}
              >
                <input
                  type="radio"
                  name="mode"
                  value="stamps"
                  checked={isStamps}
                  onChange={() => {
                    setMode("stamps");
                    setRewardCost(String(goal));
                  }}
                  className="mt-1 accent-accent"
                />
                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Stamp size={16} className="text-accent" aria-hidden />
                    Tampons
                  </span>
                  <span className="mt-1 block text-[13px] leading-5 text-muted">
                    Un tampon par visite, une carte à 8 cases. Simple et visuel.
                  </span>
                </span>
              </label>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                  !isStamps ? "border-accent bg-mint-mist" : "border-line bg-surface hover:border-line-strong/50"
                }`}
              >
                <input
                  type="radio"
                  name="mode"
                  value="points"
                  checked={!isStamps}
                  onChange={() => {
                    setMode("points");
                    setRewardCost("100");
                    setCreditAmount((c) => (Number(c) < 10 ? "10" : c));
                  }}
                  className="mt-1 accent-accent"
                />
                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Coins size={16} className="text-accent" aria-hidden />
                    Points
                  </span>
                  <span className="mt-1 block text-[13px] leading-5 text-muted">
                    Un nombre de points libre par visite (ex. 10 points), des récompenses à 100, 250…
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="creditAmount">
                {isStamps ? "Tampons par visite" : "Points par visite"}
              </label>
              <input
                id="creditAmount"
                name="creditAmount"
                type="number"
                inputMode="numeric"
                min={1}
                max={1000}
                step={1}
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                aria-invalid={fieldError(state, "creditAmount") ? true : undefined}
                className={`input ${fieldError(state, "creditAmount") ? "input-error" : ""}`}
              />
              {fieldError(state, "creditAmount") ? (
                <p className="field-error">{fieldError(state, "creditAmount")}</p>
              ) : (
                <p className="hint">{isStamps ? "1 est le plus courant." : "Ex. 10 points par passage."}</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="stampGoal">
                Cases sur la carte
              </label>
              <select
                id="stampGoal"
                name="stampGoal"
                value={stampGoal}
                onChange={(e) => {
                  setStampGoal(e.target.value);
                  if (isStamps) setRewardCost(e.target.value);
                }}
                className="input"
              >
                {Array.from({ length: STAMP_GOAL_MAX - STAMP_GOAL_MIN + 1 }, (_, i) => STAMP_GOAL_MIN + i).map((n) => (
                  <option key={n} value={n}>
                    {n} cases
                  </option>
                ))}
              </select>
              {fieldError(state, "stampGoal") ? (
                <p className="field-error">{fieldError(state, "stampGoal")}</p>
              ) : (
                <p className="hint">Le nombre de tampons dessinés sur la carte.</p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="rewardTitle">
                Première récompense
              </label>
              <input
                id="rewardTitle"
                name="rewardTitle"
                type="text"
                required
                maxLength={60}
                value={rewardTitle}
                onChange={(e) => setRewardTitle(e.target.value)}
                placeholder="Ex. Café offert"
                aria-invalid={fieldError(state, "rewardTitle") ? true : undefined}
                className={`input ${fieldError(state, "rewardTitle") ? "input-error" : ""}`}
              />
              {fieldError(state, "rewardTitle") ? (
                <p className="field-error">{fieldError(state, "rewardTitle")}</p>
              ) : null}
            </div>

            <div>
              <label className="label" htmlFor="rewardCost">
                Coût de la récompense
              </label>
              <div className="relative">
                <input
                  id="rewardCost"
                  name="rewardCost"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000}
                  step={1}
                  value={rewardCost}
                  onChange={(e) => setRewardCost(e.target.value)}
                  aria-invalid={fieldError(state, "rewardCost") ? true : undefined}
                  className={`input pr-20 ${fieldError(state, "rewardCost") ? "input-error" : ""}`}
                />
                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] text-muted">
                  {isStamps ? "tampons" : "points"}
                </span>
              </div>
              {fieldError(state, "rewardCost") ? (
                <p className="field-error">{fieldError(state, "rewardCost")}</p>
              ) : (
                <p className="hint">Vous pourrez ajouter d&apos;autres paliers ensuite.</p>
              )}
            </div>
          </div>
        </section>

        {/* Votre carte */}
        <section className="card p-6 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-soft text-sm font-bold text-accent">
              3
            </span>
            <h2 className="text-lg font-semibold text-ink">Votre carte</h2>
          </div>

          <div className="mt-5">
            <span className="label">Couleur de la carte</span>
            <div className="flex flex-wrap items-center gap-2.5">
              {BRAND_PRESETS.map((preset) => {
                const active = brandColor.toUpperCase() === preset.hex;
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => pickPreset(preset)}
                    title={preset.name}
                    aria-label={`Couleur ${preset.name}`}
                    aria-pressed={active}
                    className={`relative h-10 w-10 cursor-pointer rounded-full shadow-sm transition ${
                      active ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : "ring-1 ring-black/10 hover:scale-105"
                    }`}
                    style={{ background: preset.hex }}
                  >
                    {active ? (
                      <Check size={16} className="absolute inset-0 m-auto text-white" strokeWidth={3} aria-hidden />
                    ) : null}
                  </button>
                );
              })}
              <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-ivory py-1.5 pr-3.5 pl-1.5 text-[13px] font-medium text-ink">
                <input
                  type="color"
                  value={isHexColor(brandColor) ? brandColor : "#0D5C4B"}
                  onChange={(e) => setBrandColor(e.target.value.toUpperCase())}
                  className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  aria-label="Couleur personnalisée"
                />
                <span className="mono text-[12px]">{brandColor.toUpperCase()}</span>
              </label>
            </div>
            <input type="hidden" name="brandColor" value={brandColor} />
            {fieldError(state, "brandColor") ? (
              <p className="field-error">{fieldError(state, "brandColor")}</p>
            ) : !colorValid ? (
              <p className="field-error">
                Cette teinte manque de contraste avec le texte blanc. Choisissez une couleur plus foncée.
              </p>
            ) : (
              <p className="hint">Le texte de la carte reste blanc : la couleur doit être assez foncée (contraste 4,5:1).</p>
            )}
          </div>

          <div className="mt-5">
            <label className="label" htmlFor="tagline">
              Phrase d&apos;accueil <span className="font-normal text-muted">(facultatif)</span>
            </label>
            <input
              id="tagline"
              name="tagline"
              type="text"
              maxLength={80}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Le café qui vous connaît."
              className={`input ${fieldError(state, "tagline") ? "input-error" : ""}`}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {TAGLINE_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTagline(s)}
                  className="cursor-pointer rounded-full border border-line bg-ivory px-3 py-1 text-[12px] text-muted transition hover:border-accent/40 hover:text-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SubmitButton size="lg" pendingText="Création du programme…" icon={<Sparkles size={17} aria-hidden />}>
            Créer mon programme
          </SubmitButton>
          <p className="text-[13px] leading-5 text-muted">
            Gratuit jusqu&apos;à 30 clients. Aucune carte bancaire demandée.
          </p>
        </div>
      </form>

      {/* ---------------- Live preview ---------------- */}
      <div className="lg:sticky lg:top-8">
        <div className="relative mx-auto max-w-[440px]">
          <div className="absolute -inset-x-5 -top-6 bottom-6 -z-10 -rotate-3 rounded-[40px] bg-mint-soft/80" aria-hidden />
          <div className="relative">
            <LoyaltyCard
              eyebrow="Aperçu en direct"
              merchantName={businessName.trim() || "Votre commerce"}
              brandColor={colorValid ? brandColor : "#5E574D"}
              tagline={tagline.trim() || null}
              city={city}
              mode={mode}
              creditAmount={amount}
              stampGoal={goal}
              balance={previewBalance}
              rewards={[{ id: "preview", title: rewardTitle.trim() || "Votre récompense", description: null, cost }]}
              code="C-7K2M9Q"
              memberSince={memberSince}
            />
          </div>
        </div>

        <div className="card mx-auto mt-8 max-w-[440px] p-5">
          <p className="text-sm font-semibold text-ink">Ce que vos clients verront</p>
          <ul className="mt-3 space-y-2.5 text-[13px] leading-5 text-muted">
            <li className="flex gap-2.5">
              <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.5} aria-hidden />
              Une carte web à leur nom, à garder en favori — sans application à installer.
            </li>
            <li className="flex gap-2.5">
              <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.5} aria-hidden />
              Un QR personnel à présenter au comptoir pour ajouter {isStamps ? "un tampon" : "des points"}.
            </li>
            <li className="flex gap-2.5">
              <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.5} aria-hidden />
              La progression vers « {rewardTitle.trim() || "votre récompense"} » visible à chaque visite.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
