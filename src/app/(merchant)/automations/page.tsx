import { Lock, MapPin, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getAutomationsData } from "@/lib/automations";
import { AUTOMATION_TRIGGERS } from "@/lib/automation-rules";
import { requireMerchant } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { AutomationsManager } from "./automations-manager";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantAutomations.meta.title };
}

function SoonCard({ copy }: { copy: Awaited<ReturnType<typeof getI18n>>["t"]["merchantAutomations"] }) {
  return (
    <section
      className="mt-8 rounded-[28px] border border-dashed border-line bg-surface/70 p-5 sm:p-7"
      data-testid="automations-soon"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ivory text-muted ring-1 ring-line">
          <MapPin size={20} aria-hidden />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">{copy.soon.eyebrow}</p>
            <span className="badge badge-plum">{copy.soon.badge}</span>
          </div>
          <h2 className="mt-1.5 font-display text-xl leading-tight font-semibold text-ink">
            {copy.soon.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">{copy.soon.body}</p>
        </div>
      </div>
    </section>
  );
}

function LockedPreview({ copy }: { copy: Awaited<ReturnType<typeof getI18n>>["t"]["merchantAutomations"] }) {
  const features = [copy.pro.feature1, copy.pro.feature2, copy.pro.feature3, copy.pro.feature4];
  const previewTriggers = AUTOMATION_TRIGGERS.slice(0, 4);

  return (
    <div data-testid="automations-locked">
      <section className="card overflow-hidden p-5 sm:p-7">
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-start">
          <div className="min-w-0">
            <span className="badge badge-plum">{copy.pro.badge}</span>
            <h2 className="mt-4 font-display text-2xl leading-tight font-semibold text-ink sm:text-[1.75rem]">
              {copy.pro.lockedTitle}
            </h2>
            <p className="mt-2.5 max-w-xl text-[15px] leading-7 text-muted">{copy.pro.lockedBody}</p>
            <div className="mt-4 flex items-start gap-2 text-[12px] leading-5 text-muted">
              <Lock size={14} className="mt-0.5 shrink-0" aria-hidden />
              <p>{copy.pro.previewNote}</p>
            </div>
            <Link href="/subscription" className="btn btn-primary mt-5">
              <Sparkles size={16} aria-hidden />
              {copy.pro.upgrade}
            </Link>
          </div>

          <div className="rounded-3xl bg-ivory p-3 ring-1 ring-line" aria-hidden>
            <div className="flex items-center justify-between gap-2 px-2 pt-1 pb-2">
              <span className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
                {copy.builder.eyebrow}
              </span>
              <span className="badge badge-neutral">{copy.pro.lockedAction}</span>
            </div>
            <ul className="space-y-2">
              {previewTriggers.map((trigger) => (
                <li
                  key={trigger}
                  className="flex items-start gap-3 rounded-2xl bg-surface p-3 opacity-80 ring-1 ring-line"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-ivory text-muted ring-1 ring-line">
                    <Lock size={13} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-ink">
                      {copy.triggers[trigger].label}
                    </span>
                    <span className="block text-[12px] leading-5 text-muted">
                      {copy.triggers[trigger].description}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="mt-7 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start gap-2.5 text-[13px] leading-6 text-ink">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-mist text-mint">
                <Sparkles size={11} aria-hidden />
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default async function AutomationsPage() {
  const ctx = await requireMerchant();
  const { t } = await getI18n();
  const copy = t.merchantAutomations;
  const header = (
    <PageHeader
      eyebrow={copy.header.eyebrow}
      title={copy.header.title}
      description={copy.header.description}
    />
  );

  if (!ctx.isPro) {
    return (
      <div>
        {header}
        <LockedPreview copy={copy} />
        <SoonCard copy={copy} />
      </div>
    );
  }

  const data = await getAutomationsData(ctx);
  return (
    <div>
      {header}
      <AutomationsManager data={data} timezone={ctx.location.timezone} />
      <SoonCard copy={copy} />
    </div>
  );
}
