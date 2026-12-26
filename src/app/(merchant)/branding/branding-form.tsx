"use client";

import { Check, ImageUp, Palette, Save, Trash2 } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import { updateBrandingAction } from "@/actions/branding";
import { LoyaltyCard } from "@/components/loyalty-card";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { emptyFormState, fieldError } from "@/lib/action-state";
import { BRAND_PRESETS, contrastRatio, isHexColor, isValidBrandColor, normalizeHex, type BrandPreset } from "@/lib/brand";
import type { RewardView } from "@/lib/reward-summary";

const TAGLINE_SUGGESTIONS = [
  "Le café qui vous connaît.",
  "Votre pause préférée, à deux pas.",
  "Les bons produits, près de chez vous.",
];

const MAX_LOGO_BYTES = 200 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function BrandingForm({
  merchantName,
  city,
  mode,
  creditAmount,
  stampGoal,
  rewards,
  initial,
}: {
  merchantName: string;
  city: string;
  mode: "stamps" | "points";
  creditAmount: number;
  stampGoal: number;
  rewards: RewardView[];
  initial: { brandColor: string; tagline: string | null; logoUrl: string | null };
}) {
  const [state, formAction] = useActionState(updateBrandingAction, emptyFormState);
  const [brandColor, setBrandColor] = useState(normalizeHex(initial.brandColor));
  const [tagline, setTagline] = useState(initial.tagline ?? "");
  const [logoUrl, setLogoUrl] = useState<string | null>(initial.logoUrl);
  const [logoError, setLogoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const colorValid = isValidBrandColor(brandColor);
  const ratio = isHexColor(brandColor) ? contrastRatio(brandColor, "#FFFFFF") : null;
  const previewBalance = mode === "stamps" ? Math.min(stampGoal, 5) : 60;

  function onPickPreset(preset: BrandPreset) {
    setBrandColor(preset.hex);
  }

  function onPickLogo(file: File | null) {
    setLogoError(null);
    if (!file) return;
    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setLogoError("Format refusé : utilisez un PNG, JPEG ou WebP.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError(`Logo trop lourd (${Math.round(file.size / 1024)} Ko). 200 Ko maximum.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLogoUrl(reader.result);
    };
    reader.onerror = () => setLogoError("Impossible de lire ce fichier. Réessayez.");
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    setLogoUrl(null);
    setLogoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.86fr)]">
      {/* Form */}
      <form action={formAction} className="space-y-5" noValidate>
        {state.ok ? <Alert tone="success">{state.message}</Alert> : null}
        {state.error ? <Alert tone="error">{state.error}</Alert> : null}

        {/* Colour */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
              <Palette size={18} aria-hidden />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-ink">Couleur de la carte</h2>
              <p className="text-[13px] leading-5 text-muted">Le fond de la carte, avec un texte toujours blanc.</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {BRAND_PRESETS.map((preset) => {
              const active = brandColor === preset.hex;
              return (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => onPickPreset(preset)}
                  title={preset.name}
                  aria-label={`Couleur ${preset.name}`}
                  aria-pressed={active}
                  className={`relative h-10 w-10 cursor-pointer rounded-full shadow-sm transition ${
                    active ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : "ring-1 ring-black/10 hover:scale-105"
                  }`}
                  style={{ background: preset.hex }}
                >
                  {active ? <Check size={16} className="absolute inset-0 m-auto text-white" strokeWidth={3} aria-hidden /> : null}
                </button>
              );
            })}
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-ivory py-1.5 pr-3 pl-1.5 text-[13px] font-medium text-ink">
              <input
                type="color"
                value={isHexColor(brandColor) ? brandColor : "#0D5C4B"}
                onChange={(e) => setBrandColor(e.target.value.toUpperCase())}
                className="h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
                aria-label="Choisir une couleur personnalisée"
              />
              Couleur libre
            </label>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr] sm:items-start">
            <div>
              <label className="label" htmlFor="brand-hex">
                Code hexadécimal
              </label>
              <input
                id="brand-hex"
                type="text"
                value={brandColor}
                onChange={(e) => {
                  const value = e.target.value.toUpperCase().slice(0, 7);
                  setBrandColor(value.startsWith("#") ? value : `#${value.replace("#", "")}`);
                }}
                maxLength={7}
                spellCheck={false}
                className={`input mono uppercase ${!colorValid ? "input-error" : ""}`}
                aria-invalid={!colorValid}
                aria-describedby="brand-contrast"
              />
              <input type="hidden" name="brandColor" value={brandColor} />
            </div>
            <div id="brand-contrast" className="sm:pt-8" aria-live="polite">
              {colorValid && ratio !== null ? (
                <p className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-[13px] font-medium text-success">
                  <Check size={15} strokeWidth={3} aria-hidden />
                  Contraste {ratio.toFixed(1).replace(".", ",")}:1 — lisible
                </p>
              ) : (
                <p className="rounded-xl bg-danger-soft px-3 py-2 text-[13px] leading-5 font-medium text-danger">
                  {ratio !== null
                    ? `Contraste ${ratio.toFixed(1).replace(".", ",")}:1 avec le blanc : trop faible (4,5:1 minimum). Choisissez une teinte plus foncée.`
                    : "Entrez une couleur hexadécimale valide, ex. #0D5C4B."}
                </p>
              )}
            </div>
          </div>
          {fieldError(state, "brandColor") ? <p className="field-error">{fieldError(state, "brandColor")}</p> : null}
        </section>

        {/* Logo */}
        <section className="card p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink">Logo</h2>
          <p className="mt-1 text-[13px] leading-6 text-muted">
            PNG, JPEG ou WebP, 200 Ko maximum. Sans logo, les initiales du commerce s&apos;affichent.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt="Aperçu du logo"
                className="h-16 w-16 rounded-2xl border border-line bg-white object-cover shadow-sm"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-line-strong/50 bg-ivory text-muted">
                <ImageUp size={22} aria-hidden />
              </span>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="btn btn-secondary btn-sm cursor-pointer">
                <ImageUp size={15} aria-hidden />
                {logoUrl ? "Changer le logo" : "Importer un logo"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => onPickLogo(e.target.files?.[0] ?? null)}
                />
              </label>
              {logoUrl ? (
                <button type="button" onClick={removeLogo} className="btn btn-ghost btn-sm text-danger hover:bg-danger-soft">
                  <Trash2 size={14} aria-hidden />
                  Retirer
                </button>
              ) : null}
            </div>
          </div>
          <input type="hidden" name="logoUrl" value={logoUrl ?? ""} />
          {logoError ? (
            <p className="field-error" role="alert">
              {logoError}
            </p>
          ) : null}
          {fieldError(state, "logoUrl") ? <p className="field-error">{fieldError(state, "logoUrl")}</p> : null}
        </section>

        {/* Tagline */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink">Phrase d&apos;accueil</h2>
              <p className="mt-1 text-[13px] leading-6 text-muted">
                Une ligne sous le nom du commerce, sur la carte. Facultatif.
              </p>
            </div>
            <span className="shrink-0 text-[12px] text-muted tabular-nums">{tagline.length}/80</span>
          </div>
          <input
            id="brand-tagline"
            name="tagline"
            type="text"
            maxLength={80}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Le café qui vous connaît."
            className={`input mt-4 ${fieldError(state, "tagline") ? "input-error" : ""}`}
            aria-label="Phrase d'accueil"
          />
          {fieldError(state, "tagline") ? <p className="field-error">{fieldError(state, "tagline")}</p> : null}
          <div className="mt-2.5 flex flex-wrap gap-2">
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
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton pendingText="Enregistrement…" icon={<Save size={16} aria-hidden />}>
            Enregistrer l&apos;identité
          </SubmitButton>
          <p className="text-[13px] leading-5 text-muted">Visible immédiatement sur les cartes et la page d&apos;inscription.</p>
        </div>
      </form>

      {/* Live preview */}
      <div className="lg:sticky lg:top-6">
        <div className="relative mx-auto max-w-[460px]">
          <div className="absolute -inset-x-5 -top-6 bottom-6 -z-10 rotate-3 rounded-[40px] bg-saffron-soft/70" aria-hidden />
          <div className="relative">
            <LoyaltyCard
              eyebrow="Aperçu en direct"
              merchantName={merchantName}
              logoUrl={logoUrl}
              brandColor={colorValid ? brandColor : "#5E574D"}
              tagline={tagline.trim() || null}
              city={city}
              mode={mode}
              creditAmount={creditAmount}
              stampGoal={stampGoal}
              balance={previewBalance}
              rewards={rewards}
              code="C-3X9M4K"
              memberSince={Date.UTC(2026, 9, 12)}
            />
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-[460px] text-center text-[12px] leading-5 text-muted">
          Les récompenses affichées sont celles de votre programme actif. La marque Jaiza reste affichée
          dans le pied de page de la carte, quelle que soit la formule.
        </p>
      </div>
    </div>
  );
}
