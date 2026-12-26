import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function LegalShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ivory">
      <header className="glass-header sticky top-3 z-40 mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-4xl items-center justify-between gap-2 rounded-full px-3.5 sm:px-4">
        <JaizaLogo href="/" size={30} />
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-muted transition hover:bg-ink/5 hover:text-ink"
          >
            <ArrowLeft size={16} aria-hidden />
            Accueil
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">{children}</main>
      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-5 py-7 text-[12px] leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Jaiza — projet portfolio, démonstration.</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-1" aria-label="Documents légaux">
            <Link href="/conditions" className="hover:text-ink">
              Conditions d&apos;utilisation
            </Link>
            <Link href="/confidentialite" className="hover:text-ink">
              Confidentialité
            </Link>
            <Link href="/mentions-legales" className="hover:text-ink">
              Mentions légales
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function LegalArticle({
  title,
  intro,
  updated = "20 décembre 2026",
  children,
}: {
  title: string;
  intro: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <article>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
          <FileText size={19} aria-hidden />
        </span>
        <p className="text-[13px] font-medium text-muted">Dernière mise à jour : {updated}</p>
      </div>
      <h1 className="mt-5 font-display text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-ink sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-[16px] leading-8 text-muted">{intro}</p>
      <div className="mt-10 space-y-9">{children}</div>
    </article>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-[1.6rem] leading-tight font-semibold text-ink">{heading}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-muted [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_em]:italic [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export function LegalCallout({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-saffron/30 bg-saffron-soft px-5 py-4 text-[14px] leading-6 text-saffron-strong">
      {children}
    </div>
  );
}
