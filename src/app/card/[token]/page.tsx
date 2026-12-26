import { Check, Gift, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { AutoRefresh } from "@/components/auto-refresh";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { LoyaltyCard } from "@/components/loyalty-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Alert } from "@/components/ui/alert";
import { normalizeHex } from "@/lib/brand";
import { formatDateLong, initials, progressPercent, unitLabel } from "@/lib/format";
import { getPublicCardByToken } from "@/lib/loyalty";

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const card = await getPublicCardByToken(token);
  if (!card) return { title: "Carte introuvable", robots: { index: false, follow: false } };
  return {
    title: `Ma carte · ${card.merchant.name}`,
    description: `Votre carte de fidélité ${card.merchant.name} : ${card.balance} ${unitLabel(card.program.mode, card.balance)}.`,
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function CardPage({ params, searchParams }: Props) {
  const { token } = await params;
  const sp = await searchParams;
  const card = await getPublicCardByToken(token);
  if (!card) notFound();

  const { merchant, program, rewards, balance, code } = card;
  const color = normalizeHex(merchant.brandColor);
  const isNew = sp.new === "1";
  const isReturning = sp.returning === "1";
  const isStamps = program.mode === "stamps";
  const goal = rewards.featured?.cost ?? program.stampGoal;

  const qrSvg = await QRCode.toString(`JAIZA:${code}`, {
    type: "svg",
    margin: 1,
    width: 216,
    errorCorrectionLevel: "M",
    color: { dark: "#1C1B18", light: "#FFFFFF" },
  });

  return (
    <div className="min-h-screen bg-ivory">
      {/* Top bar */}
      <header className="glass-header sticky top-3 z-30 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-5xl items-center justify-between gap-3 rounded-full px-3.5">
        <span className="flex min-w-0 items-center gap-2.5 pl-1">
          {merchant.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={merchant.logoUrl} alt="" className="h-7 w-7 shrink-0 rounded-lg object-cover" />
          ) : (
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
              style={{ background: color }}
            >
              {initials(merchant.name)}
            </span>
          )}
          <span className="truncate text-sm font-semibold text-ink">{merchant.name}</span>
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <AutoRefresh />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-5">
        {/* Contextual banner */}
        {isNew ? (
          <div className="mb-6 animate-fade-up">
            <Alert tone="success">
              <p className="font-semibold">Bienvenue ! Votre carte est prête.</p>
              <p className="mt-0.5">
                Gardez cette page en favori (ou ajoutez-la à votre écran d&apos;accueil) : elle vous
                suit à chaque visite.
              </p>
            </Alert>
          </div>
        ) : isReturning ? (
          <div className="mb-6 animate-fade-up">
            <Alert tone="info">
              <p className="font-semibold">Nous avons retrouvé votre carte.</p>
              <p className="mt-0.5">Votre solde et votre historique sont intacts. À très vite au comptoir.</p>
            </Alert>
          </div>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          {/* Left: the card + how to earn */}
          <div className="space-y-6">
            <div className="animate-fade-up">
              <LoyaltyCard
                merchantName={merchant.name}
                logoUrl={merchant.logoUrl}
                brandColor={color}
                tagline={merchant.tagline}
                city={merchant.city}
                mode={program.mode}
                creditAmount={program.creditAmount}
                stampGoal={program.stampGoal}
                balance={balance}
                code={code}
                summary={rewards}
                memberSince={card.createdAt}
                eyebrow="Votre carte de fidélité"
                animate
              />
            </div>

            {/* How to earn */}
            <section className="card p-5 sm:p-6">
              <p className="eyebrow">À chaque visite</p>
              <div className="mt-4 flex items-start gap-4">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
                  style={{ background: color }}
                >
                  <Sparkles size={20} aria-hidden />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-ink">
                    {isStamps
                      ? `Le personnel scanne votre QR et ajoute ${program.creditAmount} ${unitLabel("stamps", program.creditAmount)}.`
                      : `Le personnel scanne votre QR et ajoute ${program.creditAmount} points.`}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    {rewards.ready && rewards.featured
                      ? `Vous avez assez pour « ${rewards.featured.title} » : demandez-le au comptoir, il sera retiré de votre carte.`
                      : rewards.featured
                        ? `Encore ${rewards.remaining} ${unitLabel(program.mode, rewards.remaining)} avant « ${rewards.featured.title} ».`
                        : "Les récompenses de ce programme arrivent bientôt."}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-2.5 border-t border-line pt-4 text-[13px] leading-5 text-muted sm:grid-cols-3">
                <p className="flex items-center gap-2">
                  <Check size={14} className="text-accent" strokeWidth={3} aria-hidden />
                  Sans application à installer
                </p>
                <p className="flex items-center gap-2">
                  <Check size={14} className="text-accent" strokeWidth={3} aria-hidden />
                  Membre depuis le {formatDateLong(card.createdAt)}
                </p>
                <p className="flex items-center gap-2">
                  <Check size={14} className="text-accent" strokeWidth={3} aria-hidden />
                  {card.visitsCount} {card.visitsCount > 1 ? "visites comptées" : "visite comptée"}
                </p>
              </div>
            </section>
          </div>

          {/* Right: QR + rewards */}
          <div className="space-y-6">
            <section className="card p-5 text-center sm:p-6">
              <p className="eyebrow">À présenter au comptoir</p>
              <div className="mx-auto mt-4 w-fit rounded-3xl bg-white p-3 shadow-sm ring-1 ring-line">
                <div
                  className="[&>svg]:block [&>svg]:h-[196px] [&>svg]:w-[196px]"
                  aria-label={`QR code de votre carte ${code}`}
                  role="img"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
              </div>
              <p className="mono mt-4 text-[22px] leading-none font-semibold tracking-[0.14em] text-ink">{code}</p>
              <p className="mt-2 text-[13px] leading-5 text-muted">
                Scannez ce QR ou dictez ce code au personnel. C&apos;est votre carte.
              </p>
              <div className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-muted">
                <QrCode size={14} aria-hidden />
                Code personnel — ne partagez pas cette page.
              </div>
            </section>

            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Vos récompenses</p>
                  <h2 className="mt-1 font-display text-xl leading-tight font-semibold text-ink">
                    Ce que vous pouvez débloquer
                  </h2>
                </div>
                <Gift size={20} className="shrink-0 text-saffron-strong" aria-hidden />
              </div>

              {rewards.active.length === 0 ? (
                <p className="mt-4 text-sm leading-6 text-muted">
                  Les récompenses arrivent bientôt. Votre solde reste bien compté.
                </p>
              ) : (
                <ul className="mt-5 space-y-5">
                  {rewards.active.map((reward) => {
                    const ready = balance >= reward.cost;
                    const percent = progressPercent(balance, reward.cost);
                    const missing = Math.max(0, reward.cost - balance);
                    return (
                      <li key={reward.id}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">{reward.title}</p>
                            {reward.description ? (
                              <p className="mt-0.5 text-[13px] leading-5 text-muted">{reward.description}</p>
                            ) : null}
                          </div>
                          <span className={`badge shrink-0 ${ready ? "badge-success" : "badge-neutral"}`}>
                            {ready ? "Prête" : `${missing} ${unitLabel(program.mode, missing)}`}
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-ivory ring-1 ring-line">
                            <div
                              className={`h-full rounded-full transition-[width] duration-700 ${ready ? "bg-saffron" : "bg-mint"}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="mono w-[72px] shrink-0 text-right text-[12px] text-muted">
                            {Math.min(balance, reward.cost)} / {reward.cost}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {balance > goal && rewards.ready ? (
                <p className="mt-5 rounded-2xl bg-saffron-soft px-4 py-3 text-[13px] leading-5 text-saffron-strong">
                  Vous avez plusieurs récompenses disponibles : le comptoir peut en retirer plusieurs à la suite.
                </p>
              ) : null}
            </section>

            <div className="flex items-start gap-2.5 rounded-2xl bg-mint-mist px-4 py-3.5 text-[12px] leading-5 text-accent-strong ring-1 ring-accent/10">
              <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden />
              <p>
                Cette page est votre accès personnel : elle contient un jeton secret. Si vous changez de
                téléphone, rescanez le QR du comptoir avec le même e-mail pour la retrouver.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 py-7 text-center text-[12px] leading-5 text-muted sm:flex-row sm:text-left">
          <JaizaLogo href="/" size={24} className="scale-90" />
          <p>
            <Link href="/conditions" className="hover:text-ink">
              Conditions
            </Link>{" "}
            ·{" "}
            <Link href="/confidentialite" className="hover:text-ink">
              Confidentialité
            </Link>{" "}
            · Une question ? Adressez-vous directement à {merchant.name}.
          </p>
        </div>
      </footer>
    </div>
  );
}
