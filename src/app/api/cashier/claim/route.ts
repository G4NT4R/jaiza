import { and, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { cashierDevices } from "@/db/schema";
import { jsonError, readJsonBody } from "@/lib/api";
import { isSecureRequest } from "@/lib/auth";
import { COOKIE_CASHIER } from "@/lib/constants";
import { hashToken, randomToken } from "@/lib/crypto";

export const dynamic = "force-dynamic";

const DEVICE_SESSION_DAYS = 90;

/**
 * Exchanges a one-time claim token for a long-lived device cookie.
 * The raw claim token and the raw device token are never stored — only SHA-256 hashes.
 */
export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request);
    const token = typeof body.token === "string" ? body.token.trim() : "";
    if (token.length < 20) {
      return NextResponse.json(
        { ok: false, error: "invalid_claim", message: "Lien d'accès invalide." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    const now = Date.now();
    const rows = await db
      .select()
      .from(cashierDevices)
      .where(
        and(
          eq(cashierDevices.claimTokenHash, hashToken(token)),
          eq(cashierDevices.status, "pending"),
          gt(cashierDevices.claimExpiresAt, now),
        ),
      )
      .limit(1);
    const device = rows[0];
    if (!device) {
      return NextResponse.json(
        {
          ok: false,
          error: "invalid_claim",
          message: "Ce lien est expiré ou a déjà été utilisé. Demandez un nouveau lien au responsable.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const deviceToken = randomToken(32);
    const updated = await db
      .update(cashierDevices)
      .set({
        tokenHash: hashToken(deviceToken),
        status: "active",
        claimTokenHash: null,
        claimExpiresAt: null,
        lastSeenAt: now,
        updatedAt: now,
      })
      .where(and(eq(cashierDevices.id, device.id), eq(cashierDevices.status, "pending")))
      .returning({ id: cashierDevices.id });
    if (!updated[0]) {
      return NextResponse.json(
        { ok: false, error: "invalid_claim", message: "Ce lien vient d'être utilisé." },
        { status: 409, headers: { "Cache-Control": "no-store" } },
      );
    }

    const response = NextResponse.json({ ok: true, deviceId: device.id }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(COOKIE_CASHIER, deviceToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(),
      path: "/",
      expires: new Date(now + DEVICE_SESSION_DAYS * 24 * 60 * 60 * 1000),
    });
    return response;
  } catch (error) {
    return jsonError(error);
  }
}
