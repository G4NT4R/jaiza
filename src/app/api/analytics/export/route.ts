import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { getAnalyticsData, parseAnalyticsRange } from "@/lib/analytics";

export const dynamic = "force-dynamic";

function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function csvRow(cells: string[]): string {
  return cells.map(csvCell).join(",");
}

export async function GET(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (ctx.role === "cashier") {
    return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  }
  const range = parseAnalyticsRange(new URL(request.url).searchParams.get("range"));
  const data = await getAnalyticsData(ctx.location, range);
  const { kpis } = data;

  const rows: string[][] = [
    ["section", "cle", "valeur", "detail"],
    ["periode", "jours", String(range), ""],
    ["indicateur", "visites", String(kpis.visits), ""],
    ["indicateur", "unites_creditees", String(kpis.unitsCredited), ""],
    ["indicateur", "clients_actifs", String(kpis.activeClients), ""],
    ["indicateur", "nouveaux_clients", String(kpis.newClients), ""],
    ["indicateur", "clients_inscrits", String(kpis.totalClients), ""],
    ["indicateur", "clients_revenus", String(kpis.retainedClients), ""],
    ["indicateur", "taux_retention", String(kpis.retentionRate), "%"],
    ["indicateur", "recompenses_remises", String(kpis.rewardsRedeemed), ""],
    ["indicateur", "clients_ayant_remise", String(kpis.redeemers), ""],
    ["indicateur", "taux_remise", String(kpis.redemptionRate), "%"],
    ...data.daily.map((point) => ["visites_par_jour", point.key, String(point.count), ""]),
    ...data.hourly.map((point) => [
      "visites_par_heure",
      `${String(point.hour).padStart(2, "0")}h`,
      String(point.count),
      "",
    ]),
    ...data.topClients.map((client, index) => [
      "meilleur_client",
      String(index + 1),
      client.code,
      `visites_periode=${client.visitsPeriod};visites_total=${client.visitsTotal};solde=${client.balance};derniere_visite=${
        client.lastVisitAt ? new Date(client.lastVisitAt).toISOString() : ""
      }`,
    ]),
  ];

  const csv = rows.map(csvRow).join("\r\n") + "\r\n";
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="jaiza-analytique-${ctx.merchant.slug}-${range}j.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
