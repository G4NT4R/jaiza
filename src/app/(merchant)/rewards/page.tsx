import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { requireMerchant } from "@/lib/auth";
import { unitLabel } from "@/lib/format";
import { listAllRewards } from "@/lib/loyalty";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { RewardsManager, type RewardRow } from "./rewards-manager";

export const metadata: Metadata = { title: "Récompenses" };

export default async function RewardsPage() {
  const ctx = await requireMerchant();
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
        eyebrow="Le programme"
        title="Récompenses"
        description={`Les paliers que vos clients peuvent atteindre avec leurs ${unitLabel(ctx.program.mode)}. Ajoutez, ajustez ou mettez en pause : la carte de vos clients suit dans la seconde.`}
      />
      <RewardsManager rewards={rewards} mode={ctx.program.mode} stampGoal={ctx.program.stampGoal} />
    </div>
  );
}
