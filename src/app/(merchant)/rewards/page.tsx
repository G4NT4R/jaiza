import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { unitLabel } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { listAllRewards } from "@/lib/loyalty";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { RewardsManager, type RewardRow } from "./rewards-manager";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantRewards.meta.title };
}

export default async function RewardsPage() {
  const ctx = await requireMerchant();
  const { locale, t } = await getI18n();
  const copy = t.merchantRewards;
  const [rows, clientRows] = await Promise.all([
    listAllRewards(ctx.location.id),
    db.select({ balance: clients.balance }).from(clients).where(eq(clients.locationId, ctx.location.id)),
  ]);

  const rewards: RewardRow[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    cost: r.cost,
    active: r.active,
    affordableCount: clientRows.filter((c) => c.balance >= r.cost).length,
  }));

  return (
    <div>
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description(unitLabel(ctx.program.mode, undefined, locale))}
      />
      <RewardsManager rewards={rewards} mode={ctx.program.mode} stampGoal={ctx.program.stampGoal} />
    </div>
  );
}
