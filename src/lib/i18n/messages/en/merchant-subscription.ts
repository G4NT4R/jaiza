import type { MerchantSubscriptionMessages } from "../fr/merchant-subscription";

export const merchantSubscription: MerchantSubscriptionMessages = {
  meta: {
    title: "Subscription",
  },
  header: {
    eyebrow: "Team & account",
    title: "Subscription",
    description:
      "Start free for as long as you like. Move to Pro when your client list grows: 30 clients is the moment to unlock the rest.",
  },
  flash: {
    monthlyTitle: "Welcome to Jaiza Pro — monthly plan.",
    monthlyBody: "Your space is unlocked: unlimited clients and cashiers.",
    annualTitle: "Welcome to Jaiza Pro — annual plan.",
    annualBody: "Your space is unlocked for 12 months: unlimited clients and cashiers.",
    simulated: "Simulated payment: no card was requested and no amount was charged.",
    cancelingTitle: "Cancellation recorded.",
    cancelingBody: (periodEnd: string) =>
      `Jaiza Pro stays active until ${periodEnd}, then your account automatically returns to the free plan. Your clients and their balances are kept.`,
    resumedTitle: "Cancellation reversed.",
    resumedBody: (periodEnd: string) =>
      `Jaiza Pro stays active without interruption until ${periodEnd}.`,
    fallbackPeriodEnd: "the end of the period",
  },
  overFree: {
    title: "Your free plan is full.",
    body: (clientCount: number, clientLimit: number, cashierLimit: number) =>
      `New cards are paused beyond ${clientLimit} clients (or ${cashierLimit} cashiers). Your ${clientCount} existing clients keep their card and balance: nothing is deleted. Move to Pro to welcome more.`,
  },
  current: {
    label: "Your plan today",
    proMonthly: "Jaiza Pro · monthly",
    proAnnual: "Jaiza Pro · annual",
    free: "Free plan",
    activeUntil: "Active until",
    cancelingSuffix: ", then returns to the free plan.",
    priceAnnual: (annual: string, monthly: string) =>
      `${annual} per year, i.e. ${monthly} per month.`,
    priceMonthly: (monthly: string) => `${monthly} per month.`,
    expired: (date: string) =>
      `Your Pro subscription expired on ${date}. You can reactivate it at any time.`,
    freeUsage: (
      clientCount: number,
      clientLimit: number,
      deviceCount: number,
      cashierLimit: number,
    ) =>
      `No time limit. ${clientCount} ${clientCount === 1 ? "client" : "clients"} out of ${clientLimit} · ${deviceCount} ${deviceCount === 1 ? "cashier" : "cashiers"} out of ${cashierLimit}.`,
    resumePending: "Resuming…",
    resume: "Resume my subscription",
  },
  usage: {
    clients: "clients",
    cashiers: "cashiers",
    viewClients: "View my clients",
  },
  features: {
    free: [
      "Up to 30 clients",
      "Up to 3 cashiers",
      "Loyalty card on clients' phones",
      "Stamps or points mode, unlimited rewards",
      "QR, printable poster and CSV export",
      "Card identity (colour, logo, tagline)",
    ],
    pro: [
      "Unlimited clients — no cut-off at the 31st client",
      "Unlimited cashiers for the whole team",
      "Every feature of the free plan",
      "Full CSV export of your client list",
      "The same card and the same identity, Jaiza signature included",
    ],
  },
  plans: {
    free: {
      eyebrow: "To get started",
      name: "Free",
      per: "/ forever",
      description:
        "The complete programme for a business that is just starting. No bank card, no expiry date.",
      willReturn: "You will return to it at the end of the period.",
      cancelHint: "Cancel Pro to return to the free plan at the end of the period.",
    },
    monthly: {
      eyebrow: "To grow",
      name: "Pro · monthly",
      per: "/ month",
      description: "No commitment. Move to Pro the day you welcome your 31st client.",
      activate: "Activate Pro monthly",
      switchTo: "Switch to monthly",
    },
    annual: {
      badge: "2 months free",
      eyebrow: "Most popular",
      name: "Pro · annual",
      per: "/ year",
      equivalent: (monthly: string) =>
        `That is ${monthly} per month, paid once. The choice of established businesses.`,
      activate: "Activate Pro annual",
      switchTo: "Switch to annual",
    },
  },
  actions: {
    currentPlan: "Your current plan",
    activating: "Activating…",
  },
  demo: {
    title: "How this works in this demo",
    introBefore: "Jaiza is a portfolio project: payment is",
    introStrong: "simulated",
    introAfter:
      ". No bank card is requested, no payment provider is called and no amount is charged. Clicking “Activate” simply records an active subscription in the demo database, with an expiry in 30 days (monthly) or 365 days (annual).",
    production:
      "In production, these same buttons would open a secure payment session (Stripe or equivalent) and the subscription would only be activated once payment is confirmed.",
    noCommitmentTitle: "No commitment",
    noCommitmentBody: "Cancel in one click, access runs until the end of the period.",
    dataTitle: "Your data stays",
    dataBody: "Returning to the free plan deletes neither clients nor balances.",
  },
  footerNote:
    "No commission on your sales, no setup fee, no minimum term. Prices are shown in Moroccan dirhams (MAD), excluding any applicable taxes.",
  cancel: {
    confirm:
      "Cancel Jaiza Pro? You keep access until the end of the period already paid for, then the account returns to the free plan (30 clients).",
    pending: "Cancelling…",
    action: "Cancel at the end of the period",
  },
};
