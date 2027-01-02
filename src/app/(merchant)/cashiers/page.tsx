import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { db } from "@/db";
import { cashierDevices } from "@/db/schema";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { requireManager } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { nowMs } from "@/lib/time";
import { CashiersManager, type CashierRow } from "./cashiers-manager";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.merchantCashiers.meta.title };
}

export default async function CashiersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = await requireManager();
  const { t } = await getI18n();
  const copy = t.merchantCashiers;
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
        eyebrow={copy.header.eyebrow}
        title={copy.header.title}
        description={copy.header.description}
      />

      {sp.flash === "revoked" ? (
        <div className="mb-5">
          <Alert tone="success">{copy.flash.revoked}</Alert>
        </div>
      ) : null}

      <CashiersManager devices={devices} isPro={ctx.isPro} timezone={ctx.location.timezone} now={now} />
    </div>
  );
}
