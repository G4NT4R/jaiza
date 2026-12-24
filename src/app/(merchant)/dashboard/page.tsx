import {
  ArrowRight,
  ArrowUpRight,
  Gift,
  PlusCircle,
  QrCode,
  Repeat,
  ScanLine,
  SlidersHorizontal,
  Sparkles,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { requireMerchant } from "@/lib/auth";
import { FREE_CLIENT_LIMIT } from "@/lib/constants";
import { formatRelative, greeting, progressPercent, unitLabel } from "@/lib/format";
import { getDashboardData, listActiveRewards } from "@/lib/loyalty";
import { nowMs } from "@/lib/time";

export const metadata: Metadata = { title: "Tableau de bord" };

function VisitsChart({ data }: { data: { key: string; label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const peak = Math.max(...data.map((d) => d.count));

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-muted">Visites enregistrées sur 14 jours</p>
          <p className="mt-1 font-display text-3xl leading-none font-semibold text-ink">
            {total}
            <span className="ml-1.5 font-sans text-[13px] font-medium text-muted">
              {unitLabel("stamps", total).replace("tampon", "visite")}
            </span>
          </p>
        </div>
        <span className="badge badge-mint">Pic : {peak}</span>
      </div>

      <div className="mt-6 flex h-44 items-end gap-1 sm:gap-2" role="img" aria-label={`${total} visites sur les 14 derniers jours`}>
        {data.map((day, i) => {
          const height = day.count === 0 ? 3 : Math.max(8, Math.round((day.count / max) * 100));
          const isToday = i === data.length - 1;
          return (
            <div key={day.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span
                className={`text-[10px] font-semibold tabular-nums transition ${
                  day.count > 0 ? "text-muted group-hover:text-ink" : "text-transparent"
                }`}
              >
                {day.count}
              </span>
              <div
                className={`w-full max-w-[26px] rounded-t-lg transition-[height] duration-500 ${
                  isToday
                    ? "bg-saffron shadow-[0_8px_18px_-8px_rgba(232,163,61,0.9)]"
                    : day.count > 0
                      ? "bg-mint/80 group-hover:bg-mint"
                      : "bg-line"
                }`}
                style={{ height: `${height}%` }}
                title={`${day.label} : ${day.count} ${day.count > 1 ? "visites" : "visite"}`}
              />
              <span
                className={`h-4 text-[10px] leading-4 whitespace-nowrap ${
                  isToday ? "font-semibold text-ink" : "text-muted"
                } ${i % 2 === 0 || isToday ? "opacity-100" : "opacity-0 sm:opacity-100"}`}
              >
                {isToday ? "Auj." : day.label.split(" ")[1]}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[12px] leading-5 text-muted">
        Chaque barre représente les visites créditées (tampons ou points ajoutés) un jour donné, dans le
        fuseau horaire du commerce.
      </p>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: typeof Users;
  tint: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tint}`}>
          <Icon size={18} aria-hidden />
        </span>
      </div>
      <p className="mt-3 font-display text-[2.1rem] leading-none font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-2 text-[12px] leading-5 text-muted">{sub}</p>
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireMerchant();
  const sp = await searchParams;
  const activeRewards = await listActiveRewards(ctx.location.id);
  const data = await getDashboardData(ctx.location, activeRewards);

  const firstName = ctx.user.name.split(" ")[0];
  const today = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: ctx.location.timezone,
  }).format(new Date());
  const isStamps = ctx.program.mode === "stamps";
  const cheapest = activeRewards[0] ?? null;
  const remaining = Math.max(0, FREE_CLIENT_LIMIT - data.totalClients);
  const usage = progressPercent(data.totalClients, FREE_CLIENT_LIMIT);
  const now = nowMs();

  return (
    <div>
      <PageHeader
        eyebrow={today}
        title={`${greeting(ctx.location.timezone)}, ${firstName}.`}
        description={
          isStamps
            ? "Voici ce qui se passe au comptoir : qui revient, combien de visites, et qui a mérité sa récompense."
            : "Voici ce qui se passe au comptoir : qui revient, combien de points cumulés, et qui a mérité sa récompense."
        }
        actions={
          <>
            <Link href="/qr" className="btn btn-secondary btn-sm">
              <QrCode size={15} aria-hidden />
              Afficher le QR
            </Link>
            <Link href="/scan" className="btn btn-primary btn-sm">
              <ScanLine size={15} aria-hidden />
              Scanner une carte
            </Link>
          </>
        }
      />

      {sp.welcome === "1" ? (
        <div className="mb-6">
          <Alert tone="success">
            <p className="font-semibold">Votre programme est en ligne.</p>
            <p className="mt-0.5">
              Imprimez votre affiche QR et posez-la au comptoir pour recevoir vos premiers clients.{" "}
              <Link href="/qr" className="font-semibold underline underline-offset-2">
                Ouvrir l&apos;affiche
              </Link>
            </p>
          </Alert>
        </div>
      ) : null}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Clients inscrits"
          value={data.totalClients}
          sub={`+${data.newClients30d} au cours des 30 derniers jours`}
          icon={Users}
          tint="bg-mint-soft text-accent"
        />
        <KpiCard
          label="Visites · 30 jours"
          value={data.visits30d}
          sub={`${data.rewardsGiven} récompense${data.rewardsGiven > 1 ? "s" : ""} remise${data.rewardsGiven > 1 ? "s" : ""} sur la période`}
          icon={ScanLine}
          tint="bg-saffron-soft text-saffron-strong"
        />
        <KpiCard
          label="Taux de retour"
          value={`${data.returnRate}%`}
          sub={`${data.returningClients} client${data.returningClients > 1 ? "s" : ""} revenu${data.returningClients > 1 ? "s" : ""} au moins 2 fois`}
          icon={Repeat}
          tint="bg-plum-soft text-plum-ink"
        />
        <KpiCard
          label="Récompenses prêtes"
          value={data.readyCount}
          sub={
            cheapest
              ? `Clients à ${cheapest.cost} ${unitLabel(ctx.program.mode)} ou plus`
              : "Ajoutez une récompense pour en débloquer"
          }
          icon={Gift}
          tint="bg-success-soft text-success"
        />
      </div>

      {/* Chart + side cards */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
        <section className="card p-5 sm:p-6">
          <VisitsChart data={data.visitsChart} />
        </section>

        <div className="space-y-5">
          {/* Ready clients */}
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Au comptoir</p>
                <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">Prêts à récompenser</h2>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-saffron-soft text-saffron-strong">
                <Sparkles size={19} aria-hidden />
              </span>
            </div>

            {data.readyClients.length === 0 ? (
              <p className="mt-4 text-sm leading-6 text-muted">
                {cheapest
                  ? `Personne n'a encore atteint ${cheapest.cost} ${unitLabel(ctx.program.mode, cheapest.cost)}. Dès que c'est le cas, le client apparaît ici.`
                  : "Ajoutez une récompense pour que vos clients aient un palier à atteindre."}
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {data.readyClients.map((client) => (
                  <li key={client.code}>
                    <Link
                      href={`/clients/${client.code}`}
                      className="group flex items-center justify-between gap-3 rounded-xl py-2.5 transition hover:bg-mint-mist"
                    >
                      <span className="mono pl-1 text-sm font-semibold tracking-wide text-ink">{client.code}</span>
                      <span className="flex items-center gap-2">
                        <span className="badge badge-success">
                          {client.balance} {unitLabel(ctx.program.mode, client.balance)}
                        </span>
                        <ArrowUpRight size={15} className="text-muted transition group-hover:text-accent" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {data.readyCount > data.readyClients.length ? (
              <Link href="/clients" className="link mt-3 inline-flex text-[13px]">
                Voir les {data.readyCount} clients prêts
              </Link>
            ) : null}
          </section>

          {/* Plan usage */}
          <section className="card p-5 sm:p-6">
            {ctx.isPro ? (
              <>
                <span className="badge badge-plum">Jaiza Pro</span>
                <h2 className="mt-3 font-display text-xl leading-tight font-semibold text-ink">
                  Clients illimités, merci !
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Votre abonnement est actif. Gérez la formule ou la facturation simulée depuis votre
                  espace abonnement.
                </p>
                <Link href="/subscription" className="link mt-3 inline-flex text-[13px]">
                  Gérer mon abonnement
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="badge badge-mint">Offre gratuite</span>
                  <span className="text-[13px] font-semibold text-ink">
                    {data.totalClients} / {FREE_CLIENT_LIMIT} clients
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-ivory ring-1 ring-line" aria-hidden>
                  <div
                    className={`h-full rounded-full transition-[width] ${usage >= 100 ? "bg-danger" : "bg-mint"}`}
                    style={{ width: `${usage}%` }}
                  />
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">
                  {remaining === 0
                    ? "La limite de 30 clients est atteinte : les nouvelles cartes sont suspendues jusqu'au passage à Pro."
                    : `Encore ${remaining} carte${remaining > 1 ? "s" : ""} disponible${remaining > 1 ? "s" : ""} avant la limite de l'offre gratuite.`}
                </p>
                <Link
                  href="/subscription"
                  className="btn btn-secondary btn-sm mt-4 w-full"
                >
                  Découvrir Jaiza Pro
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </>
            )}
          </section>
        </div>
      </div>

      {/* Recent activity */}
      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">Journal</p>
            <h2 className="mt-0.5 font-display text-xl leading-tight font-semibold text-ink">Dernières opérations</h2>
          </div>
          <Link href="/clients" className="link inline-flex items-center gap-1 text-[13px]">
            Tous les clients
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>

        {data.recent.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-semibold text-ink">Aucune opération pour l&apos;instant.</p>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
              Scannez la carte d&apos;un client ou saisissez son code pour enregistrer sa première visite.
            </p>
            <Link href="/scan" className="btn btn-primary btn-sm mt-4">
              <ScanLine size={15} aria-hidden />
              Ouvrir le scanner
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {data.recent.map((tx) => {
              const meta =
                tx.type === "credit"
                  ? { icon: PlusCircle, tint: "bg-mint-soft text-accent", sign: "+" }
                  : tx.type === "redeem"
                    ? { icon: Gift, tint: "bg-saffron-soft text-saffron-strong", sign: "−" }
                    : { icon: SlidersHorizontal, tint: "bg-plum-soft text-plum-ink", sign: tx.amount > 0 ? "+" : "−" };
              const Icon = meta.icon;
              return (
                <li key={tx.id}>
                  <Link
                    href={`/clients/${tx.clientCode}`}
                    className="flex items-center gap-3.5 px-5 py-3.5 transition hover:bg-ivory sm:px-6"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.tint}`}>
                      <Icon size={17} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        <span className="mono mr-2 font-semibold">{tx.clientCode}</span>
                        {tx.note ?? (tx.type === "credit" ? "Visite" : tx.type === "redeem" ? "Récompense" : "Ajustement")}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted">
                        {tx.type === "credit" ? "Visite créditée" : tx.type === "redeem" ? "Récompense remise" : "Ajustement manuel"}{" "}
                        · {formatRelative(tx.createdAt, now, ctx.location.timezone)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className={`text-sm font-semibold tabular-nums ${
                          tx.amount > 0 ? "text-success" : "text-ink"
                        }`}
                      >
                        {meta.sign}
                        {Math.abs(tx.amount)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">solde {tx.balanceAfter}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Quick links */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            href: "/rewards",
            icon: Gift,
            title: "Récompenses",
            body: `${activeRewards.length} palier${activeRewards.length > 1 ? "s" : ""} actif${activeRewards.length > 1 ? "s" : ""} — ajustez les coûts ou ajoutez-en un nouveau.`,
          },
          {
            href: "/branding",
            icon: Sparkles,
            title: "Identité de la carte",
            body: "Couleur, logo, phrase d'accueil : voyez la carte de vos clients changer en direct.",
          },
          {
            href: "/cashiers",
            icon: QrCode,
            title: "Caissiers",
            body: "Donnez au comptoir un accès limité au scanner, révocable à tout instant.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="card group block p-5 transition hover:border-accent/40 hover:shadow-lift">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-soft text-accent">
                <Icon size={17} aria-hidden />
              </span>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-ink">
                {item.title}
                <ArrowRight size={14} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
              </p>
              <p className="mt-1 text-[13px] leading-5 text-muted">{item.body}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
