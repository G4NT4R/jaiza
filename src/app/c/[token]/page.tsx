import { and, eq, gt } from "drizzle-orm";
import { Link2Off, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { cashierDevices, locations, merchants } from "@/db/schema";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { normalizeHex } from "@/lib/brand";
import { hashToken } from "@/lib/crypto";
import { nowMs } from "@/lib/time";
import { ClaimPanel } from "./claim-panel";

export const metadata: Metadata = {
  title: "Activer un caissier",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ClaimPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const now = nowMs();

  const rows =
    token.length >= 20
      ? await db
          .select({ device: cashierDevices, merchant: merchants })
          .from(cashierDevices)
          .innerJoin(locations, eq(locations.id, cashierDevices.locationId))
          .innerJoin(merchants, eq(merchants.id, locations.merchantId))
          .where(
            and(
              eq(cashierDevices.claimTokenHash, hashToken(token)),
              eq(cashierDevices.status, "pending"),
              gt(cashierDevices.claimExpiresAt, now),
            ),
          )
          .limit(1)
      : [];
  const row = rows[0];

  return (
    <main className="flex min-h-screen flex-col bg-ivory">
      <header className="glass-header mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-3xl items-center justify-between gap-3 rounded-full px-3.5 sm:px-4">
        <JaizaLogo href="/" size={30} />
        <div className="flex items-center gap-2">
          <span className="badge badge-neutral">Espace caissier</span>
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        {row ? (
          <section className="w-full max-w-md animate-fade-up">
            <div className="overflow-hidden rounded-[28px] bg-surface shadow-pop ring-1 ring-line">
              <div
                className="card-pattern relative px-6 pt-8 pb-7 text-white"
                style={{
                  background: `linear-gradient(140deg, ${normalizeHex(row.merchant.brandColor)}, #1C1B18)`,
                }}
              >
                <p className="text-[11px] font-semibold tracking-[0.16em] text-white/70 uppercase">
                  Invitation au comptoir
                </p>
                <h1 className="mt-2 font-display text-[2rem] leading-[1.08] font-semibold tracking-[-0.015em]">
                  Bonjour, {row.device.name}.
                </h1>
                <p className="mt-2 text-sm leading-6 text-white/85">
                  Activez cet appareil pour enregistrer les visites et remettre les récompenses des clients de{" "}
                  <strong className="font-semibold text-white">{row.merchant.name}</strong>.
                </p>
              </div>

              <div className="p-6">
                <ClaimPanel token={token} deviceName={row.device.name} />

                <div className="mt-5 rounded-2xl bg-ivory px-4 py-3.5 text-[12px] leading-5 text-muted ring-1 ring-line">
                  <p className="flex items-start gap-2">
                    <ShieldCheck size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                    <span>
                      Accès limité au comptoir : chercher une carte, ajouter une visite, remettre une
                      récompense. Ni statistiques, ni liste de clients, ni réglages.
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-5 text-center text-[12px] leading-5 text-muted">
              Ce lien est valable 15 minutes et ne fonctionne qu&apos;une seule fois.
            </p>
          </section>
        ) : (
          <section className="w-full max-w-md animate-fade-up rounded-[28px] bg-surface p-8 text-center shadow-pop ring-1 ring-line">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-saffron-soft text-saffron-strong">
              <Link2Off size={28} aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-[1.9rem] leading-tight font-semibold text-ink">
              Ce lien n&apos;est plus valable.
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              Il a expiré, a déjà été utilisé, ou l&apos;appareil a été révoqué. Demandez au responsable du
              commerce de générer un nouveau lien depuis son espace « Caissiers ».
            </p>
            <Link href="/" className="btn btn-secondary mt-6">
              Retour à l&apos;accueil
            </Link>
          </section>
        )}
      </div>

      <footer className="px-5 pb-6 text-center text-[11px] text-muted">
        Propulsé par{" "}
        <Link href="/" className="font-semibold text-ink hover:underline">
          jaiza
        </Link>
        <span className="text-saffron-strong">.</span> — démo portfolio, aucune donnée réelle requise.
      </footer>
    </main>
  );
}
