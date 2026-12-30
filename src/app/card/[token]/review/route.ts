import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { clients, googleReviewInvitations, locations, merchants } from "@/db/schema";
import { hashToken } from "@/lib/crypto";
import { monthKey } from "@/lib/format";
import { normalizeGoogleReviewUrl } from "@/lib/google-review";

/**
 * Records one Google review invitation for this client in the current calendar
 * month, then redirects the new tab to the merchant's Google listing.
 * No reward or rating is involved; a second request in the same period is refused.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!token || token.length < 16) {
    return new NextResponse("Carte introuvable.", { status: 404 });
  }

  const rows = await db
    .select({ client: clients, merchant: merchants, location: locations })
    .from(clients)
    .innerJoin(locations, eq(locations.id, clients.locationId))
    .innerJoin(merchants, eq(merchants.id, locations.merchantId))
    .where(eq(clients.cardTokenHash, hashToken(token)))
    .limit(1);
  const row = rows[0];
  if (!row) return new NextResponse("Carte introuvable.", { status: 404 });

  // Disabled or invalid setting: behave as if the option does not exist.
  if (!row.merchant.googleReviewsEnabled) {
    return new NextResponse("Les avis Google ne sont pas activés.", { status: 404 });
  }
  const reviewUrl = normalizeGoogleReviewUrl(row.merchant.googleReviewsUrl ?? "");
  if (!reviewUrl) {
    return new NextResponse("Les avis Google ne sont pas activés.", { status: 404 });
  }

  const now = Date.now();
  const periodKey = monthKey(now, row.location.timezone);
  // The unique index (client_id, period_key) is the anti-abuse guard: a concurrent or
  // repeated request in the same month inserts nothing and gets a 429.
  const inserted = await db
    .insert(googleReviewInvitations)
    .values({
      id: crypto.randomUUID(),
      locationId: row.location.id,
      clientId: row.client.id,
      periodKey,
      invitedAt: now,
    })
    .onConflictDoNothing()
    .returning({ id: googleReviewInvitations.id });
  if (inserted.length === 0) {
    return new NextResponse("Une seule invitation par client et par période.", { status: 429 });
  }

  return new Response(null, { status: 303, headers: { Location: reviewUrl } });
}
