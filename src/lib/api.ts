import "server-only";

import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { cashierDevices } from "@/db/schema";
import type { TerminalContext } from "./auth";
import { AppError } from "./errors";

const NO_STORE = { "Cache-Control": "no-store" };

export function jsonOk<T extends Record<string, unknown>>(payload: T, init?: { status?: number }) {
  return NextResponse.json({ ok: true, ...payload }, { status: init?.status ?? 200, headers: NO_STORE });
}

export function jsonError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { ok: false, error: error.code, message: error.message },
      { status: error.status, headers: NO_STORE },
    );
  }
  console.error("API error", error);
  return NextResponse.json(
    { ok: false, error: "server_error", message: "Une erreur serveur est survenue." },
    { status: 500, headers: NO_STORE },
  );
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = (await request.json()) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) return {};
    return body as Record<string, unknown>;
  } catch {
    return {};
  }
}

/** Updates last_seen_at for cashier devices (skipped for the owner session). */
export async function touchCashierDevice(ctx: TerminalContext) {
  if (ctx.actorType === "cashier" && ctx.cashierDeviceId) {
    await db
      .update(cashierDevices)
      .set({ lastSeenAt: Date.now() })
      .where(eq(cashierDevices.id, ctx.cashierDeviceId));
  }
}
