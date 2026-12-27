import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { JaizaLogo } from "@/components/logo";
import { getI18n } from "@/lib/i18n/server";
import { OfflineRetry } from "./offline-retry";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.pwa.offline.metaTitle, robots: { index: false, follow: false } };
}

export default async function OfflinePage() {
  const { t } = await getI18n();
  const copy = t.pwa.offline;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ivory px-5 py-12">
      <div className="hero-glow pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute start-4 top-4">
        <JaizaLogo href="/" size={28} />
      </div>
      <main className="card w-full max-w-md p-7 text-center sm:p-9">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-saffron-soft text-saffron-strong">
          <WifiOff size={26} aria-hidden />
        </span>
        <p className="eyebrow mt-5">{copy.eyebrow}</p>
        <h1 className="mt-2 font-display text-3xl leading-tight font-semibold text-ink">{copy.title}</h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">{copy.body}</p>
        <p className="mt-3 rounded-2xl bg-mint-mist px-3.5 py-2.5 text-[13px] leading-5 text-accent-strong ring-1 ring-accent/10">
          {copy.cardHint}
        </p>
        <div className="mt-6 flex flex-col items-center gap-2.5 sm:flex-row sm:justify-center">
          <OfflineRetry label={copy.retry} />
          <Link href="/" className="btn btn-ghost">
            {copy.home}
          </Link>
        </div>
      </main>
      <p className="mt-6 text-[12px] text-muted">Jaiza · {copy.eyebrow}</p>
    </div>
  );
}
