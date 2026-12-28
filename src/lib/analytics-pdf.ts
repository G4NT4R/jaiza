import type { Merchant, Location } from "@/db/schema";
import type { MonthReport } from "./analytics";
import { formatDateShort, monthLongLabel } from "./format";
import type { Locale } from "./i18n/config";

type PdfLocale = "fr" | "en";

type PdfCopy = {
  reportTitle: string;
  kpiTitle: string;
  visits: string;
  activeClients: string;
  newClients: string;
  retention: string;
  rewardsRedeemed: string;
  redemptionRate: string;
  unitsCredited: (units: string) => string;
  ofTotal: (total: number) => string;
  totalClients: (total: number) => string;
  retainedSub: (retained: number, total: number) => string;
  redeemersSub: (redeemers: number, active: number) => string;
  rewardsSub: (rewards: number) => string;
  visitsByDay: string;
  peak: (count: number) => string;
  visitsByHour: string;
  topClients: string;
  colRank: string;
  colCard: string;
  colVisits: string;
  colTotal: string;
  colBalance: string;
  colLastVisit: string;
  noTop: string;
  generated: (date: string) => string;
};

const PDF_COPY: Record<PdfLocale, PdfCopy> = {
  fr: {
    reportTitle: "Rapport mensuel",
    kpiTitle: "Indicateurs clés",
    visits: "Visites",
    activeClients: "Clients actifs",
    newClients: "Nouveaux clients",
    retention: "Rétention",
    rewardsRedeemed: "Récompenses remises",
    redemptionRate: "Taux de remise",
    unitsCredited: (units) => `${units} crédités`,
    ofTotal: (total) => `sur ${total} clients inscrits`,
    totalClients: (total) => `${total} clients au total`,
    retainedSub: (retained, total) => `${retained}/${total} revenus au moins 2 fois`,
    redeemersSub: (redeemers, active) => `${redeemers} client(s) sur ${active} actif(s)`,
    rewardsSub: (rewards) => `${rewards} récompense(s) sur le mois`,
    visitsByDay: "Visites par jour",
    peak: (count) => `Pic : ${count}`,
    visitsByHour: "Visites par heure",
    topClients: "Meilleurs clients",
    colRank: "Rang",
    colCard: "Carte",
    colVisits: "Visites",
    colTotal: "Total",
    colBalance: "Solde",
    colLastVisit: "Dernière visite",
    noTop: "Aucune visite sur la période.",
    generated: (date) => `Généré le ${date}`,
  },
  en: {
    reportTitle: "Monthly report",
    kpiTitle: "Key metrics",
    visits: "Visits",
    activeClients: "Active clients",
    newClients: "New clients",
    retention: "Retention",
    rewardsRedeemed: "Rewards redeemed",
    redemptionRate: "Redemption rate",
    unitsCredited: (units) => `${units} credited`,
    ofTotal: (total) => `of ${total} registered clients`,
    totalClients: (total) => `${total} clients in total`,
    retainedSub: (retained, total) => `${retained}/${total} came back at least twice`,
    redeemersSub: (redeemers, active) => `${redeemers} of ${active} active clients`,
    rewardsSub: (rewards) => `${rewards} reward(s) this month`,
    visitsByDay: "Visits per day",
    peak: (count) => `Peak: ${count}`,
    visitsByHour: "Visits per hour",
    topClients: "Top clients",
    colRank: "Rank",
    colCard: "Card",
    colVisits: "Visits",
    colTotal: "Total",
    colBalance: "Balance",
    colLastVisit: "Last visit",
    noTop: "No visits during this period.",
    generated: (date) => `Generated on ${date}`,
  },
};

type Rgb = [number, number, number];

const INK: Rgb = [0.11, 0.106, 0.094];
const MUTED: Rgb = [0.37, 0.34, 0.3];
const MINT: Rgb = [0.051, 0.361, 0.294];
const SAFFRON: Rgb = [0.91, 0.64, 0.24];
const LINE: Rgb = [0.902, 0.871, 0.82];
const IVORY: Rgb = [0.985, 0.973, 0.945];
const WHITE: Rgb = [1, 1, 1];

function num(value: number): string {
  return String(Number(value.toFixed(2)));
}

function rgb(color: Rgb): string {
  return color.map(num).join(" ");
}

/** Keeps text within WinAnsi/Latin-1 so built-in Helvetica can draw French accents. */
function sanitizePdfText(value: string): string {
  return Array.from(value)
    .map((char) => {
      const code = char.codePointAt(0) ?? 63;
      if (char === "œ") return "oe";
      if (char === "Œ") return "OE";
      if (char === "’" || char === "‘") return "'";
      if (char === "“" || char === "”") return '"';
      if (char === "—" || char === "–" || char === "−") return "-";
      if (char === "…") return "...";
      if (char === "€") return "EUR";
      if (char === "\u00a0" || char === "\u202f" || char === "\u2009") return " ";
      if (code < 0x20) return " ";
      if (code <= 0x7e) return char;
      if (code >= 0xa0 && code <= 0xff) return char;
      return "?";
    })
    .join("");
}

function pdfEscape(value: string): string {
  return sanitizePdfText(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

class PdfCanvas {
  private ops: string[] = [];

  rect(x: number, y: number, width: number, height: number, fill?: Rgb, stroke?: Rgb, lineWidth = 0.7) {
    const parts: string[] = ["q"];
    if (fill) parts.push(`${rgb(fill)} rg`);
    if (stroke) parts.push(`${rgb(stroke)} RG ${num(lineWidth)} w`);
    parts.push(`${num(x)} ${num(y)} ${num(width)} ${num(height)} re`);
    if (fill && stroke) parts.push("B");
    else if (fill) parts.push("f");
    else if (stroke) parts.push("S");
    parts.push("Q");
    this.ops.push(parts.join(" "));
  }

  line(x1: number, y1: number, x2: number, y2: number, color: Rgb = LINE, width = 0.6) {
    this.ops.push(`${rgb(color)} RG ${num(width)} w ${num(x1)} ${num(y1)} m ${num(x2)} ${num(y2)} l S`);
  }

  text(
    x: number,
    y: number,
    size: number,
    value: string,
    options: { bold?: boolean; color?: Rgb } = {},
  ) {
    const font = options.bold ? "F2" : "F1";
    const color = options.color ?? INK;
    this.ops.push(
      `BT /${font} ${num(size)} Tf ${rgb(color)} rg 1 0 0 1 ${num(x)} ${num(y)} Tm (${pdfEscape(value)}) Tj ET`,
    );
  }

  toString(): string {
    return this.ops.join("\n");
  }
}

function assemblePdf(content: string, title: string): Buffer {
  const contentBytes = Buffer.from(content, "latin1");
  const objects: Buffer[] = [
    Buffer.from("<< /Type /Catalog /Pages 2 0 R >>", "latin1"),
    Buffer.from("<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "latin1"),
    Buffer.from(
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>",
      "latin1",
    ),
    Buffer.concat([
      Buffer.from(`<< /Length ${contentBytes.length} >>\nstream\n`, "latin1"),
      contentBytes,
      Buffer.from("\nendstream", "latin1"),
    ]),
    Buffer.from(
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      "latin1",
    ),
    Buffer.from(
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      "latin1",
    ),
    Buffer.from(`<< /Title (${pdfEscape(title)}) /Producer (Jaiza) >>`, "latin1"),
  ];

  const header = Buffer.concat([
    Buffer.from("%PDF-1.4\n%", "latin1"),
    Buffer.from([0xe2, 0xe3, 0xcf, 0xd3]),
    Buffer.from("\n", "latin1"),
  ]);
  const chunks: Buffer[] = [header];
  let offset = header.length;
  const offsets: number[] = [0];
  objects.forEach((object, index) => {
    offsets.push(offset);
    const chunk = Buffer.concat([
      Buffer.from(`${index + 1} 0 obj\n`, "latin1"),
      object,
      Buffer.from("\nendobj\n", "latin1"),
    ]);
    chunks.push(chunk);
    offset += chunk.length;
  });

  const xrefOffset = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index <= objects.length; index++) {
    xref += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "latin1"));
  return Buffer.concat(chunks);
}

function formatUnitsForPdf(count: number, locale: PdfLocale): string {
  const unit = locale === "fr" ? "tampons / points" : "stamps / points";
  return `${count} ${unit}`;
}

export function buildMonthlyReportPdf({
  report,
  merchant,
  location,
  locale,
  now = Date.now(),
}: {
  report: MonthReport;
  merchant: Merchant;
  location: Location;
  locale: Locale;
  now?: number;
}): Buffer {
  // Built-in PDF fonts do not shape Arabic; the Arabic UI receives the English report.
  const pdfLocale: PdfLocale = locale === "fr" ? "fr" : "en";
  const copy = PDF_COPY[pdfLocale];
  const canvas = new PdfCanvas();
  const { kpis } = report;
  const monthLabel = monthLongLabel(report.month, pdfLocale);

  // Header band.
  canvas.rect(0, 758, 595, 84, MINT);
  canvas.text(42, 812, 24, "Jaiza", { bold: true, color: WHITE });
  canvas.text(42, 793, 11, merchant.name, { color: WHITE });
  canvas.text(42, 778, 9.5, `${copy.reportTitle} — ${monthLabel} · ${location.name}`, {
    color: WHITE,
  });

  // KPI grid: 3 columns x 2 rows.
  canvas.text(42, 738, 11, copy.kpiTitle, { bold: true });
  const boxes = [
    {
      label: copy.visits,
      value: String(kpis.visits),
      sub: copy.unitsCredited(formatUnitsForPdf(kpis.unitsCredited, pdfLocale)),
    },
    {
      label: copy.activeClients,
      value: String(kpis.activeClients),
      sub: copy.ofTotal(kpis.totalClients),
    },
    {
      label: copy.newClients,
      value: String(kpis.newClients),
      sub: copy.totalClients(kpis.totalClients),
    },
    {
      label: copy.retention,
      value: `${kpis.retentionRate}%`,
      sub: copy.retainedSub(kpis.retainedClients, kpis.totalClients),
    },
    {
      label: copy.rewardsRedeemed,
      value: String(kpis.rewardsRedeemed),
      sub: copy.rewardsSub(kpis.rewardsRedeemed),
    },
    {
      label: copy.redemptionRate,
      value: `${kpis.redemptionRate}%`,
      sub: copy.redeemersSub(kpis.redeemers, kpis.activeClients),
    },
  ];
  const boxWidth = (511 - 20) / 3;
  boxes.forEach((box, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const x = 42 + column * (boxWidth + 10);
    const y = row === 0 ? 686 : 628;
    canvas.rect(x, y, boxWidth, 50, IVORY, LINE);
    canvas.text(x + 10, y + 37, 7, box.label, { color: MUTED });
    canvas.text(x + 10, y + 18, 16, box.value, { bold: true });
    canvas.text(x + 10, y + 8, 6, box.sub, { color: MUTED });
  });

  // Daily visits chart.
  const dayMax = Math.max(1, ...report.daily.map((point) => point.count));
  canvas.text(42, 608, 11, `${copy.visitsByDay} · ${copy.peak(dayMax)}`, { bold: true });
  canvas.rect(42, 450, 511, 148, IVORY, LINE);
  const dailyInnerX = 54;
  const dailyInnerW = 511 - 24;
  const dailyStep = dailyInnerW / Math.max(1, report.daily.length);
  const dailyBarW = Math.max(1.5, dailyStep * 0.68);
  const dailyBaseline = 472;
  const dailyMaxH = 104;
  const peakDayIndex = report.daily.findIndex((point) => point.count === dayMax && dayMax > 0);
  report.daily.forEach((point, index) => {
    const height = point.count > 0 ? Math.max(3, (point.count / dayMax) * dailyMaxH) : 1.5;
    const isPeak = index === peakDayIndex;
    canvas.rect(
      dailyInnerX + index * dailyStep + (dailyStep - dailyBarW) / 2,
      dailyBaseline,
      dailyBarW,
      height,
      isPeak ? SAFFRON : point.count > 0 ? MINT : LINE,
    );
    const dayNumber = Number(point.key.slice(-2));
    if (index === 0 || dayNumber % 5 === 0 || index === report.daily.length - 1) {
      canvas.text(dailyInnerX + index * dailyStep + dailyStep / 2 - (dayNumber > 9 ? 4 : 2), 458, 6.5, String(dayNumber), {
        color: MUTED,
      });
    }
  });
  canvas.line(dailyInnerX, dailyBaseline, dailyInnerX + dailyInnerW, dailyBaseline, LINE, 0.5);

  // Hourly visits chart.
  const hourMax = Math.max(1, ...report.hourly.map((point) => point.count));
  canvas.text(42, 424, 11, copy.visitsByHour, { bold: true });
  canvas.rect(42, 318, 511, 92, IVORY, LINE);
  const hourInnerX = 54;
  const hourInnerW = 511 - 24;
  const hourStep = hourInnerW / 24;
  const hourBarW = Math.max(2, hourStep * 0.62);
  const hourBaseline = 334;
  const hourMaxH = 58;
  report.hourly.forEach((point) => {
    const height = point.count > 0 ? Math.max(2.5, (point.count / hourMax) * hourMaxH) : 1.2;
    const isPeak = report.peakHour === point.hour && point.count > 0;
    canvas.rect(
      hourInnerX + point.hour * hourStep + (hourStep - hourBarW) / 2,
      hourBaseline,
      hourBarW,
      height,
      isPeak ? SAFFRON : point.count > 0 ? MINT : LINE,
    );
    if (point.hour % 6 === 0 || point.hour === 23) {
      const label = `${point.hour}h`;
      canvas.text(
        hourInnerX + point.hour * hourStep + hourStep / 2 - (label.length > 2 ? 5 : 3),
        322,
        6.5,
        label,
        { color: MUTED },
      );
    }
  });
  canvas.line(hourInnerX, hourBaseline, hourInnerX + hourInnerW, hourBaseline, LINE, 0.5);

  // Top clients table.
  canvas.text(42, 298, 11, copy.topClients, { bold: true });
  if (report.topClients.length === 0) {
    canvas.text(42, 268, 9, copy.noTop, { color: MUTED });
  } else {
    const columns = [
      { x: 48, label: copy.colRank },
      { x: 72, label: copy.colCard },
      { x: 218, label: copy.colVisits },
      { x: 282, label: copy.colTotal },
      { x: 346, label: copy.colBalance },
      { x: 412, label: copy.colLastVisit },
    ];
    columns.forEach((column) => canvas.text(column.x, 280, 7, column.label, { bold: true, color: MUTED }));
    canvas.line(42, 274, 553, 274, LINE, 0.6);
    report.topClients.forEach((client, index) => {
      const y = 256 - index * 19;
      const lastVisit = client.lastVisitAt
        ? formatDateShort(client.lastVisitAt, location.timezone, pdfLocale)
        : "—";
      canvas.text(48, y, 8.5, String(index + 1), { bold: true });
      canvas.text(72, y, 8.5, client.code, { bold: true });
      canvas.text(218, y, 8.5, String(client.visitsPeriod));
      canvas.text(282, y, 8.5, String(client.visitsTotal));
      canvas.text(346, y, 8.5, String(client.balance));
      canvas.text(412, y, 8.5, lastVisit);
      canvas.line(42, y - 6, 553, y - 6, LINE, 0.4);
    });
  }

  // Footer.
  canvas.line(42, 72, 553, 72, LINE, 0.6);
  canvas.text(42, 56, 7.5, copy.generated(formatDateShort(now, location.timezone, pdfLocale)), {
    color: MUTED,
  });
  canvas.text(512, 56, 8, "Jaiza", { bold: true, color: MINT });

  return assemblePdf(canvas.toString(), `${merchant.name} — ${copy.reportTitle} ${monthLabel}`);
}
