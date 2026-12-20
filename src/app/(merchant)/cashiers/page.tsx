import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/db";
import { cashierDevices } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { requireOwner } from "@/lib/auth";
import { nowMs } from "@/lib/time";
import { CashiersManager, type CashierRow } from "./cashiers-manager";

export const metadata: Metadata = { title: "Caissiers" };

export default async function CashiersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireOwner();
  const sp = await searchParams;
  const rows = await db
    .select()
    .from(cashierDevices)
    .where(eq(cashierDevices.locationId, ctx.location.id))
    .orderBy(desc(cashierDevices.createdAt));

  const now = nowMs();
  const devices: CashierRow[] = rows.map((d) => ({
    id: d.id,
    name: d.name,
    status: d.status,
    lastSeenAt: d.lastSeenAt,
    createdAt: d.createdAt,
    claimExpiresAt:
      d.status === "pending" && d.claimExpiresAt !== null && d.claimExpiresAt > now ? d.claimExpiresAt : null,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Équipe & compte"
        title="Caissiers"
        description="Donnez au comptoir un accès limité au scanner. Chaque appareil s'active avec un lien à usage unique, et se révoque d'un clic."
      />

      {sp.flash === "revoked" ? (
        <div className="mb-5">
          <Alert tone="success">
            Appareil révoqué. Son accès est coupé immédiatement ; les soldes de vos clients n&apos;ont pas
            bougé.
          </Alert>
        </div>
      ) : null}

      <CashiersManager devices={devices} isPro={ctx.isPro} timezone={ctx.location.timezone} now={now} />
    </div>
  );
}
