import type { MerchantCashiersMessages } from "../fr/merchant-cashiers";

export const merchantCashiers: MerchantCashiersMessages = {
  meta: {
    title: "Cashiers",
  },
  header: {
    eyebrow: "Team & account",
    title: "Cashiers",
    description:
      "Give the counter limited access to the scanner. Each device is activated with a one-time link and revoked in one click.",
  },
  flash: {
    revoked:
      "Device revoked. Its access is cut off immediately; your customers' balances are untouched.",
  },
  status: {
    active: "Active",
    pending: "Pending",
    revoked: "Revoked",
  },
  errors: {
    createFallback: "Cashier created.",
    createFailed: "The cashier could not be created.",
    createNetwork: "The cashier could not be created. Check your connection and try again.",
    regenerateFallback: "New link generated.",
    regenerateFailed: "The link could not be regenerated.",
    regenerateNetwork: "The link could not be regenerated. Check your connection and try again.",
  },
  claim: {
    eyebrow: "One-time link",
    heading: (deviceName: string) => `Activate “${deviceName}” now`,
    description:
      "Open this link on the counter's phone or tablet. It is valid for 15 minutes and is shown only once — copy it right away.",
    hide: "Hide",
    copied: "Copied!",
    copy: "Copy link",
    open: "Open",
  },
  create: {
    title: "Add a cashier",
    devicesOnPlan: (count: number, limit: string | number) =>
      `${count} device${count === 1 ? "" : "s"} of ${limit}`,
    description:
      "A cashier is a phone or tablet dedicated to the counter. It cannot see statistics, the client list or settings — only the scanner.",
    capTitle: "Free plan limit reached.",
    capBody: (limit: number) => `${limit} active devices maximum. Revoke one or`,
    capCta: "upgrade to Jaiza Pro",
    nameLabel: "Device name",
    namePlaceholder: "E.g. Counter 1, Checkout phone…",
    nameHint: "You'll recognise it in the activity history.",
    creating: "Creating…",
    submit: "Create access link",
  },
  empty: {
    title: "No cashiers yet.",
    description:
      "Create a first device, open its link on the counter phone, and your team can scan cards without accessing the rest of Jaiza.",
  },
  row: {
    lastActivity: (relative: string) => `Last activity ${relative} · `,
    neverUsed: "Never used yet · ",
    activatedOn: (date: string) => `activated on ${date}`,
    claimValidUntil: (date: string) => `Link valid until ${date}`,
    claimExpired: "Link expired — regenerate a new one.",
    revokedMeta: (date: string) => `Revoked · created on ${date}`,
    newLink: "New link",
    regenerateLink: "Regenerate link",
    revokeConfirm: (deviceName: string) =>
      `Revoke “${deviceName}”? The device will lose access immediately and will need a new link to reconnect.`,
    revoke: "Revoke",
  },
  notes: {
    onlyCan: {
      intro: "A cashier can only ",
      search: "look up a card",
      sep: ", ",
      add: "add a visit",
      and: " and ",
      redeem: "redeem a reward",
      outro: ". They cannot see settings or statistics.",
    },
    signedByCashier:
      "The operations they record are signed “Cashier” in the client's history, so you always know where a movement came from.",
    revokeAdvice:
      "If in doubt (staff leaving, lost phone), revoke the device: its access is cut off immediately, without touching your customers' balances.",
    freePlan: (limit: number) =>
      `Free plan: ${limit} active devices. Revoked devices do not count towards the limit.`,
  },
};
