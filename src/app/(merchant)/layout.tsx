import { eq, sql } from "drizzle-orm";
import type { ReactNode } from "react";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { requireMerchant } from "@/lib/auth";
import { FREE_CLIENT_LIMIT } from "@/lib/constants";
import { MerchantShell } from "./merchant-shell";

export default async function MerchantLayout({ children }: { children: ReactNode }) {
  const ctx = await requireMerchant();
  const countRows = await db
    .select({ value: sql<number>`count(*)` })
    .from(clients)
    .where(eq(clients.locationId, ctx.location.id));
  const clientCount = countRows[0]?.value ?? 0;

  return (
    <MerchantShell
      user={{ name: ctx.user.name, email: ctx.user.email }}
      merchant={{ name: ctx.merchant.name, locationName: ctx.location.name, brandColor: ctx.merchant.brandColor }}
      role={ctx.role}
      locations={ctx.locations.map((location) => ({ id: location.id, name: location.name }))}
      activeLocationId={ctx.location.id}
      plan={{ isPro: ctx.isPro, clientCount, freeLimit: FREE_CLIENT_LIMIT }}
    >
      {children}
    </MerchantShell>
  );
}
