import { eq, sql } from "drizzle-orm";
import { ArrowDown, Check, Clock, Gift, MapPin, Smartphone, Stamp } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo, JaizaMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { FREE_CLIENT_LIMIT } from "@/lib/constants";
import { normalizeHex, shadeHex } from "@/lib/brand";
import { initials, unitLabel } from "@/lib/format";
import { getPublicProgramBySlug } from "@/lib/loyalty";
import { JoinForm } from "./join-form";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const context = await getPublicProgramBySlug(slug);
  if (!context) return { title: "Programme introuvable" };
  return {
    title: `Carte de fidélité · ${context.merchant.name}`,
    description:
      context.merchant.tagline ??
      `Rejoignez le programme de fidélité de ${context.merchant.name} : chaque visite a sa récompense.`,
  };
}

export default async function JoinPage({ params }: Props) {
  const { slug } = await params;
  const context = await getPublicProgramBySlug(slug);
  if (!context) notFound();

  const { merchant, location, program, rewards, isPro } = context;
  const countRows = await db
    .select({ value: sql<number>`count(*)` })
    .from(clients)
    .where(eq(clients.locationId, location.id));
  const clientCount = countRows[0]?.value ?? 0;
  const full = !isPro && clientCount >= FREE_CLIENT_LIMIT;

  const color = normalizeHex(merchant.brandColor);
  const dark = shadeHex(color, 0.7);
  const isStamps = program.mode === "stamps";
  const cheapest = rewards[0] ?? null;
  const goal = cheapest?.cost ?? program.stampGoal;

  return (
    <div className="min-h-screen bg-ivory">
      <header className="glass-header sticky top-3 z-40 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-3 rounded-full px-3 sm:px-4">
        <span className="inline-flex items-center gap-2 pl-1 text-[13px] font-medium text-ink">
          <JaizaMark size={24} />
          <span>
            Propulsé par <span className="font-semibold">Jaiza</span>
          </span>
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-ivory px-3 py-1.5 text-[12px] font-medium text-muted ring-1 ring-line sm:inline-flex">
            <MapPin size={13} aria-hidden />
            {merchant.city}
          </span>
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Branded hero */}
      <section
        className="card-pattern relative isolate mt-3 overflow-hidden text-white"
        style={{ background: `linear-gradient(140deg, ${color} 0%, ${dark} 100%)` }}
      >
        <div className="card-sheen pointer-events-none absolute inset-0 -z-10" aria-hidden />
        <div className="mx-auto max-w-6xl px-5 pt-10 pb-24 sm:pt-14 sm:pb-28">
          <div className="flex items-center gap-4">
            {merchant.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={merchant.logoUrl}
                alt=""
                className="h-16 w-16 rounded-2xl bg-white object-cover shadow-pop ring-2 ring-white/30"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold tracking-wide ring-1 ring-white/25">
                {initials(merchant.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-white/75 uppercase">
                Programme de fidélité
              </p>
              <h1 className="mt-1 truncate font-display text-3xl leading-tight font-semibold tracking-[-0.01em] sm:text-5xl">
                {merchant.name}
              </h1>
            </div>
          </div>
          <p className="mt-6 max-w-2xl font-display text-2xl leading-snug font-medium text-white/95 italic sm:text-[2rem]">
            {merchant.tagline ?? "Chaque visite a sa récompense."}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#rejoindre" className="btn btn-saffron btn-lg">
              Obtenir ma carte
              <ArrowDown size={18} aria-hidden />
            </a>
            <span className="rounded-full bg-white/10 px-3.5 py-2 text-[13px] font-medium text-white/85 ring-1 ring-white/15">
              {isStamps
                ? `${program.creditAmount} ${unitLabel("stamps", program.creditAmount)} par visite · ${program.stampGoal} cases`
                : `${program.creditAmount} points par visite`}
            </span>
          </div>
        </div>
      </section>

      <main className="mx-auto -mt-12 max-w-6xl px-5 pb-20">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
          {/* Explanation column */}
          <div className="space-y-6">
            {/* Stamps preview */}
            <section className="card p-6 sm:p-7">
              <p className="eyebrow">Votre carte</p>
              <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-ink sm:text-[1.8rem]">
                {isStamps ? "Un tampon à chaque passage." : "Des points à chaque passage."}
              </h2>
              <p className="mt-2 max-w-lg text-[15px] leading-7 text-muted">
                {isStamps
                  ? `À chaque visite, votre carte gagne ${program.creditAmount} ${unitLabel("stamps", program.creditAmount)}. Une fois les cases pleines, votre récompense vous attend au comptoir.`
                  : `À chaque visite, votre carte gagne ${program.creditAmount} points. Dès que vous avez assez de points, échangez-les contre une récompense au comptoir.`}
              </p>

              {isStamps ? (
                <div className="mt-6 rounded-3xl bg-ivory p-5 ring-1 ring-line">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">
                      {goal} {unitLabel("stamps", goal)} → {cheapest ? cheapest.title : "votre récompense"}
                    </p>
                    <span className="badge badge-mint">
                      <Stamp size={12} aria-hidden />
                      {program.stampGoal} cases
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                    {Array.from({ length: Math.min(12, goal) }, (_, i) => (
                      <div
                        key={i}
                        className={
                          i < Math.min(3, Math.min(12, goal))
                            ? "flex aspect-square items-center justify-center rounded-full bg-mint text-white shadow-sm"
                            : "flex aspect-square items-center justify-center rounded-full border-2 border-dashed border-line-strong/35 text-[12px] font-semibold text-muted/60"
                        }
                      >
                        {i < 3 ? (
                          <Check size={17} strokeWidth={3} aria-hidden />
                        ) : (
                          <span className="mono">{i + 1}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-[12px] text-muted">Exemple de progression : 3 visites sur {Math.min(12, goal)}.</p>
                </div>
              ) : null}
            </section>

            {/* Steps */}
            <section className="card p-6 sm:p-7">
              <p className="eyebrow">Comment ça marche</p>
              <ol className="mt-5 space-y-5">
                {[
                  {
                    icon: Smartphone,
                    title: "1. Créez votre carte ici",
                    body: "Elle reste dans ce téléphone, accessible par un simple lien. Pas d'application à installer.",
                  },
                  {
                    icon: Stamp,
                    title: "2. Présentez votre QR au comptoir",
                    body: `Le personnel le scanne en une seconde et ajoute ${unitLabel(program.mode, program.creditAmount)} à votre carte.`,
                  },
                  {
                    icon: Gift,
                    title: "3. Profitez de votre récompense",
                    body: "Dès que votre solde atteint le palier, la récompense se débloque et se retire au comptoir.",
                  },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.title} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                        <Icon size={19} aria-hidden />
                      </span>
                      <div>
                        <p className="text-[15px] font-semibold text-ink">{step.title}</p>
                        <p className="mt-0.5 text-sm leading-6 text-muted">{step.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* Rewards */}
            <section className="card p-6 sm:p-7">
              <p className="eyebrow">Les récompenses</p>
              <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-ink">
                Ce qui vous attend.
              </h2>
              {rewards.length === 0 ? (
                <p className="mt-3 text-sm leading-6 text-muted">
                  Les premières récompenses arrivent bientôt. Votre carte est déjà valable.
                </p>
              ) : (
                <ul className="mt-5 divide-y divide-line">
                  {rewards.map((reward, i) => (
                    <li key={reward.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-saffron-soft text-lg font-semibold text-saffron-strong">
                        {reward.cost}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[15px] font-semibold text-ink">{reward.title}</p>
                          {i === 0 ? <span className="badge badge-saffron">Le plus accessible</span> : null}
                        </div>
                        {reward.description ? (
                          <p className="mt-0.5 text-sm leading-6 text-muted">{reward.description}</p>
                        ) : null}
                        <p className="mt-1 text-[12px] text-muted">
                          {reward.cost} {unitLabel(program.mode, reward.cost)} · soit ~
                          {Math.ceil(reward.cost / program.creditAmount)}{" "}
                          {Math.ceil(reward.cost / program.creditAmount) > 1 ? "visites" : "visite"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Join column */}
          <div className="lg:sticky lg:top-24">
            <JoinForm
              slug={slug}
              collectEmail={program.collectEmail}
              full={full}
              mode={program.mode}
              creditAmount={program.creditAmount}
              merchantName={merchant.name}
              primaryLabel={full ? "Programme complet" : "Obtenir ma carte"}
            />
            <p className="mt-4 flex items-center justify-center gap-2 text-center text-[12px] text-muted">
              <Clock size={13} aria-hidden />
              Moins de 30 secondes · aucun mot de passe à retenir
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 text-[12px] leading-5 text-muted sm:flex-row">
          <JaizaLogo href="/" size={24} className="scale-90" />
          <p className="text-center sm:text-right">
            <a href="/conditions" className="hover:text-ink">
              Conditions
            </a>{" "}
            ·{" "}
            <a href="/confidentialite" className="hover:text-ink">
              Confidentialité
            </a>{" "}
            · Vos e-mails sont chiffrés et ne s&apos;affichent jamais côté commerce.
          </p>
        </div>
      </footer>
    </div>
  );
}
