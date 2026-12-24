import { eq, sql } from "drizzle-orm";
import { ChevronRight, Download, QrCode, Search, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { FREE_CLIENT_LIMIT } from "@/lib/constants";
import { formatRelative, unitLabel } from "@/lib/format";
import { listClientsForLocation } from "@/lib/loyalty";
import { nowMs } from "@/lib/time";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireMerchant();
  const sp = await searchParams;
  const rawQ = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (rawQ ?? "").trim();
  const rows = await listClientsForLocation(ctx.location.id, q);

  const totalRows = await db
    .select({ value: sql<number>`count(*)` })
    .from(clients)
    .where(eq(clients.locationId, ctx.location.id));
  const total = totalRows[0]?.value ?? 0;
  const remainingFree = Math.max(0, FREE_CLIENT_LIMIT - total);
  const readyCount = rows.filter((c) => c.summary.ready).length;
  const now = nowMs();
  const mode = ctx.program.mode;

  return (
    <div>
      <PageHeader
        eyebrow="Votre fichier clients"
        title="Clients"
        description="Chaque carte a un code unique. Suivez les soldes, repérez qui est prêt pour une récompense et ouvrez une fiche pour le détail."
        actions={
          <a href="/api/export/clients" className="btn btn-secondary btn-sm" download>
            <Download size={15} aria-hidden />
            Exporter en CSV
          </a>
        }
      />

      {/* Search + summary */}
      <div className="card mb-5 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <form action="/clients" method="get" className="flex w-full max-w-md items-center gap-2" role="search">
          <div className="relative flex-1">
            <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
            <label htmlFor="clients-q" className="sr-only">
              Rechercher un code client
            </label>
            <input
              id="clients-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Rechercher un code (ex. 7K2M9Q)"
              className="input mono pl-10 uppercase placeholder:font-sans placeholder:normal-case"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Chercher
          </button>
          {q ? (
            <Link href="/clients" className="btn btn-ghost px-3" aria-label="Effacer la recherche">
              <X size={17} aria-hidden />
            </Link>
          ) : null}
        </form>

        <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <span className="badge badge-neutral">
            {total} client{total > 1 ? "s" : ""}
          </span>
          <span className="badge badge-success">
            <Sparkles size={12} aria-hidden />
            {readyCount} prêt{readyCount > 1 ? "s" : ""} à récompenser
          </span>
          {!ctx.isPro ? (
            <span className="badge badge-mint">
              {remainingFree} place{remainingFree > 1 ? "s" : ""} restante{remainingFree > 1 ? "s" : ""}
            </span>
          ) : null}
        </div>
      </div>

      {q ? (
        <p className="mb-3 text-[13px] text-muted">
          {rows.length} résultat{rows.length > 1 ? "s" : ""} pour «{" "}
          <span className="mono font-semibold text-ink">{q}</span> »
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="card px-6 py-14 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-mint-soft text-accent">
            {q ? <Search size={24} aria-hidden /> : <UserRound size={24} aria-hidden />}
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
            {q ? "Aucune carte ne correspond." : "Pas encore de client inscrit."}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            {q
              ? "Vérifiez le code ou essayez les 6 derniers caractères. Les codes ne contiennent ni 0, ni 1, ni L, ni O."
              : "Affichez votre QR au comptoir : chaque client qui le scanne apparaît ici dès qu'il crée sa carte."}
          </p>
          {q ? (
            <Link href="/clients" className="btn btn-secondary mt-5">
              Voir tous les clients
            </Link>
          ) : (
            <Link href="/qr" className="btn btn-primary mt-5">
              <QrCode size={16} aria-hidden />
              Afficher mon QR
            </Link>
          )}
        </div>
      ) : (
        <section className="card overflow-hidden">
          {/* Table head (desktop) */}
          <div className="hidden grid-cols-[minmax(0,1.1fr)_0.8fr_0.7fr_1fr_1.1fr_24px] items-center gap-3 border-b border-line bg-ivory/60 px-5 py-3 md:grid">
            <span className="table-head px-0">Carte</span>
            <span className="table-head px-0">Solde</span>
            <span className="table-head px-0">Visites</span>
            <span className="table-head px-0">Dernière visite</span>
            <span className="table-head px-0">Statut</span>
            <span aria-hidden />
          </div>

          <ul className="divide-y divide-line">
            {rows.map((c) => {
              const featured = c.summary.featured;
              const ready = c.summary.ready;
              return (
                <li key={c.id}>
                  <Link
                    href={`/clients/${c.code}`}
                    className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-4 transition hover:bg-mint-mist/60 sm:px-5 md:grid-cols-[minmax(0,1.1fr)_0.8fr_0.7fr_1fr_1.1fr_24px] md:gap-3"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-[12px] font-bold text-white shadow-sm"
                        style={{ background: ctx.merchant.brandColor }}
                        aria-hidden
                      >
                        {c.code.replace("C-", "").slice(0, 2)}
                      </span>
                      <span className="min-w-0">
                        <span className="mono block text-[15px] font-semibold tracking-[0.08em] text-ink">{c.code}</span>
                        <span className="mt-0.5 block text-[12px] text-muted md:hidden">
                          {c.visitsCount} visite{c.visitsCount > 1 ? "s" : ""}
                          {c.lastVisitAt ? ` · ${formatRelative(c.lastVisitAt, now, ctx.location.timezone)}` : ""}
                        </span>
                      </span>
                    </span>

                    <span className="text-right md:text-left">
                      <span className="block text-[15px] font-semibold text-ink tabular-nums">
                        {c.balance}
                        <span className="ml-1 text-[12px] font-normal text-muted">{unitLabel(mode, c.balance)}</span>
                      </span>
                      <span className="mt-0.5 block text-[12px] text-muted md:hidden">
                        {ready ? "Récompense prête" : featured ? `Encore ${c.summary.remaining}` : "—"}
                      </span>
                    </span>

                    <span className="hidden text-sm text-ink tabular-nums md:block">{c.visitsCount}</span>

                    <span className="hidden text-sm text-muted md:block">
                      {c.lastVisitAt ? formatRelative(c.lastVisitAt, now, ctx.location.timezone) : "Jamais encore"}
                    </span>

                    <span className="hidden md:block">
                      {ready ? (
                        <span className="badge badge-success">
                          <Sparkles size={12} aria-hidden />
                          Prête à récompenser
                        </span>
                      ) : featured ? (
                        <span className="badge badge-neutral">
                          Encore {c.summary.remaining} {unitLabel(mode, c.summary.remaining)}
                        </span>
                      ) : (
                        <span className="badge badge-neutral">Nouveau</span>
                      )}
                    </span>

                    <ChevronRight
                      size={17}
                      className="hidden text-muted transition group-hover:translate-x-0.5 group-hover:text-accent md:block"
                      aria-hidden
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="mt-5 flex items-start gap-2 text-[12px] leading-5 text-muted">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
        <span>
          Confidentiel par conception : les e-mails clients et les données de contact ne sont jamais affichés
          dans cet espace, ni inclus dans l&apos;export CSV. Celui-ci ne contient que le code, le solde, le
          nombre de visites et les dates.
        </span>
      </p>
    </div>
  );
}
