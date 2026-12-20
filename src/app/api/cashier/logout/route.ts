import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { cashierDevices } from "@/db/schema";
import { jsonError } from "@/lib/api";
import { COOKIE_CASHIER } from "@/lib/constants";
import { hashToken } from "@/lib/crypto";

export const dynamic = "force-dynamic";

/**
 * Signs a cashier device out. The long-lived token is cleared and the device goes back to
 * "pending": the owner must generate a fresh one-time claim link to reconnect it.
 */
export async function POST() {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE_CASHIER)?.value;
    if (token) {
      await db
        .update(cashierDevices)
        .set({
          tokenHash: null,
          claimTokenHash: null,
          claimExpiresAt: null,
          status: "pending",
          updatedAt: Date.now(),
        })
        .where(eq(cashierDevices.tokenHash, hashToken(token)));
    }
    const response = NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(COOKIE_CASHIER, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return jsonError(error);
  }
}
