import { NextResponse } from "next/server";
import { getClient } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getClient().execute("select 1");
    return NextResponse.json(
      { ok: true, db: "up", time: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("health check failed", error);
    return NextResponse.json(
      { ok: false, db: "down" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
