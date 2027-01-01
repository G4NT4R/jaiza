import { Info } from "lucide-react";
import type { Metadata } from "next";
import { CashierTerminal } from "@/components/cashier-terminal";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { getCashierDayStats, listActiveRewards } from "@/lib/loyalty";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantScan.meta.title };
}

export default async function ScanPage() {
  const ctx = await requireMerchant();
  const { t } = await getI18n();
  const copy = t.merchantScan;
  const [activeRewards, initialDayStats] = await Promise.all([
    listActiveRewards(ctx.location.id),
    getCashierDayStats(ctx.location.id, ctx.location.timezone),
  ]);

  return (
    <div>
      <PageHeader eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />

      <CashierTerminal
        terminalId={`owner-${ctx.location.id}`}
        merchantName={ctx.merchant.name}
        brandColor={ctx.merchant.brandColor}
        mode={ctx.program.mode}
        creditAmount={ctx.program.creditAmount}
        stampGoal={ctx.program.stampGoal}
        rewards={activeRewards.map((r) => ({ id: r.id, title: r.title, cost: r.cost }))}
        timeZone={ctx.location.timezone}
        rules={ctx.program}
        initialDayStats={initialDayStats}
      />

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-mint-mist px-4 py-3.5 text-[13px] leading-6 text-accent-strong ring-1 ring-accent/10">
        <Info size={16} className="mt-0.5 shrink-0" aria-hidden />
        <p>
          <span className="font-semibold">{copy.note.lead}</span> {copy.note.beforeCode}{" "}
          <span className="mono">localhost</span>
          {copy.note.afterCode}
        </p>
      </div>
    </div>
  );
}
