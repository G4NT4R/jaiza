import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Gift,
  PlusCircle,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LoyaltyCard } from "@/components/loyalty-card";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { formatDateLong, formatDateTime, formatRelative, unitLabel } from "@/lib/format";
import { nowMs } from "@/lib/time";
import { getClientDetail } from "@/lib/loyalty";
import { AdjustForm } from "./adjust-form";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return { title: `Client ${code.toUpperCase()}` };
}

export default async function ClientDetailPage({ params }: Props) {
  const ctx = await requireMerchant();
  const { code } = await params;

  let detail: Awaited<ReturnType<typeof getClientDetail>>;
  try {
    detail = await getClientDetail(ctx.location.id, code);
  } catch (error) {
    if (error instanceof AppError && error.code === "client_not_found") notFound();
    throw error;
  }

  const { snapshot, history } = detail;
  const now = nowMs();
  const mode = ctx.program.mode;
  const featured = snapshot.summary.featured;
  const ready = snapshot.summary.ready;
  const redeemed = history.filter((tx) => tx.type === "redeem").length;

  return (
    <div>
      <Link
        href="/clients"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft size={15} aria-hidden />
        Tous les clients
      </Link>

      <PageHeader
        eyebrow="Fiche client"
        title={
          <span className="mono tracking-[0.06em]">
            Carte {snapshot.code}
          </span>
        }
        description={
          <>
            Inscrit le {formatDateLong(snapshot.createdAt, ctx.location.timezone)} ·{" "}
            {snapshot.lastVisitAt
              ? `dernière visite ${formatRelative(snapshot.lastVisitAt, now, ctx.location.timezone)}`
              : "aucune visite enregistrée pour l'instant"}
            .
          </>
        }
        actions={
          <Link href="/scan" className="btn btn-primary btn-sm">
            <ScanLine size={15} aria-hidden />
            Scanner une carte
          </Link>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)]">
        {/* Left column: card + facts */}
        <div className="space-y-5">
          <div className="mx-auto w-full max-w-[460px]">
            <LoyaltyCard
              merchantName={ctx.merchant.name}
              logoUrl={ctx.merchant.logoUrl}
              brandColor={ctx.merchant.brandColor}
              tagline={ctx.merchant.tagline}
              city={ctx.merchant.city}
              mode={mode}
              creditAmount={ctx.program.creditAmount}
              stampGoal={ctx.program.stampGoal}
              balance={snapshot.balance}
              code={snapshot.code}
              summary={snapshot.summary}
              memberSince={snapshot.createdAt}
              eyebrow="Vue côté client"
            />
          </div>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <UserRound size={16} className="text-muted" aria-hidden />
              Informations de la carte
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              <div>
                <dt className="text-[12px] text-muted">Code client</dt>
                <dd className="mono mt-0.5 font-semibold tracking-[0.08em] text-ink">{snapshot.code}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted">Solde actuel</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {snapshot.balance} {unitLabel(mode, snapshot.balance)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted">Visites comptées</dt>
                <dd className="mt-0.5 font-semibold text-ink">{snapshot.visitsCount}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted">Récompenses remises</dt>
                <dd className="mt-0.5 font-semibold text-ink">{redeemed}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                  <CalendarDays size={12} aria-hidden />
                  Inscrit le
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {formatDateLong(snapshot.createdAt, ctx.location.timezone)}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                  <Clock size={12} aria-hidden />
                  Dernière visite
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {snapshot.lastVisitAt
                    ? formatDateTime(snapshot.lastVisitAt, ctx.location.timezone)
                    : "Jamais encore"}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl bg-ivory p-4 ring-1 ring-line">
              {ready && featured ? (
                <p className="flex items-start gap-2.5 text-[13px] leading-6 text-ink">
                  <Sparkles size={16} className="mt-0.5 shrink-0 text-saffron-strong" aria-hidden />
                  <span>
                    <span className="font-semibold">Récompense prête :</span> « {featured.title} » (
                    {featured.cost} {unitLabel(mode, featured.cost)}). Le client peut la réclamer au
                    comptoir.
                  </span>
                </p>
              ) : featured ? (
                <p className="flex items-start gap-2.5 text-[13px] leading-6 text-ink">
                  <Gift size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <span>
                    Encore <span className="font-semibold">{snapshot.summary.remaining}</span>{" "}
                    {unitLabel(mode, snapshot.summary.remaining)} avant « {featured.title} » (
                    {featured.cost} {unitLabel(mode, featured.cost)}).
                  </span>
                </p>
              ) : (
                <p className="text-[13px] leading-6 text-muted">
                  Aucune récompense active : ajoutez-en une pour que ce client ait un palier à atteindre.
                </p>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-muted">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <span>
                Aucune donnée de contact n&apos;est affichée ici. Si le client a fourni un e-mail, il est
                conservé chiffré, uniquement pour retrouver sa carte.
              </span>
            </p>
          </section>
        </div>

        {/* Right column: adjustment + history */}
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-plum-soft text-plum-ink">
                <SlidersHorizontal size={18} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg leading-tight font-semibold text-ink">Corriger le solde</h2>
                <p className="mt-1 text-[13px] leading-6 text-muted">
                  Un oubli, une erreur de saisie, un geste commercial ? Corrigez le solde en le
                  justifiant. Le solde ne peut jamais devenir négatif.
                </p>
              </div>
            </div>
            <div className="mt-5">
              <AdjustForm
                code={snapshot.code}
                mode={mode}
                creditAmount={ctx.program.creditAmount}
                currentBalance={snapshot.balance}
              />
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <p className="eyebrow">Historique</p>
                <h2 className="mt-0.5 font-display text-xl leading-tight font-semibold text-ink">
                  Parcours de la carte
                </h2>
              </div>
              <span className="badge badge-neutral">{history.length} opération{history.length > 1 ? "s" : ""}</span>
            </div>

            {history.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-semibold text-ink">Aucune visite pour l&apos;instant.</p>
                <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-muted">
                  Scannez la carte du client pour enregistrer sa première visite.
                </p>
              </div>
            ) : (
              <ul className="max-h-[560px] divide-y divide-line overflow-y-auto">
                {history.map((tx) => {
                  const meta =
                    tx.type === "credit"
                      ? { icon: PlusCircle, tint: "bg-mint-soft text-accent", label: "Visite créditée" }
                      : tx.type === "redeem"
                        ? { icon: Gift, tint: "bg-saffron-soft text-saffron-strong", label: "Récompense remise" }
                        : { icon: SlidersHorizontal, tint: "bg-plum-soft text-plum-ink", label: "Ajustement" };
                  const Icon = meta.icon;
                  return (
                    <li key={tx.id} className="flex items-start gap-3.5 px-5 py-3.5">
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tint}`}>
                        <Icon size={17} aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-ink">
                          {tx.note ?? meta.label}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-5 text-muted">
                          {meta.label} · {formatDateTime(tx.createdAt, ctx.location.timezone)} ·{" "}
                          {tx.actorType === "cashier" ? "Caissier" : "Responsable"}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={`text-sm font-semibold tabular-nums ${tx.amount > 0 ? "text-success" : "text-ink"}`}>
                          {tx.amount > 0 ? "+" : "−"}
                          {Math.abs(tx.amount)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">solde {tx.balanceAfter}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
