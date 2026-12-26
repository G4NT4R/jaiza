import { eq, sql } from "drizzle-orm";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock,
  CreditCard,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { cashierDevices, clients } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Alert } from "@/components/ui/alert";
import { resumeSubscriptionAction, subscribeAction } from "@/actions/subscription";
import { CancelSubscriptionForm } from "./cancel-form";
import { requireMerchant } from "@/lib/auth";
import {
  FREE_CASHIER_LIMIT,
  FREE_CLIENT_LIMIT,
  PRO_ANNUAL_CENTS,
  PRO_MONTHLY_CENTS,
} from "@/lib/constants";
import { formatDateLong, formatMAD, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Abonnement" };

const FREE_FEATURES = [
  `Jusqu'à ${FREE_CLIENT_LIMIT} clients`,
  `Jusqu'à ${FREE_CASHIER_LIMIT} caissiers`,
  "Carte de fidélité sur le téléphone des clients",
  "Mode tampons ou points, récompenses illimitées",
  "QR, affiche à imprimer et export CSV",
  "Identité de la carte (couleur, logo, phrase)",
];

const PRO_FEATURES = [
  "Clients illimités — aucune coupure au 31e client",
  "Caissiers illimités pour toute l'équipe",
  "Toutes les fonctionnalités de l'offre gratuite",
  "Export CSV complet de votre fichier clients",
  "La même carte et la même identité, signature Jaiza comprise",
];

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireMerchant();
  const sp = await searchParams;
  const flash = typeof sp.flash === "string" ? sp.flash : null;

  const [clientRows, deviceRows] = await Promise.all([
    db.select({ value: sql<number>`count(*)` }).from(clients).where(eq(clients.locationId, ctx.location.id)),
    db
      .select({ value: sql<number>`count(*)` })
      .from(cashierDevices)
      .where(sql`${cashierDevices.locationId} = ${ctx.location.id} and ${cashierDevices.status} <> 'revoked'`),
  ]);
  const clientCount = clientRows[0]?.value ?? 0;
  const deviceCount = deviceRows[0]?.value ?? 0;

  const sub = ctx.subscription;
  const active = ctx.isPro;
  const canceling = active && sub?.cancelAtPeriodEnd === true;
  const currentPlan = active && sub ? sub.plan : null;
  const periodEnd = active && sub ? formatDateLong(sub.currentPeriodEnd, ctx.location.timezone) : null;
  const expired = Boolean(sub && !active && sub.status === "active");
  const monthlyEquivalent = Math.round(PRO_ANNUAL_CENTS / 12);
  const overFree = clientCount > FREE_CLIENT_LIMIT || deviceCount > FREE_CASHIER_LIMIT;

  const flashContent =
    flash === "pro-monthly" ? (
      <Alert tone="success">
        <p className="font-semibold">Bienvenue dans Jaiza Pro — formule mensuelle.</p>
        <p className="mt-0.5">
          Votre espace est débloqué : clients et caissiers illimités.{" "}
          <span className="font-medium">Paiement simulé : aucune carte n&apos;a été demandée, aucun montant n&apos;a été prélevé.</span>
        </p>
      </Alert>
    ) : flash === "pro-annual" ? (
      <Alert tone="success">
        <p className="font-semibold">Bienvenue dans Jaiza Pro — formule annuelle.</p>
        <p className="mt-0.5">
          Votre espace est débloqué pour 12 mois : clients et caissiers illimités.{" "}
          <span className="font-medium">Paiement simulé : aucune carte n&apos;a été demandée, aucun montant n&apos;a été prélevé.</span>
        </p>
      </Alert>
    ) : flash === "canceling" ? (
      <Alert tone="warning">
        <p className="font-semibold">Résiliation enregistrée.</p>
        <p className="mt-0.5">
          Jaiza Pro reste actif jusqu&apos;au {periodEnd ?? "terme de la période"}, puis votre compte repasse
          automatiquement sur l&apos;offre gratuite. Vos clients et leurs soldes sont conservés.
        </p>
      </Alert>
    ) : flash === "resumed" ? (
      <Alert tone="success">
        <p className="font-semibold">Résiliation annulée.</p>
        <p className="mt-0.5">Jaiza Pro reste actif sans interruption jusqu&apos;au {periodEnd ?? "terme de la période"}.</p>
      </Alert>
    ) : null;

  return (
    <div>
      <PageHeader
        eyebrow="Équipe & compte"
        title="Abonnement"
        description="Commencez gratuitement, sans limite de temps. Passez à Pro quand votre fichier grandit : 30 clients, c'est le moment de débloquer la suite."
      />

      <div className="space-y-5">
        {flashContent}

        {!active && overFree ? (
          <Alert tone="warning">
            <p className="font-semibold">Votre offre gratuite est pleine.</p>
            <p className="mt-0.5">
              Les nouvelles cartes sont suspendues au-delà de {FREE_CLIENT_LIMIT} clients (ou{" "}
              {FREE_CASHIER_LIMIT} caissiers). Vos {clientCount} clients existants gardent leur carte et leur
              solde : rien n&apos;est supprimé. Passez à Pro pour accueillir la suite.
            </p>
          </Alert>
        ) : null}

        {/* Current state */}
        <section className="card overflow-hidden">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3.5">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  active ? "bg-plum text-white" : "bg-mint-soft text-accent"
                }`}
              >
                {active ? <Sparkles size={21} aria-hidden /> : <ShieldCheck size={21} aria-hidden />}
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  Votre formule aujourd&apos;hui
                </p>
                <h2 className="mt-0.5 font-display text-2xl leading-tight font-semibold text-ink">
                  {active
                    ? `Jaiza Pro · ${currentPlan === "annual" ? "annuel" : "mensuel"}`
                    : "Offre gratuite"}
                </h2>
                <p className="mt-1 text-[13px] leading-6 text-muted">
                  {active ? (
                    canceling ? (
                      <>
                        Actif jusqu&apos;au <strong className="font-semibold text-ink">{periodEnd}</strong>, puis
                        retour à l&apos;offre gratuite.
                      </>
                    ) : (
                      <>
                        Actif jusqu&apos;au <strong className="font-semibold text-ink">{periodEnd}</strong>.{" "}
                        {currentPlan === "annual"
                          ? `${formatMAD(PRO_ANNUAL_CENTS)} par an, soit ${formatMAD(monthlyEquivalent)} par mois.`
                          : `${formatMAD(PRO_MONTHLY_CENTS)} par mois.`}
                      </>
                    )
                  ) : expired ? (
                    <>
                      Votre abonnement Pro a expiré le {formatDateLong(sub!.currentPeriodEnd, ctx.location.timezone)}.
                      Vous pouvez le réactiver à tout moment.
                    </>
                  ) : (
                    <>
                      Sans limite de temps. {clientCount} client{clientCount > 1 ? "s" : ""} sur {FREE_CLIENT_LIMIT} ·{" "}
                      {deviceCount} caissier{deviceCount > 1 ? "s" : ""} sur {FREE_CASHIER_LIMIT}.
                    </>
                  )}
                </p>
              </div>
            </div>

            {active && !canceling ? (
              <CancelSubscriptionForm />
            ) : active && canceling ? (
              <form action={resumeSubscriptionAction} className="shrink-0">
                <SubmitButton variant="secondary" size="sm" pendingText="Reprise…" icon={<RotateCcw size={15} aria-hidden />}>
                  Reprendre mon abonnement
                </SubmitButton>
              </form>
            ) : null}
          </div>

          {!active ? (
            <div className="border-t border-line bg-ivory/60 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted">
                <span className="flex items-center gap-2">
                  <Users size={15} className="text-accent" aria-hidden />
                  <strong className="font-semibold text-ink">{clientCount}</strong> / {FREE_CLIENT_LIMIT} clients
                </span>
                <span className="flex items-center gap-2">
                  <CreditCard size={15} className="text-accent" aria-hidden />
                  <strong className="font-semibold text-ink">{deviceCount}</strong> / {FREE_CASHIER_LIMIT} caissiers
                </span>
                <Link href="/clients" className="link ml-auto inline-flex items-center gap-1">
                  Voir mes clients
                  <ArrowRight size={14} aria-hidden />
                </Link>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden>
                <div
                  className={`h-full rounded-full ${clientCount >= FREE_CLIENT_LIMIT ? "bg-danger" : "bg-mint"}`}
                  style={{ width: `${Math.min(100, Math.round((clientCount / FREE_CLIENT_LIMIT) * 100))}%` }}
                />
              </div>
            </div>
          ) : null}
        </section>

        {/* Plans */}
        <div className="grid items-stretch gap-5 lg:grid-cols-3">
          {/* Free */}
          <section className="card flex flex-col p-6">
            <p className="eyebrow">Pour démarrer</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">Gratuit</h2>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[2.6rem] leading-none font-semibold tracking-tight text-ink">0</span>
              <span className="text-sm font-medium text-muted">MAD</span>
              <span className="text-[13px] text-muted">/ toujours</span>
            </p>
            <p className="mt-3 text-[13px] leading-6 text-muted">
              Le programme complet pour un commerce qui démarre. Pas de carte bancaire, pas de date
              d&apos;expiration.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[13px] leading-5 text-ink">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.6} aria-hidden />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {!active ? (
                <span className="btn btn-secondary w-full pointer-events-none opacity-70" aria-current="true">
                  <Check size={16} aria-hidden />
                  Votre formule actuelle
                </span>
              ) : (
                <p className="rounded-2xl bg-ivory px-4 py-3 text-center text-[12px] leading-5 text-muted ring-1 ring-line">
                  {canceling
                    ? "Vous y repasserez à la fin de la période."
                    : "Résiliez Pro pour revenir à l'offre gratuite à la fin de la période."}
                </p>
              )}
            </div>
          </section>

          {/* Monthly */}
          <section className="card flex flex-col border-accent/30 p-6 ring-1 ring-accent/10">
            <p className="eyebrow text-accent">Pour grandir</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold text-ink">Pro · mensuel</h2>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[2.6rem] leading-none font-semibold tracking-tight text-ink">
                {formatNumber(PRO_MONTHLY_CENTS / 100)}
              </span>
              <span className="text-sm font-medium text-muted">MAD</span>
              <span className="text-[13px] text-muted">/ mois</span>
            </p>
            <p className="mt-3 text-[13px] leading-6 text-muted">
              Sans engagement. Passez à Pro le jour où vous accueillez votre 31e client.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[13px] leading-5 text-ink">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.6} aria-hidden />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {active && currentPlan === "monthly" ? (
                <span className="btn btn-secondary w-full pointer-events-none opacity-70" aria-current="true">
                  <Check size={16} aria-hidden />
                  Votre formule actuelle
                </span>
              ) : (
                <form action={subscribeAction}>
                  <input type="hidden" name="plan" value="monthly" />
                  <SubmitButton className="w-full" pendingText="Activation…" icon={<Sparkles size={16} aria-hidden />}>
                    {active ? "Passer au mensuel" : "Activer Pro mensuel"}
                  </SubmitButton>
                </form>
              )}
            </div>
          </section>

          {/* Annual */}
          <section className="relative flex flex-col overflow-hidden rounded-3xl bg-plum p-6 text-white shadow-pop">
            <span className="absolute top-5 right-5 rounded-full bg-saffron px-2.5 py-1 text-[11px] font-bold text-saffron-ink">
              2 mois offerts
            </span>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">Le plus choisi</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-semibold">Pro · annuel</h2>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[2.6rem] leading-none font-semibold tracking-tight">
                {formatNumber(PRO_ANNUAL_CENTS / 100)}
              </span>
              <span className="text-sm font-medium text-white/80">MAD</span>
              <span className="text-[13px] text-white/70">/ an</span>
            </p>
            <p className="mt-3 text-[13px] leading-6 text-white/80">
              Soit {formatMAD(monthlyEquivalent)} par mois, payés une fois. Le choix des commerces installés.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[13px] leading-5">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-saffron" strokeWidth={2.8} aria-hidden />
                  <span className="text-white/95">{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {active && currentPlan === "annual" ? (
                <span className="btn btn-on-brand w-full pointer-events-none opacity-80" aria-current="true">
                  <Check size={16} aria-hidden />
                  Votre formule actuelle
                </span>
              ) : (
                <form action={subscribeAction}>
                  <input type="hidden" name="plan" value="annual" />
                  <SubmitButton variant="saffron" className="w-full" pendingText="Activation…" icon={<Sparkles size={16} aria-hidden />}>
                    {active ? "Passer à l'annuel" : "Activer Pro annuel"}
                  </SubmitButton>
                </form>
              )}
            </div>
          </section>
        </div>

        {/* Simulated billing disclosure */}
        <section className="card p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Info size={16} className="text-saffron-strong" aria-hidden />
                Comment ça marche dans cette démo
              </h2>
              <p className="mt-2 text-[13px] leading-6 text-muted">
                Jaiza est un projet portfolio : le paiement est <strong className="font-semibold text-ink">simulé</strong>.
                Aucune carte bancaire n&apos;est demandée, aucun prestataire de paiement n&apos;est appelé et aucun
                montant n&apos;est prélevé. Cliquer sur « Activer » enregistre simplement un abonnement actif dans la
                base de démonstration, avec une échéance à 30 jours (mensuel) ou 365 jours (annuel).
              </p>
              <p className="mt-2 text-[13px] leading-6 text-muted">
                En production, ces mêmes boutons ouvriraient une session de paiement sécurisée (Stripe ou
                équivalent) et l&apos;abonnement ne serait activé qu&apos;à la confirmation du paiement.
              </p>
            </div>
            <dl className="grid shrink-0 gap-3 text-[13px] sm:grid-cols-2 lg:w-[340px] lg:grid-cols-1">
              <div className="flex items-start gap-2.5 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
                <Clock size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                <div>
                  <dt className="font-semibold text-ink">Sans engagement</dt>
                  <dd className="text-[12px] leading-5 text-muted">Résiliez en un clic, l&apos;accès court jusqu&apos;à la fin de la période.</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
                <CalendarCheck size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                <div>
                  <dt className="font-semibold text-ink">Vos données restent</dt>
                  <dd className="text-[12px] leading-5 text-muted">Un retour à l&apos;offre gratuite ne supprime ni clients ni soldes.</dd>
                </div>
              </div>
            </dl>
          </div>
        </section>

        <p className="flex items-start gap-2 text-[12px] leading-5 text-muted">
          <X size={14} className="mt-0.5 shrink-0 text-muted" aria-hidden />
          <span>
            Aucune commission sur vos ventes, aucun frais d&apos;installation, aucun engagement de durée. Les
            prix sont indiqués en dirhams marocains (MAD), hors taxes éventuelles.
          </span>
        </p>
      </div>
    </div>
  );
}
