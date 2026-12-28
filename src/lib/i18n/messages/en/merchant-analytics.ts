import type { MerchantAnalyticsMessages } from "../fr/merchant-analytics";

export const merchantAnalytics: MerchantAnalyticsMessages = {
  meta: {
    title: "Analytics",
  },
  header: {
    eyebrow: "Overview",
    title: "Analytics",
    description:
      "Track visits, retention and rewards redeemed, then export your numbers or download the monthly report.",
    exportCsv: "Export CSV",
  },
  range: {
    label: "Reporting period",
    days: (days: number) => `${days} days`,
    ariaLabel: (days: number) => `Show the last ${days} days`,
  },
  kpis: {
    visits: {
      label: "Visits",
      sub: (count: number, unit: string) => `${count} ${unit} credited over the period`,
    },
    activeClients: {
      label: "Active clients",
      sub: (active: number, total: number) => `${active} of ${total} registered clients`,
    },
    retention: {
      label: "Retention",
      sub: (retained: number, total: number) =>
        `${retained} of ${total} client${total === 1 ? "" : "s"} came back at least twice`,
    },
    redemption: {
      label: "Reward redemption rate",
      sub: (redeemers: number, active: number, rewards: number) =>
        `${rewards} reward${rewards === 1 ? "" : "s"} redeemed · ${redeemers} of ${active} active client${active === 1 ? "" : "s"}`,
    },
  },
  daily: {
    eyebrow: "Footfall",
    title: "Visits per day",
    visits: (count: number) => (count === 1 ? "visit" : "visits"),
    peak: (count: number) => `Peak: ${count}`,
    ariaLabel: (total: number, days: number) => `${total} visits over the last ${days} days`,
    barTitle: (date: string, count: number) =>
      `${date}: ${count} visit${count === 1 ? "" : "s"}`,
    description:
      "Each bar shows credited visits (stamps or points added) on a given day in the business timezone.",
  },
  hourly: {
    eyebrow: "Rhythm",
    title: "Visits per hour",
    peak: (range: string, count: number) => `Peak at ${range}: ${count}`,
    ariaLabel: (total: number) => `${total} visits by hour`,
    barTitle: (hour: string, count: number) =>
      `${hour}: ${count} visit${count === 1 ? "" : "s"}`,
    description: "Credited visits by local business hour over the selected period.",
    noPeak: "No visits during this period.",
  },
  retention: {
    eyebrow: "Loyalty",
    title: "Retention by cohort",
    description: "Share of clients who joined each month and came back at least twice.",
    row: (label: string, retained: number, joined: number, rate: number) =>
      `${label}: ${retained} of ${joined} clients returned (${rate}%)`,
    value: (retained: number, joined: number) => `${retained}/${joined}`,
    percent: (rate: number) => `${rate}%`,
    empty: "No sign-ups in the last 6 months.",
  },
  top: {
    eyebrow: "Best clients",
    title: "Top clients this period",
    description: "Ranked by visits during the selected period.",
    rank: "Rank",
    card: "Card",
    visitsPeriod: "Period visits",
    visitsTotal: "Total visits",
    balance: "Balance",
    lastVisit: "Last visit",
    emptyTitle: "No visits during this period.",
    emptyBody: "As soon as a visit is credited, your best clients appear here.",
    seeCard: (code: string) => `Open ${code}'s card`,
  },
  report: {
    eyebrow: "Monthly report",
    title: "Your month as a PDF",
    description:
      "A print-ready summary: key metrics, daily and hourly visits, and the month's best clients.",
    monthLabel: "Report month",
    download: "Download PDF",
    hint: "Generated on demand — no data leaves Jaiza.",
  },
};
