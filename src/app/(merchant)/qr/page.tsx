import { Download, ExternalLink, Info, Printer, QrCode, Smartphone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { CopyButton, PrintButton } from "@/components/copy-button";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { normalizeHex, shadeHex } from "@/lib/brand";
import { FREE_CLIENT_LIMIT } from "@/lib/constants";
import { initials, unitLabel } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { listActiveRewards } from "@/lib/loyalty";
import { getOrigin } from "@/lib/url";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantQr.metaTitle };
}

export default async function QrPage() {
  const ctx = await requireMerchant();
  const origin = await getOrigin();
  const { locale, t } = await getI18n();
  const q = t.merchantQr;
  const joinUrl = `${origin}/j/${ctx.merchant.slug}`;
  const rewards = await listActiveRewards(ctx.location.id);
  const cheapest = rewards[0] ?? null;
  const color = normalizeHex(ctx.merchant.brandColor);
  const dark = shadeHex(color, 0.7);
  const mode = ctx.program.mode;
  const isStamps = mode === "stamps";

  const [qrSvg, qrPng] = await Promise.all([
    QRCode.toString(joinUrl, {
      type: "svg",
      margin: 1,
      width: 520,
      errorCorrectionLevel: "Q",
      color: { dark: "#1C1B18", light: "#FFFFFF" },
    }),
    QRCode.toDataURL(joinUrl, {
      width: 1200,
      margin: 2,
      errorCorrectionLevel: "Q",
      color: { dark: "#1C1B18", light: "#FFFFFF" },
    }),
  ]);

  const steps = [
    {
      n: "1",
      text: q.poster.step1,
    },
    {
      n: "2",
      text: isStamps
        ? q.poster.step2Stamps(
            String(ctx.program.creditAmount),
            unitLabel("stamps", ctx.program.creditAmount, locale),
          )
        : q.poster.step2Points(
            String(ctx.program.creditAmount),
            unitLabel("points", ctx.program.creditAmount, locale),
          ),
    },
    {
      n: "3",
      text: cheapest
        ? q.poster.step3Reward(
            cheapest.title,
            String(cheapest.cost),
            unitLabel(mode, cheapest.cost, locale),
          )
        : q.poster.step3Generic,
    },
  ];

  return (
    <div>
      <div className="print:hidden">
        <PageHeader
          eyebrow={q.eyebrow}
          title={q.title}
          description={q.description}
          actions={
            <>
              <a href={qrPng} download={`jaiza-qr-${ctx.merchant.slug}.png`} className="btn btn-secondary btn-sm">
                <Download size={15} aria-hidden />
                {q.downloadQr}
              </a>
              <PrintButton label={t.common.actions.printPoster} />
            </>
          }
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
        {/* Controls & tips — hidden when printing */}
        <div className="space-y-5 print:hidden">
          <section className="card p-5 sm:p-6">
            <p className="eyebrow">{q.link.eyebrow}</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">{q.link.title}</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">
              {q.link.description}
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-ivory p-1.5 ps-3.5">
              <span className="mono min-w-0 flex-1 truncate text-[13px] text-ink">{joinUrl}</span>
              <CopyButton
                value={joinUrl}
                label={t.common.actions.copy}
                copiedLabel={t.common.actions.copied}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/j/${ctx.merchant.slug}`} target="_blank" className="btn btn-ghost btn-sm">
                <ExternalLink size={14} className="rtl:-scale-x-100" aria-hidden />
                {q.link.openClientPage}
              </Link>
              <CopyButton
                value={q.link.shareMessage(ctx.merchant.name, joinUrl)}
                label={q.link.copyShareMessage}
                copiedLabel={t.common.actions.copied}
                className="btn btn-ghost btn-sm"
              />
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Info size={16} className="text-accent" aria-hidden />
              {q.tips.heading}
            </h2>
            <ul className="mt-3 space-y-3 text-[13px] leading-6 text-muted">
              <li className="flex gap-2.5">
                <Printer size={15} className="mt-1 shrink-0 text-accent" aria-hidden />
                {q.tips.print}
              </li>
              <li className="flex gap-2.5">
                <Smartphone size={15} className="mt-1 shrink-0 text-accent" aria-hidden />
                {q.tips.place}
              </li>
              <li className="flex gap-2.5">
                <QrCode size={15} className="mt-1 shrink-0 text-accent" aria-hidden />
                {q.tips.test}
              </li>
              {!ctx.isPro ? (
                <li className="flex gap-2.5">
                  <Info size={15} className="mt-1 shrink-0 text-saffron-strong" aria-hidden />
                  {q.tips.freeLimit(ctx.merchant.name, FREE_CLIENT_LIMIT)}
                </li>
              ) : null}
            </ul>
          </section>
        </div>

        {/* The poster */}
        <div className="print:mx-auto print:w-full print:max-w-[190mm]">
          <div className="theme-light mx-auto max-w-[560px] overflow-hidden rounded-[28px] border border-line bg-white shadow-pop print:max-w-none print:rounded-none print:border-0 print:shadow-none">
            {/* Poster header */}
            <div
              className="card-pattern relative px-8 pt-9 pb-8 text-center text-white"
              style={{ background: `linear-gradient(150deg, ${color} 0%, ${dark} 100%)` }}
            >
              {ctx.merchant.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={ctx.merchant.logoUrl}
                  alt=""
                  className="mx-auto h-16 w-16 rounded-2xl bg-white object-cover shadow-sm ring-2 ring-white/30"
                />
              ) : (
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold tracking-wide ring-1 ring-white/25">
                  {initials(ctx.merchant.name)}
                </span>
              )}
              <p className="mt-3 text-lg font-semibold">{ctx.merchant.name}</p>
              <p className="mt-0.5 text-[12px] tracking-[0.14em] text-white/75 uppercase">{q.poster.programLabel}</p>
              <h1 className="mt-5 font-display text-[2.4rem] leading-[1.02] font-semibold tracking-[-0.02em]">
                {q.poster.headlineLine1}
                <br />
                {q.poster.headlineLine2}{" "}
                <span className="text-saffron italic">{q.poster.headlineAccent}</span>
              </h1>
              <p className="mx-auto mt-3 max-w-xs text-[14px] leading-6 text-white/85">
                {ctx.merchant.tagline ?? q.poster.taglineFallback}
              </p>
            </div>

            {/* QR */}
            <div className="px-8 pt-7 pb-8 text-center">
              <div className="mx-auto w-fit rounded-3xl bg-white p-4 ring-1 ring-line">
                <div
                  className="[&>svg]:block [&>svg]:h-[260px] [&>svg]:w-[260px] print:[&>svg]:h-[78mm] print:[&>svg]:w-[78mm]"
                  aria-label={q.poster.qrAria(ctx.merchant.name)}
                  role="img"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
              </div>

              <ol className="mx-auto mt-7 grid max-w-md gap-2.5 text-start">
                {steps.map((step) => (
                  <li key={step.n} className="flex items-start gap-3 rounded-2xl bg-ivory px-4 py-3 ring-1 ring-line">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white"
                      style={{ background: color }}
                    >
                      {step.n}
                    </span>
                    <span className="text-[13px] leading-5 text-ink">{step.text}</span>
                  </li>
                ))}
              </ol>

              <p className="mt-6 text-[12px] text-muted">
                {q.poster.noApp(ctx.merchant.city)}
              </p>
            </div>

            {/* Poster footer */}
            <div className="flex items-center justify-between gap-3 border-t border-line px-8 py-4">
              <span className="text-[11px] text-muted">© 2026 {ctx.merchant.name}</span>
              <span className="text-[11px] font-semibold tracking-[-0.02em] text-ink">
                {q.poster.poweredBy} jaiza<span className="text-saffron-strong">.</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
