import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import type { LegalBlock, LegalDoc } from "@/lib/i18n/messages/fr/legal";
import { getI18n } from "@/lib/i18n/server";

export async function LegalShell({ children }: { children: ReactNode }) {
  const { t } = await getI18n();
  const copy = t.legal.shell;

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
            <ArrowLeft size={16} className="rtl:-scale-x-100" aria-hidden />
            {copy.home}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16">{children}</main>
      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-5 py-7 text-[12px] leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{copy.footer}</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-1" aria-label={copy.navLabel}>
            <Link href="/conditions" className="hover:text-ink">
              {copy.conditions}
            </Link>
            <Link href="/confidentialite" className="hover:text-ink">
              {copy.privacy}
            </Link>
            <Link href="/mentions-legales" className="hover:text-ink">
              {copy.notice}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export async function LegalArticle({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro: string;
  updated?: string;
  children: ReactNode;
}) {
  const { t } = await getI18n();
  const copy = t.legal.article;

  return (
    <article>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mint-soft text-accent">
          <FileText size={19} aria-hidden />
        </span>
        <p className="text-[13px] font-medium text-muted">
          {copy.updated(updated ?? copy.updatedDate)}
        </p>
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
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-muted [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_em]:italic [&_li]:ps-1 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:ps-5">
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

/** Inline rich text: **bold**, _italic_, `code`, [label](/href). */
function RichText({ text }: { text: string }) {
  const tokens = text.split(/(\*\*[^*]+\*\*|_[^_]+_|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {tokens.map((token, index) => {
        if (token.startsWith("**") && token.endsWith("**")) {
          return <strong key={index}>{token.slice(2, -2)}</strong>;
        }
        if (token.startsWith("_") && token.endsWith("_") && token.length > 2) {
          return <em key={index}>{token.slice(1, -1)}</em>;
        }
        if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
          return (
            <span key={index} className="mono">
              {token.slice(1, -1)}
            </span>
          );
        }
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
        if (link) {
          return (
            <a key={index} href={link[2]}>
              {link[1]}
            </a>
          );
        }
        return token;
      })}
    </>
  );
}

function LegalBlockView({ block }: { block: LegalBlock }) {
  if ("ul" in block) {
    return (
      <ul>
        {block.ul.map((item) => (
          <li key={item}>
            <RichText text={item} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p>
      <RichText text={block.p} />
    </p>
  );
}

/** Renders a full legal document from the active dictionary. */
export async function LegalDocument({ doc }: { doc: LegalDoc }) {
  return (
    <LegalArticle title={doc.title} intro={doc.intro}>
      {doc.callout ? (
        <LegalCallout>
          <RichText text={doc.callout} />
        </LegalCallout>
      ) : null}
      {doc.sections.map((section) => (
        <LegalSection key={section.heading} heading={section.heading}>
          {section.blocks.map((block, index) => (
            <LegalBlockView key={index} block={block} />
          ))}
        </LegalSection>
      ))}
    </LegalArticle>
  );
}
