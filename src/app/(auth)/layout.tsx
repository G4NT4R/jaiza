import { ArrowLeft, Check, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo, JaizaMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { getI18n } from "@/lib/i18n/server";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = await getI18n();
  const copy = t.auth.layout;

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      {/* Brand panel */}
      <aside className="bg-zellige relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-saffron/20 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/5 blur-3xl"
          aria-hidden
        />

        <JaizaLogo href="/" tone="light" size={38} className="relative" />

        <div className="relative max-w-lg">
          <p className="font-arabic text-2xl text-saffron" lang="ar" dir="rtl">
            جائزة
          </p>
          <h1 className="mt-4 font-display text-[2.9rem] leading-[1.06] font-semibold tracking-[-0.02em] xl:text-[3.4rem]">
            {copy.brandTitleBefore}
            <span className="text-saffron italic">{copy.brandTitleHighlight}</span>
          </h1>
          <p className="mt-6 max-w-md text-[16px] leading-8 text-white/80">{copy.brandBody}</p>

          <div className="mt-10 max-w-sm rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 text-sm font-bold ring-1 ring-white/20">
                  {copy.card.initials}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold">{copy.card.merchant}</p>
                  <p className="text-xs text-white/70">{copy.card.meta}</p>
                </div>
              </div>
              <Sparkles size={18} className="text-saffron" aria-hidden />
            </div>
            <div className="mt-4 flex gap-1.5">
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  key={i}
                  className={
                    i < 5
                      ? "flex h-6 w-6 items-center justify-center rounded-full bg-saffron text-saffron-ink"
                      : "h-6 w-6 rounded-full border border-dashed border-white/35"
                  }
                >
                  {i < 5 ? <Check size={12} strokeWidth={3} aria-hidden /> : null}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs text-white/75">{copy.card.progress}</p>
          </div>
        </div>

        <p className="relative text-[12px] leading-5 text-white/60">{copy.note}</p>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col">
        <header className="glass-header sticky top-3 z-40 mx-4 mt-3 flex items-center justify-between gap-2 rounded-full px-4 py-2 sm:mx-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-muted transition hover:bg-ink/5 hover:text-ink"
          >
            <ArrowLeft size={16} className="rtl:-scale-x-100" aria-hidden />
            {copy.backHome}
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 text-xs font-medium text-muted sm:inline-flex">
              <JaizaMark size={22} />
              jaiza<span className="text-saffron-strong">.</span>
            </span>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-[430px]">{children}</div>
        </main>
        <footer className="px-5 pb-6 text-center text-[12px] leading-5 text-muted sm:px-8">
          <Link href="/conditions" className="hover:text-ink">
            {copy.footer.conditions}
          </Link>{" "}
          ·{" "}
          <Link href="/confidentialite" className="hover:text-ink">
            {copy.footer.privacy}
          </Link>{" "}
          ·{" "}
          <Link href="/mentions-legales" className="hover:text-ink">
            {copy.footer.notice}
          </Link>
        </footer>
      </div>
    </div>
  );
}
