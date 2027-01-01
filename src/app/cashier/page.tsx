import { LockKeyhole, ShieldAlert, Smartphone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CashierTerminal } from "@/components/cashier-terminal";
import { LanguageToggle } from "@/components/language-toggle";
import { JaizaLogo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { normalizeHex } from "@/lib/brand";
import { getAuthContext, getCashierContext } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { getCashierDayStats, listActiveRewards } from "@/lib/loyalty";
import { CashierLogoutButton } from "./logout-button";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.cashier.meta.title,
    robots: { index: false, follow: false },
  };
}

export default async function CashierPage() {
  const { t } = await getI18n();
  const copy = t.cashier;
  const cashier = await getCashierContext();

  /* ---------- No valid device on this browser ---------- */
  if (!cashier) {
    const owner = await getAuthContext();
    return (
      <main className="flex min-h-screen flex-col bg-ivory">
        <header className="glass-header mx-auto mt-3 flex h-14 w-[calc(100%-1.5rem)] max-w-5xl items-center justify-between gap-3 rounded-full px-3.5 sm:px-4">
          <JaizaLogo href="/" size={30} />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="badge badge-neutral">{copy.denied.badge}</span>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>
        <div className="flex flex-1 items-center justify-center px-4 py-10">
          <section className="w-full max-w-md rounded-[28px] bg-surface p-8 text-center shadow-pop ring-1 ring-line">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-saffron-soft text-saffron-strong">
              <Smartphone size={28} aria-hidden />
            </span>
            <h1 className="mt-5 font-display text-[1.9rem] leading-tight font-semibold text-ink">
              {copy.denied.title}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              {owner ? copy.denied.ownerBody : copy.denied.guestBody}
            </p>
            <div className="mt-6 flex flex-col gap-2">
              {owner ? (
                <>
                  <Link href="/scan" className="btn btn-primary">
                    <ShieldAlert size={16} aria-hidden />
                    {copy.denied.ownerScan}
                  </Link>
                  <Link href="/cashiers" className="btn btn-secondary">
                    {copy.denied.ownerManage}
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-primary">
                    <LockKeyhole size={16} aria-hidden />
                    {copy.denied.ownerLogin}
                  </Link>
                  <Link href="/" className="btn btn-ghost">
                    {copy.denied.discover}
                  </Link>
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    );
  }

  /* ---------- Device workspace ---------- */
  const [rewards, initialDayStats] = await Promise.all([
    listActiveRewards(cashier.location.id),
    getCashierDayStats(cashier.location.id, cashier.location.timezone),
  ]);
  const color = normalizeHex(cashier.merchant.brandColor);

  return (
    <div className="min-h-screen bg-ivory">
      <header className="glass-header sticky top-3 z-30 mx-auto mt-3 flex min-h-14 w-[calc(100%-1.5rem)] max-w-5xl items-center justify-between gap-3 rounded-full px-3 py-1.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-3 ps-1">
          <JaizaLogo href={null} size={28} />
          <span className="hidden h-6 w-px bg-line sm:block" aria-hidden />
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-semibold text-ink">{cashier.merchant.name}</p>
            <p className="truncate text-[11px] text-muted">{cashier.location.name}</p>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ background: color }}
            aria-hidden
          >
            <Smartphone size={15} />
          </span>
          <div className="hidden min-w-0 leading-tight sm:block">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
              {copy.page.roleLabel}
            </p>
            <p className="truncate text-[13px] font-semibold text-ink">{cashier.device.name}</p>
          </div>
          <LanguageToggle />
          <ThemeToggle />
          <CashierLogoutButton />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-5 sm:hidden">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
            {cashier.merchant.name}
          </p>
          <h1 className="mt-0.5 font-display text-2xl leading-tight font-semibold text-ink">
            {copy.page.mobileTitle(cashier.device.name)}
          </h1>
        </div>
        <div className="mb-5 hidden sm:block">
          <p className="eyebrow">{copy.page.eyebrow}</p>
          <h1 className="mt-1 font-display text-[2rem] leading-tight font-semibold tracking-[-0.015em] text-ink">
            {copy.page.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-7 text-muted">{copy.page.body}</p>
        </div>

        <CashierTerminal
          terminalId={cashier.device.id}
          merchantName={cashier.merchant.name}
          brandColor={cashier.merchant.brandColor}
          mode={cashier.program.mode}
          creditAmount={cashier.program.creditAmount}
          stampGoal={cashier.program.stampGoal}
          rewards={rewards.map((r) => ({ id: r.id, title: r.title, cost: r.cost }))}
          timeZone={cashier.location.timezone}
          rules={cashier.program}
          initialDayStats={initialDayStats}
        />

        <p className="mt-6 text-center text-[12px] leading-5 text-muted">
          {copy.page.footerBefore}
          {cashier.merchant.name}
          {copy.page.footerAfter}
          <span className="font-semibold text-ink">
            jaiza<span className="text-saffron-strong">.</span>
          </span>
        </p>
      </main>
    </div>
  );
}
