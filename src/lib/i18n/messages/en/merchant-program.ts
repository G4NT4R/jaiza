import type { MerchantProgramMessages } from "../fr/merchant-program";

export const merchantProgram: MerchantProgramMessages = {
  meta: {
    title: "Programme rules",
  },
  eyebrow: "The programme",
  title: "Programme rules",
  description:
    "The rhythm of your card, what a visit earns, and how your customers progress towards their reward.",
  live: {
    eyebrow: "Live",
    title: "What your customer sees",
    visit: "One visit",
    cardType: "Card type",
    cardTypes: {
      stamps: (goal) => `Stamps · ${goal} slots`,
      points: "Points",
    },
    firstReward: "First reward",
    visits: (count) => ` · ~${count} ${count === 1 ? "visit" : "visits"}`,
    noActive: "None active",
    minPurchase: "Minimum purchase",
    none: "None",
    viewCard: "View the customer card",
  },
  tips: {
    title: "Good to know",
    rewards:
      'Reward milestones are managed in the "Rewards" tab. The lowest cost is used as the target on the card.',
    rhythm:
      "Changing the rhythm does not affect balances already earned: only future visits apply the new amount.",
    mode: "The chosen mode locks as soon as the first customer signs up, so two units are never mixed on the same card.",
  },
  form: {
    mode: {
      title: "Loyalty mode",
      description: "Stamps for a visual card, points for a flexible balance.",
      locked: "Locked",
      groupLabel: "Loyalty mode",
      lockedNote: (count) =>
        `The mode is locked because ${
          count === 1 ? "1 customer already has" : `${count} customers already have`
        } a balance. Mixing stamps and points would distort the cards. You can still adjust the rhythm and the rewards.`,
      stamps: {
        title: "Stamps",
        description: (goal) => `A card with ${goal} slots: each visit fills a slot.`,
      },
      points: {
        title: "Points",
        description: "A points balance, with rewards at 100, 250, 500…",
      },
    },
    rhythm: {
      title: "Visit rhythm",
      description: "What the counter adds on each visit and how the card is drawn.",
      creditStamps: "Stamps added per visit",
      creditPoints: "Points added per visit",
      creditStampsHint: 'e.g. 2 during a "double stamp" promotion.',
      creditPointsHint: "e.g. 10 points per visit: the counter climbs fast.",
      goalLabel: "Slots drawn on the card:",
      cases: (count) => `${count} slots`,
      goalStampsHint: (goal) => `The grid shows ${goal} slots, even if a reward costs more.`,
      goalPointsHint: "The grid is a preview; in points mode, the balance is shown large.",
      minPurchaseLabel: "Minimum purchase amount",
      minPurchaseHint:
        "Shown at the counter for guidance only (0 = no minimum). Staff remain the judge of whether to apply it.",
    },
    optional: "(optional)",
    email: {
      title: "Ask for the customer's email",
      description:
        "Optional for the customer. Used only to find their card on another phone: encrypted (AES-256-GCM), never shown in your space or exported.",
    },
    saving: "Saving…",
    save: "Save rules",
    currentSummary: (credit, unit, count) =>
      `Currently: 1 visit = +${credit} ${unit} · ${count} ${count === 1 ? "customer" : "customers"} registered.`,
    modeSwitchNote: (modeName) =>
      `The "${modeName}" mode will apply after saving (possible as long as no customer has a balance).`,
  },
};
