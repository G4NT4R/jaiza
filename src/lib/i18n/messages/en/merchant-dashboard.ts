import type { MerchantDashboardMessages } from "../fr/merchant-dashboard";

export const merchantDashboard: MerchantDashboardMessages = {
  meta: {
    title: "Dashboard",
  },
  visitsChart: {
    title: "Visits recorded over 14 days",
    visits: (count) => (count === 1 ? "visit" : "visits"),
    peak: (count) => `Peak: ${count}`,
    ariaLabel: (total) =>
      total === 1 ? "1 visit over the last 14 days" : `${total} visits over the last 14 days`,
    barTitle: (label, count) => `${label}: ${count} ${count === 1 ? "visit" : "visits"}`,
    today: "Today",
    description:
      "Each bar shows credited visits (stamps or points added) on a given day, in the business's time zone.",
  },
  header: {
    stampsDescription:
      "Here's what's happening at the counter: who's coming back, how many visits, and who has earned their reward.",
    pointsDescription:
      "Here's what's happening at the counter: who's coming back, how many points collected, and who has earned their reward.",
    showQr: "Show QR",
    scanCard: "Scan a card",
  },
  welcome: {
    title: "Your programme is live.",
    body: "Print your QR poster and place it on the counter to welcome your first clients.",
    openPoster: "Open the poster",
  },
  kpis: {
    clients: {
      label: "Registered clients",
      sub: (count) => `+${count} over the last 30 days`,
    },
    visits: {
      label: "Visits · 30 days",
      sub: (rewards) => `${rewards} ${rewards === 1 ? "reward" : "rewards"} given in the period`,
    },
    returnRate: {
      label: "Return rate",
      sub: (clients) =>
        `${clients} ${clients === 1 ? "client came" : "clients came"} back at least twice`,
    },
    ready: {
      label: "Rewards ready",
      subWithReward: (cost, unit) => `Clients at ${cost} ${unit} or more`,
      subWithoutReward: "Add a reward to unlock them",
    },
  },
  readyClients: {
    eyebrow: "At the counter",
    title: "Ready to reward",
    emptyWithReward: (cost, unit) =>
      `No one has reached ${cost} ${unit} yet. As soon as they do, the client appears here.`,
    emptyWithoutReward: "Add a reward so your clients have a milestone to reach.",
    seeAll: (count) =>
      count === 1 ? `See the ${count} ready client` : `See all ${count} ready clients`,
  },
  plan: {
    proBadge: "Jaiza Pro",
    proTitle: "Unlimited clients, thank you!",
    proBody:
      "Your subscription is active. Manage your plan or simulated billing from your subscription area.",
    manageSubscription: "Manage my subscription",
    freeBadge: "Free plan",
    freeUsage: (used, limit) => `${used} / ${limit} clients`,
    limitReached:
      "The 30-client limit has been reached: new cards are paused until you upgrade to Pro.",
    remaining: (count) =>
      `Still ${count} ${count === 1 ? "card" : "cards"} available before the free plan limit.`,
    upgrade: "Discover Jaiza Pro",
  },
  recent: {
    eyebrow: "Log",
    title: "Latest activity",
    allClients: "All clients",
    emptyTitle: "No activity yet.",
    emptyBody: "Scan a client's card or enter their code to record their first visit.",
    openScanner: "Open the scanner",
    noteCredit: "Visit",
    noteRedeem: "Reward",
    noteAdjust: "Adjustment",
    labelCredit: "Visit credited",
    labelRedeem: "Reward given",
    labelAdjust: "Manual adjustment",
    balance: (value) => `balance ${value}`,
  },
  referral: {
    eyebrow: "Referral",
    title: "Referred friends and referral bonuses",
    disabled: "Referrals disabled",
    configure: "Set up referrals",
    signupsLabel: "Friends signed up",
    cameLabel: "Friends who came",
    conversion: (rate) => `${rate}% conversion`,
    visitsLabel: "Visits generated",
    bonusesLabel: "Bonuses distributed",
    total: (count) => `${count} signed-up ${count === 1 ? "friend" : "friends"}`,
    pending: (count) =>
      count > 0 ? `${count} waiting for first visit` : "None waiting",
    bonuses: (referrer, referrerUnit, referee, refereeUnit) =>
      `Bonuses distributed: +${referrer} ${referrerUnit} to referrers, +${referee} ${refereeUnit} to friends`,
    empty:
      "No referrals yet. Enable the option in programme rules so your customers can share their link.",
    journalTitle: "Referral credit log",
    row: (referrerCode, refereeCode, referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
      const parts: string[] = [];
      if (referrerBonus > 0) parts.push(`+${referrerBonus} ${referrerUnit} to the referrer`);
      if (refereeBonus > 0) parts.push(`+${refereeBonus} ${refereeUnit} to the friend`);
      return `${referrerCode} referred ${refereeCode}${parts.length > 0 ? `: ${parts.join(", ")}` : ""}`;
    },
    rowPending: (referrerCode, refereeCode) =>
      `${referrerCode} invited ${refereeCode} · waiting for their first visit`,
  },
  quickLinks: {
    rewardsTitle: "Rewards",
    rewardsBody: (count) =>
      `${count} active ${count === 1 ? "tier" : "tiers"} — adjust costs or add a new one.`,
    brandingTitle: "Card identity",
    brandingBody: "Colour, logo, welcome line: watch your clients' card update live.",
    cashiersTitle: "Cashiers",
    cashiersBody: "Give the counter limited scanner access, revocable at any time.",
  },
};
