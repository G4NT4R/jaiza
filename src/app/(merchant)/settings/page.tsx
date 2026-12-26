import { ExternalLink, Info, KeyRound, Languages, ShieldCheck, SunMoon, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LanguagePicker } from "@/components/language-toggle";
import { PageHeader } from "@/components/page-header";
import { ThemePicker } from "@/components/theme-toggle";
import { requireMerchant } from "@/lib/auth";
import { formatDateLong } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { PasswordForm, ProfileForm } from "./settings-forms";

export const metadata: Metadata = { title: "Réglages" };

export default async function SettingsPage() {
  const ctx = await requireMerchant();
  const { t } = await getI18n();
  const languageCopy = t.common.language;

  return (
    <div>
      <PageHeader
        eyebrow="Équipe & compte"
        title="Réglages"
        description="Votre profil, votre commerce et la sécurité de votre compte. Les réglages du programme de fidélité se trouvent dans « Règles du programme » et « Identité de la carte »."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6" data-settings-language="">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plum-soft text-plum-ink">
                <Languages size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">{languageCopy.title}</h2>
                <p className="text-[13px] text-muted">{languageCopy.description}</p>
              </div>
            </div>
            <div className="mt-5">
              <LanguagePicker />
            </div>
            <p className="mt-3 text-[12px] leading-5 text-muted">{languageCopy.note}</p>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                <SunMoon size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">Apparence</h2>
                <p className="text-[13px] text-muted">
                  Choisissez le thème clair, sombre, ou aligné sur votre appareil.
                </p>
              </div>
            </div>
            <div className="mt-5">
              <ThemePicker />
            </div>
            <p className="mt-3 text-[12px] leading-5 text-muted">
              Votre préférence est enregistrée sur cet appareil et s&apos;applique à tout l&apos;espace
              commerçant, y compris le terminal caissier.
            </p>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                <UserRound size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">Profil & commerce</h2>
                <p className="text-[13px] text-muted">Ce que voient vos clients et votre équipe.</p>
              </div>
            </div>
            <div className="mt-5">
              <ProfileForm
                initial={{
                  userName: ctx.user.name,
                  email: ctx.user.email,
                  merchantName: ctx.merchant.name,
                  category: ctx.merchant.category,
                  city: ctx.merchant.city,
                }}
              />
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-plum-soft text-plum-ink">
                <KeyRound size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">Mot de passe</h2>
                <p className="text-[13px] text-muted">Changez-le régulièrement, surtout sur un appareil partagé.</p>
              </div>
            </div>
            <div className="mt-5">
              <PasswordForm />
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="card p-5 sm:p-6">
            <p className="eyebrow">Votre espace</p>
            <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">En un coup d&apos;œil</h2>
            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">Commerce</dt>
                <dd className="text-right font-semibold text-ink">{ctx.merchant.name}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">Point de vente</dt>
                <dd className="text-right font-medium text-ink">{ctx.location.name}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">Ville</dt>
                <dd className="text-right font-medium text-ink">{ctx.merchant.city}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">Rôle</dt>
                <dd className="text-right font-medium text-ink">
                  {ctx.role === "owner" ? "Responsable" : "Équipe"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">Membre depuis</dt>
                <dd className="text-right font-medium text-ink">
                  {formatDateLong(ctx.user.createdAt, ctx.location.timezone)}
                </dd>
              </div>
            </dl>
            <Link href={`/j/${ctx.merchant.slug}`} target="_blank" className="btn btn-secondary btn-sm mt-5 w-full">
              <ExternalLink size={15} aria-hidden />
              Voir ma page d&apos;inscription
            </Link>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck size={16} className="text-accent" aria-hidden />
              Vos données clients
            </h2>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-6 text-muted">
              <li>
                Les e-mails clients sont chiffrés (AES-256-GCM) et ne s&apos;affichent jamais dans votre espace.
              </li>
              <li>
                L&apos;export CSV ne contient que le code de la carte, le solde, le nombre de visites et les dates.
              </li>
              <li>
                Chaque opération est horodatée et signée (responsable ou caissier) pour rester auditable.
              </li>
            </ul>
          </section>

          <section className="rounded-3xl bg-mint-mist p-5 text-[13px] leading-6 text-accent-strong ring-1 ring-accent/10">
            <p className="flex items-start gap-2.5">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                <strong className="font-semibold">Démo portfolio.</strong> Les données vivent dans une base
                SQLite locale, les e-mails et paiements sont simulés. Aucune donnée réelle de client n&apos;est
                nécessaire.
              </span>
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
