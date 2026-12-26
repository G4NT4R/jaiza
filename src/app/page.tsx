import {
  ArrowRight,
  BarChart3,
  Check,
  Gift,
  Play,
  Plus,
  QrCode,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stamp,
  WifiOff,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { loginDemoAction } from "@/actions/auth";
import { LanguageToggle } from "@/components/language-toggle";
import { LoyaltyCard } from "@/components/loyalty-card";
import { JaizaLogo } from "@/components/logo";
import { SubmitButton } from "@/components/submit-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { BRAND_PRESETS } from "@/lib/brand";
import { getI18n } from "@/lib/i18n/server";
import type { RewardView } from "@/lib/reward-summary";

export const metadata: Metadata = {
  title: "Jaiza — Chaque visite a sa récompense",
  description:
    "La carte de fidélité de vos clients, sur leur téléphone. Un QR au comptoir, un tampon par visite, des récompenses concrètes. Gratuit jusqu'à 30 clients.",
};

const DEMO_REWARDS: RewardView[] = [
  { id: "demo-1", title: "Café offert", description: "Un espresso ou un allongé, c'est nous.", cost: 8 },
  { id: "demo-2", title: "Pâtisserie maison", description: "Un pain au chocolat ou une corne de gazelle.", cost: 12 },
  { id: "demo-3", title: "Brunch du week-end", description: "Formule complète, jus pressé inclus.", cost: 20 },
];

const NAV_LINKS = [
  { href: "#fonctionnalites", key: "features" },
  { href: "#comment", key: "how" },
  { href: "#tarifs", key: "pricing" },
  { href: "#faq", key: "faq" },
] as const;

async function DemoQr() {
  const svg = await QRCode.toString("https://jaiza.app/j/cafe-zellige", {
    type: "svg",
    margin: 1,
    width: 132,
    errorCorrectionLevel: "M",
    color: { dark: "#0D5C4B", light: "#FFFFFF" },
  });
  return (
    <span
      className="block overflow-hidden rounded-xl bg-white p-1 shadow-sm ring-1 ring-line [&>svg]:h-28 [&>svg]:w-28"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function HeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div
        className="absolute -inset-x-6 -top-8 bottom-2 -z-10 rounded-[44px] bg-mint-soft/80 rotate-[-5deg]"
        aria-hidden
      />
      <div
        className="absolute -right-4 -bottom-6 -z-10 h-44 w-44 rounded-full bg-saffron-soft blur-2xl"
        aria-hidden
      />
      <div className="relative animate-fade-up">
        <LoyaltyCard
          merchantName="Café Zellige"
          brandColor="#5B2A56"
          tagline="Le café qui vous connaît."
          mode="stamps"
          creditAmount={1}
          stampGoal={8}
          balance={5}
          rewards={DEMO_REWARDS}
          code="C-7K2M9Q"
          memberSince={Date.UTC(2026, 9, 12)}
          animate
          className="rotate-[-2.2deg] transition duration-500 hover:rotate-0"
        />
      </div>

      <div className="animate-float absolute -top-5 -right-3 hidden items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-pop sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron text-saffron-ink">
          <Sparkles size={15} aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold text-muted">Café Zellige</p>
          <p className="text-[13px] font-semibold text-ink">Récompense prête</p>
        </div>
      </div>

      <div className="animate-float absolute -bottom-6 -left-2 flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-pop [animation-delay:1.4s] sm:-left-8">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mint text-white">
          <Stamp size={15} aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="text-[11px] font-semibold text-muted">Au comptoir</p>
          <p className="text-[13px] font-semibold text-ink">Visite ajoutée · +1 tampon</p>
        </div>
      </div>
    </div>
  );
}

function MiniBrandCard({
  name,
  tagline,
  color,
  mode,
  filled,
  goal,
  balance,
}: {
  name: string;
  tagline: string;
  color: string;
  mode: "stamps" | "points";
  filled?: number;
  goal?: number;
  balance?: number;
}) {
  return (
    <div
      className="card-pattern relative flex aspect-[1.55/1] flex-col justify-between overflow-hidden rounded-2xl p-4 text-white shadow-card"
      style={{ background: color }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-semibold">{name}</p>
        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase">
          {mode === "stamps" ? "Tampons" : "Points"}
        </span>
      </div>
      {mode === "stamps" ? (
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: goal ?? 8 }, (_, i) => (
            <span
              key={i}
              className={
                i < (filled ?? 0)
                  ? "flex h-5 w-5 items-center justify-center rounded-full bg-saffron text-saffron-ink"
                  : "h-5 w-5 rounded-full border border-dashed border-white/35"
              }
            >
              {i < (filled ?? 0) ? <Check size={11} strokeWidth={3} aria-hidden /> : null}
            </span>
          ))}
        </div>
      ) : (
        <div>
          <p className="font-display text-3xl leading-none font-semibold">{balance ?? 120}</p>
          <p className="mt-1 text-[11px] text-white/80">points cumulés</p>
        </div>
      )}
      <p className="truncate text-[10px] text-white/80">{tagline}</p>
    </div>
  );
}

const FEATURES = [
  {
    icon: Smartphone,
    title: "La carte qui vit sur leur téléphone",
    body: "Pas d'app à installer, pas de carte en plastique. Le client scanne le QR du comptoir et obtient une carte web à garder en favori, avec son code C-XXXXXX et son QR à présenter à chaque visite.",
  },
  {
    icon: Gift,
    title: "Des récompenses qui se débloquent",
    body: "Café offert à 8 tampons, pâtisserie à 12, brunch à 20 : chaque palier se débloque tout seul. Modifiez, ajoutez ou mettez en pause une récompense — la carte suit dans la seconde.",
  },
  {
    icon: ScanLine,
    title: "Un scanner qui tient dans la poche",
    body: "Le responsable ou un caissier scanne la carte avec la caméra, ou tape le code au clavier. Un geste, et le tampon est compté. Chaque caissier reçoit son propre accès, révocable à tout instant.",
  },
  {
    icon: WifiOff,
    title: "Même quand le réseau hésite",
    body: "Un tampon enregistré hors ligne part dans une file locale et se synchronise au retour de la connexion. Chaque opération porte une référence unique : un rejeu ne compte jamais deux fois.",
  },
  {
    icon: BarChart3,
    title: "Le tableau de bord des retours",
    body: "Clients inscrits, taux de retour, visites des 14 derniers jours, récompenses prêtes à servir : vous voyez ce qui fait revenir les gens, et qui est prêt à repartir avec sa récompense.",
  },
  {
    icon: ShieldCheck,
    title: "Vos clients restent les vôtres",
    body: "Quand vous collectez les e-mails, ils sont chiffrés et ne s'affichent jamais dans votre espace. Le consentement est versionné, l'export CSV ne contient aucune donnée personnelle.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Ai-je besoin d'une carte physique ou d'un appareil spécial ?",
    a: "Non. Une affiche A4 avec votre QR suffit : imprimez-la depuis votre espace et posez-la au comptoir. Le téléphone du caissier (ou le vôtre) sert de scanner. Une plaque NFC pourra rejoindre le dispositif plus tard.",
  },
  {
    q: "Mes clients doivent-ils installer une application ?",
    a: "Non plus. La carte s'ouvre dans le navigateur en scannant le QR. Le client peut l'ajouter à son écran d'accueil, et retrouver sa carte sur un autre téléphone en rescannant le QR avec le même e-mail.",
  },
  {
    q: "Que voit un caissier ?",
    a: "Uniquement le scanner, le solde du client après recherche, et les boutons pour ajouter un tampon ou retirer une récompense. Ni la liste des clients, ni les réglages, ni le tableau de bord. Son accès est un lien à usage unique, révocable immédiatement.",
  },
  {
    q: "Puis-je changer de mode (tampons ↔ points) plus tard ?",
    a: "Tant qu'aucun client n'a de solde, oui. Dès que des tampons ou des points ont été comptés, le mode se verrouille pour ne pas mélanger deux unités ; vous restez libre de modifier le rythme, les récompenses et les seuils.",
  },
  {
    q: "Combien ça coûte ?",
    a: "Gratuit jusqu'à 30 clients. Au-delà, Jaiza Pro coûte 249 MAD par mois et par point de vente, ou 2 490 MAD par an (deux mois offerts). Dans cette démonstration, l'abonnement est simulé : aucune carte bancaire n'est demandée.",
  },
  {
    q: "Et mes données, où sont-elles ?",
    a: "Cette démo stocke tout dans une base SQLite/libSQL. Les e-mails clients sont chiffrés (AES-256-GCM) et recherchés via une empreinte HMAC, jamais en clair. Un déploiement réel utiliserait une base hébergée (Turso ou Supabase) et des sauvegardes — c'est un projet portfolio, pas un service commercial.",
  },
];

export default async function LandingPage() {
  const { t } = await getI18n();

  return (
    <div className="min-h-screen overflow-x-clip bg-ivory">
      {/* ---------------- Header ---------------- */}
      <header className="glass-header sticky top-3 z-40 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-3 rounded-full px-3 sm:px-4">
        <JaizaLogo href="/" size={30} />
        <nav aria-label={t.landing.nav.label} className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted transition hover:text-ink"
            >
              {t.landing.nav[link.key]}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <Link href="/login" className="btn btn-ghost btn-sm hidden sm:inline-flex">
            {t.landing.header.login}
          </Link>
          <Link href="/signup" className="btn btn-primary btn-sm">
            {t.landing.header.signup}
          </Link>
        </div>
      </header>

      <main>
        {/* ---------------- Hero ---------------- */}
        <section className="relative">
          <div className="hero-glow pointer-events-none absolute inset-0 -z-10" aria-hidden />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-12 pb-20 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pt-20 lg:pb-28">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[12px] font-medium text-muted shadow-card">
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" aria-hidden />
                La fidélité des commerces de proximité, sans carte en plastique
              </span>
              <h1 className="mt-6 font-display text-[2.65rem] leading-[1.04] font-semibold tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.15rem]">
                Chaque visite a sa{" "}
                <span className="relative inline-block text-accent italic">
                  récompense.
                  <svg
                    className="absolute -bottom-2 left-0 h-3 w-full text-saffron"
                    viewBox="0 0 220 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d="M2 8.5C48 3.5 132 2 218 6.5"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-[17px] leading-8 text-muted">
                Jaiza installe votre carte de fidélité sur le téléphone de vos clients : un QR au
                comptoir, un tampon par visite, et une récompense qui donne envie de revenir. Vous,
                vous voyez enfin qui revient.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup" className="btn btn-primary btn-lg">
                  Créer mon programme
                  <ArrowRight size={18} aria-hidden />
                </Link>
                <form action={loginDemoAction}>
                  <SubmitButton variant="secondary" size="lg" pendingText="Ouverture de la démo…" icon={<Play size={17} aria-hidden />}>
                    Essayer la démo
                  </SubmitButton>
                </form>
              </div>
              <p className="mt-4 text-[13px] text-muted">
                Démo ouverte : <span className="mono text-ink">demo@jaiza.app</span> ·{" "}
                <span className="mono text-ink">demo1234</span> — aucune inscription nécessaire.
              </p>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
                {["Gratuit jusqu'à 30 clients", "Prêt en 5 minutes", "Sans engagement"].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint-soft text-accent">
                      <Check size={12} strokeWidth={3} aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pb-6 lg:pb-0">
              <HeroCard />
            </div>
          </div>

          <div className="border-y border-line bg-surface/60">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-5 py-4 text-[13px] text-muted">
              <span className="font-medium text-ink">Pensé pour les comptoirs :</span>
              {["Cafés & salons de thé", "Boulangeries", "Restaurants & snacks", "Coiffeurs & beauté", "Boutiques", "Salles de sport"].map(
                (label, i) => (
                  <span key={label} className="flex items-center gap-8">
                    {i > 0 ? <span className="hidden h-1 w-1 rounded-full bg-line-strong/50 sm:block" aria-hidden /> : null}
                    {label}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>

        {/* ---------------- How it works ---------------- */}
        <section id="comment" className="scroll-mt-28 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">Comment ça marche</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                Trois gestes au comptoir. C&apos;est tout.
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">
                Pas de formation, pas de matériel. Vous créez le programme, vous affichez le QR, vous
                tamponnez. Le client n&apos;a qu&apos;à scanner.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <article className="card p-6">
                <div className="flex h-36 items-center justify-center gap-3 rounded-2xl bg-ivory">
                  {["#0D5C4B", "#5B2A56", "#1E3A5F", "#7A2E2E"].map((c, i) => (
                    <span
                      key={c}
                      className="flex h-14 w-10 items-end justify-center rounded-xl pb-2 shadow-sm ring-2 ring-white"
                      style={{ background: c, transform: `rotate(${[-8, -3, 3, 8][i]}deg)` }}
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-saffron" aria-hidden />
                    </span>
                  ))}
                </div>
                <p className="mt-6 mono text-xs font-semibold tracking-[0.18em] text-accent">01</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">Créez votre programme</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Tampons ou points, rythme, récompenses, couleur : l&apos;aperçu de la carte se met à
                  jour en direct. Comptez cinq minutes.
                </p>
              </article>

              <article className="card p-6">
                <div className="flex h-36 items-center justify-center gap-4 rounded-2xl bg-ivory">
                  <DemoQr />
                  <div className="hidden text-left sm:block">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">Affiche A4</p>
                    <p className="mt-1 font-display text-lg leading-tight font-semibold text-ink">
                      Scannez,
                      <br />
                      c&apos;est offert.
                    </p>
                    <p className="mt-1.5 text-[11px] text-muted">Votre QR est prêt à imprimer.</p>
                  </div>
                </div>
                <p className="mt-6 mono text-xs font-semibold tracking-[0.18em] text-accent">02</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">Affichez votre QR</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Imprimez l&apos;affiche et posez-la au comptoir. Le client scanne, accepte les
                  conditions, et sa carte apparaît en dix secondes.
                </p>
              </article>

              <article className="card p-6">
                <div className="flex h-36 flex-col items-center justify-center gap-3 rounded-2xl bg-ivory">
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 8 }, (_, i) => (
                      <span
                        key={i}
                        className={
                          i < 5
                            ? "flex h-7 w-7 items-center justify-center rounded-full bg-mint text-white shadow-sm"
                            : "h-7 w-7 rounded-full border-2 border-dashed border-line-strong/40"
                        }
                      >
                        {i < 5 ? <Check size={13} strokeWidth={3} aria-hidden /> : null}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs font-medium text-muted">5 / 8 tampons</p>
                </div>
                <p className="mt-6 mono text-xs font-semibold tracking-[0.18em] text-accent">03</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">Un tampon par visite</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Le caissier scanne la carte — ou tape le code C-XXXXXX. Le compteur grimpe, la
                  récompense se débloque, et se retire en un geste.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------- Features ---------------- */}
        <section id="fonctionnalites" className="scroll-mt-28 bg-surface/70 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <div className="max-w-2xl">
              <p className="eyebrow">Dans la boîte</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                Tout ce qu&apos;il faut pour donner envie de revenir.
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">
                Le parcours complet, du QR scanné à la récompense servie — sans briques inutiles.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                const highlight = index === 0;
                return (
                  <article
                    key={feature.title}
                    className={
                      highlight
                        ? "card relative overflow-hidden bg-mint p-7 text-white md:col-span-2 md:flex md:items-center md:gap-8"
                        : "card p-7"
                    }
                  >
                    {highlight ? (
                      <>
                        <div className="md:flex-1">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-saffron ring-1 ring-white/20">
                            <Icon size={21} aria-hidden />
                          </span>
                          <h3 className="mt-5 font-display text-2xl leading-tight font-semibold">{feature.title}</h3>
                          <p className="mt-3 text-[15px] leading-7 text-white/85">{feature.body}</p>
                        </div>
                        <div className="mt-6 shrink-0 md:mt-0">
                          <LoyaltyCard
                            merchantName="Café Zellige"
                            brandColor="#5B2A56"
                            mode="stamps"
                            creditAmount={1}
                            stampGoal={8}
                            balance={8}
                            rewards={DEMO_REWARDS}
                            code="C-7K2M9Q"
                            className="max-w-[260px] scale-[0.92] shadow-none"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mint-soft text-accent">
                          <Icon size={21} aria-hidden />
                        </span>
                        <h3 className="mt-5 text-lg font-semibold text-ink">{feature.title}</h3>
                        <p className="mt-2 text-[15px] leading-7 text-muted">{feature.body}</p>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------- Brand ---------------- */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="eyebrow">Votre marque, signée Jaiza</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                La carte ressemble à votre commerce, pas à un logiciel.
              </h2>
              <p className="mt-5 text-[16px] leading-7 text-muted">
                Choisissez votre couleur, importez votre logo, ajoutez une phrase qui vous ressemble.
                Les tampons restent safran, le texte reste lisible, et la signature « Propulsé par
                Jaiza » reste sur la carte, sur toutes les formules. Le client voit votre nom
                d&apos;abord.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 shadow-card">
                  {BRAND_PRESETS.map((preset) => (
                    <span
                      key={preset.hex}
                      title={preset.name}
                      className="h-6 w-6 rounded-full ring-2 ring-surface shadow-sm"
                      style={{ background: preset.hex }}
                    />
                  ))}
                  <span className="ml-1 text-xs font-medium text-muted">Vos couleurs</span>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-saffron-soft px-3.5 py-2 text-xs font-semibold text-saffron-strong">
                  <Sparkles size={13} aria-hidden />
                  Contraste vérifié
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:pt-8">
                <MiniBrandCard
                  name="Café Zellige"
                  tagline="Le café qui vous connaît."
                  color="#5B2A56"
                  mode="stamps"
                  filled={5}
                  goal={8}
                />
              </div>
              <div className="space-y-4">
                <MiniBrandCard name="Studio Nour" tagline="Coiffure & soin · Rabat" color="#1E3A5F" mode="points" balance={120} />
                <MiniBrandCard name="Épicerie Lalla" tagline="Les bons produits, près de chez vous." color="#0D5C4B" mode="stamps" filled={8} goal={8} />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Pricing ---------------- */}
        <section id="tarifs" className="scroll-mt-28 bg-surface/70 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow">Tarifs</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.75rem]">
                Gratuit pour commencer.
                <br />
                Pro quand le comptoir est plein.
              </h2>
              <p className="mt-4 text-[16px] leading-7 text-muted">
                Tant que vous avez moins de 30 clients, vous ne payez rien. Pas d&apos;essai qui
                expire, pas de carte bancaire pour démarrer.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl items-stretch gap-5 md:grid-cols-2">
              <article className="card flex flex-col p-7 sm:p-8">
                <p className="text-sm font-semibold text-accent">Gratuit</p>
                <div className="mt-4 flex items-end gap-1.5">
                  <span className="font-display text-5xl leading-none font-semibold text-ink">0</span>
                  <span className="pb-1 text-sm font-medium text-muted">MAD / mois</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">
                  Pour lancer votre programme et voir vos clients revenir.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-ink">
                  {[
                    "Jusqu'à 30 clients actifs",
                    "1 point de vente",
                    "Carte web + QR à imprimer",
                    "Tampons ou points, récompenses illimitées",
                    "Jusqu'à 3 caissiers",
                    "Tableau de bord et export sans e-mail",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-accent" strokeWidth={2.5} aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="btn btn-secondary btn-lg mt-8 w-full">
                  Créer mon programme
                </Link>
              </article>

              <article className="relative flex flex-col overflow-hidden rounded-3xl bg-mint p-7 text-white shadow-lift sm:p-8">
                <div className="bg-zellige pointer-events-none absolute inset-0 opacity-60" aria-hidden />
                <div className="relative flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-saffron">Jaiza Pro</p>
                    <span className="rounded-full bg-saffron px-2.5 py-1 text-[11px] font-semibold text-saffron-ink">
                      Sans limite de clients
                    </span>
                  </div>
                  <div className="mt-4 flex items-end gap-1.5">
                    <span className="font-display text-5xl leading-none font-semibold">249</span>
                    <span className="pb-1 text-sm font-medium text-white/80">MAD / mois</span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-white/80">ou 2 490 MAD / an — deux mois offerts</p>
                  <p className="mt-3 text-sm leading-6 text-white/85">
                    Pour les commerces où le comptoir ne désemplit pas.
                  </p>
                  <ul className="mt-6 space-y-3 text-sm text-white">
                    {[
                      "Clients illimités",
                      "Tout le plan Gratuit",
                      "Caissiers illimités",
                      "Export CSV de vos clients",
                      "Récompenses et marque personnalisées",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check size={16} className="mt-0.5 shrink-0 text-saffron" strokeWidth={2.5} aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-8">
                    <Link href="/login" className="btn btn-saffron btn-lg w-full">
                      Passer à Pro dans la démo
                    </Link>
                    <p className="mt-3 text-center text-[12px] text-white/70">
                      Paiement simulé : aucune carte bancaire demandée dans cette démo.
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section id="faq" className="scroll-mt-28 py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="eyebrow">Questions fréquentes</p>
              <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-[2.5rem]">
                Ce qu&apos;on nous demande au comptoir.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-muted">
                Une autre question ? La démo répond en direct : créez un programme, scannez une carte,
                regardez les chiffres bouger.
              </p>
              <form action={loginDemoAction} className="mt-6">
                <SubmitButton variant="secondary" pendingText="Ouverture…" icon={<QrCode size={16} aria-hidden />}>
                  Ouvrir la démo
                </SubmitButton>
              </form>
            </div>
            <div className="divide-y divide-line rounded-3xl border border-line bg-surface px-6 shadow-card sm:px-8">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[16px] font-semibold text-ink">
                    {item.q}
                    <Plus
                      size={18}
                      className="shrink-0 text-accent transition duration-300 group-open:rotate-45"
                      aria-hidden
                    />
                  </summary>
                  <p className="pb-5 text-[15px] leading-7 text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Final CTA ---------------- */}
        <section className="pb-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="bg-zellige relative overflow-hidden rounded-[36px] px-6 py-14 text-center text-white sm:px-12 sm:py-16">
              <div className="relative mx-auto max-w-2xl">
                <p className="font-arabic text-2xl text-saffron" lang="ar" dir="rtl">
                  جائزة
                </p>
                <h2 className="mt-3 font-display text-4xl leading-tight font-semibold tracking-[-0.015em] sm:text-5xl">
                  Votre prochaine récompense se prépare au comptoir.
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-[16px] leading-7 text-white/85">
                  Créez votre programme en cinq minutes, ou entrez directement dans la démo et
                  tamponnez une visite pour voir la carte réagir.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link href="/signup" className="btn btn-saffron btn-lg">
                    Créer mon programme
                    <ArrowRight size={18} aria-hidden />
                  </Link>
                  <form action={loginDemoAction}>
                    <SubmitButton variant="on-brand" size="lg" pendingText="Ouverture…" icon={<Play size={17} aria-hidden />}>
                      Essayer la démo
                    </SubmitButton>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <JaizaLogo href="/" size={34} />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
              La carte de fidélité des commerces de proximité au Maroc. Chaque visite a sa
              récompense — et votre comptoir, enfin, sait qui revient.
            </p>
            <p className="mt-3 font-arabic text-sm text-muted" lang="ar" dir="rtl">
              جائزة · كل زيارة عندها جائزتها
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Produit</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <a href="#comment" className="transition hover:text-ink">
                  Comment ça marche
                </a>
              </li>
              <li>
                <a href="#fonctionnalites" className="transition hover:text-ink">
                  Fonctionnalités
                </a>
              </li>
              <li>
                <a href="#tarifs" className="transition hover:text-ink">
                  Tarifs
                </a>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-ink">
                  Espace commerçant
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition hover:text-ink">
                  Créer mon programme
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Informations</p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/conditions" className="transition hover:text-ink">
                  Conditions d&apos;utilisation
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="transition hover:text-ink">
                  Confidentialité & données
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className="transition hover:text-ink">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link href="/j/cafe-zellige" className="transition hover:text-ink">
                  Exemple de page client
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-[12px] leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Jaiza. Tous droits réservés.</p>
            <p className="max-w-2xl sm:text-right">
              Projet portfolio — démonstration. Paiements, e-mails et Google Wallet sont simulés ou
              désactivés ; aucune carte bancaire n&apos;est demandée.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
