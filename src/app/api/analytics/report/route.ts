import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { getMonthlyReport } from "@/lib/analytics";
import { buildMonthlyReportPdf } from "@/lib/analytics-pdf";
import { getLocale } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (ctx.role === "cashier") {
    return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  }
  const month = new URL(request.url).searchParams.get("month");
  const locale = await getLocale();
  const report = await getMonthlyReport(ctx.location, month);
  const pdf = buildMonthlyReportPdf({
    report,
    merchant: ctx.merchant,
    location: ctx.location,
    locale,
  });

  return new Response(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="jaiza-rapport-${report.month}.pdf"`,
      "Content-Length": String(pdf.byteLength),
      "Cache-Control": "no-store",
    },
  });
}
