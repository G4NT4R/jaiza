import { Gift, Info, Sparkles } from "lucide-react";
import { eq, sql } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { unitLabel } from "@/lib/format";
import { listActiveRewards } from "@/lib/loyalty";
import { ProgramForm } from "./program-form";

export const metadata: Metadata = { title: "Règles du programme" };

export default async function ProgramPage() {
  const ctx = await requireMerchant();
  const [countRows, activeRewards] = await Promise.all([
    db.select({ value: sql<number>`count(*)` }).from(clients).where(eq(clients.locationId, ctx.location.id)),
    listActiveRewards(ctx.location.id),
  ]);
  const clientsCount = countRows[0]?.value ?? 0;
  const mode = ctx.program.mode;
  const cheapest = activeRewards[0] ?? null;
  const visitsForCheapest = cheapest ? Math.ceil(cheapest.cost / ctx.program.creditAmount) : null;

  return (
    <div>
      <PageHeader
        eyebrow="Le programme"
        title="Règles du programme"
        description="Le rythme de votre carte, ce que rapporte une visite, et comment vos clients progressent vers leur récompense."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <ProgramForm
          initial={{
            mode,
            creditAmount: ctx.program.creditAmount,
            stampGoal: ctx.program.stampGoal,
            minPurchaseCents: ctx.program.minPurchaseCents,
            collectEmail: ctx.program.collectEmail,
          }}
          clientsCount={clientsCount}
        />

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="card p-5 sm:p-6">
            <p className="eyebrow">En direct</p>
            <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
              Ce que vit votre client
            </h2>
            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">Une visite</dt>
                <dd className="font-semibold text-ink">
                  +{ctx.program.creditAmount} {unitLabel(mode, ctx.program.creditAmount)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">Type de carte</dt>
                <dd className="font-semibold text-ink">
                  {mode === "stamps" ? `Tampons · ${ctx.program.stampGoal} cases` : "Points"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <dt className="text-muted">Première récompense</dt>
                <dd className="text-right font-semibold text-ink">
                  {cheapest ? (
                    <>
                      {cheapest.title}
                      <span className="block text-[12px] font-normal text-muted">
                        {cheapest.cost} {unitLabel(mode, cheapest.cost)}
                        {visitsForCheapest
                          ? ` · ~${visitsForCheapest} visite${visitsForCheapest > 1 ? "s" : ""}`
                          : ""}
                      </span>
                    </>
                  ) : (
                    "Aucune active"
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted">Achat minimum</dt>
                <dd className="font-semibold text-ink">
                  {ctx.program.minPurchaseCents > 0
                    ? `${(ctx.program.minPurchaseCents / 100).toLocaleString("fr-FR")} MAD`
                    : "Aucun"}
                </dd>
              </div>
            </dl>
            <a href="/branding" className="btn btn-secondary btn-sm mt-5 w-full">
              <Sparkles size={15} aria-hidden />
              Voir la carte côté client
            </a>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Info size={16} className="text-accent" aria-hidden />
              Bon à savoir
            </h2>
            <ul className="mt-3 space-y-2.5 text-[13px] leading-6 text-muted">
              <li className="flex gap-2.5">
                <Gift size={15} className="mt-1 shrink-0 text-saffron-strong" aria-hidden />
                Les paliers de récompense se gèrent dans l&apos;onglet « Récompenses ». Le coût le plus bas
                sert de cible sur la carte.
              </li>
              <li className="flex gap-2.5">
                <Gift size={15} className="mt-1 shrink-0 text-saffron-strong" aria-hidden />
                Modifier le rythme ne touche pas aux soldes déjà cumulés : seules les prochaines visites
                appliquent le nouveau montant.
              </li>
              <li className="flex gap-2.5">
                <Gift size={15} className="mt-1 shrink-0 text-saffron-strong" aria-hidden />
                Le mode choisi se verrouille dès le premier client inscrit, pour ne jamais mélanger deux
                unités sur une même carte.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
