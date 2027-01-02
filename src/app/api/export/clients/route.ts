import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { exportClientsCsv } from "@/lib/loyalty";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (ctx.role === "cashier") {
    return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  }
  const csv = await exportClientsCsv(ctx.location.id);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="jaiza-clients-${ctx.merchant.slug}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
