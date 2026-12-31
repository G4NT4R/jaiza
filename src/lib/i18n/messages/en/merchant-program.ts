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
  rules: {
    eyebrow: "Your rules",
    title: "The rules shown to customers",
    description:
      "A clear summary of what your programme offers today: bonuses, happy hour and tiers.",
    active: "Active",
    inactive: "Off",
    welcome: {
      title: "Welcome bonus",
      body: (amount, unit) => `+${amount} ${unit} offered when the card is created.`,
      off: "No sign-up bonus.",
    },
    birthday: {
      title: "Birthday stamp",
      body: (amount, unit) => `+${amount} ${unit} once a year on the customer's birthday.`,
      off: "Birthday bonus is off.",
    },
    happyHour: {
      title: "Happy hour ×2",
      body: (days, start, end) => `×2 on visits (${days}, from ${start} to ${end}).`,
      off: "Happy hour is off.",
    },
    tiers: {
      title: "Loyalty tiers",
      bronze: "Bronze: from the first visit.",
      silver: (visits, bonus, unit) =>
        bonus > 0
          ? `Silver: from ${visits} visits, +${bonus} ${unit} per visit.`
          : `Silver: from ${visits} visits.`,
      gold: (visits, bonus, unit) =>
        bonus > 0
          ? `Gold: from ${visits} visits, +${bonus} ${unit} per visit.`
          : `Gold: from ${visits} visits.`,
    },
    referral: {
      title: "Referral",
      body: (referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `+${referrerBonus} ${referrerUnit} for the referrer, +${refereeBonus} ${refereeUnit} for the friend on the friend's first visit.`;
        }
        if (referrerBonus > 0) {
          return `+${referrerBonus} ${referrerUnit} for the referrer on the friend's first visit.`;
        }
        return `+${refereeBonus} ${refereeUnit} for the friend on their first visit.`;
      },
      cap: (cap) => `Cap: ${cap} rewarded ${cap > 1 ? "friends" : "friend"} per referrer.`,
      off: "Referral disabled.",
    },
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
    bonuses: {
      title: "Welcome and birthday bonuses",
      description:
        "Two simple touches to bring customers back: a gift on sign-up and a bonus on their birthday.",
      welcomeLabel: "Welcome bonus",
      welcomeHint: "Added when the card is created (0 = off).",
      birthdayLabel: "Birthday stamp",
      birthdayHint: "Added once a year on the customer's birthday (0 = off).",
      hint: "Customers can enter the day and month of their birthday on the join page.",
    },
    happyHour: {
      title: "Happy hour ×2",
      description: "During the selected time window, every visit counts double.",
      toggle: "Turn on happy hour ×2",
      daysLabel: "Days",
      startLabel: "Start time",
      endLabel: "End time",
      hint: "Times use the location's timezone. A window crossing midnight is supported.",
      daysError: "Choose at least one day.",
      timeError: "Choose different start and end times.",
    },
    tiers: {
      title: "Bronze, Silver and Gold tiers",
      description:
        "Each customer progresses with their total visits. Once a tier is reached, its bonus is added automatically to every following visit.",
      silverAt: "Visits for Silver",
      goldAt: "Visits for Gold",
      silverBonus: "Silver bonus per visit",
      goldBonus: "Gold bonus per visit",
      unitSuffix: (unit) => `${unit} / visit`,
      hint: "The tier is based on counted visits; the bonus applies from the next visit.",
      orderError: "The Gold threshold must be higher than the Silver threshold.",
    },
    referral: {
      title: "Referral",
      description:
        "Every customer gets a link to share. When a friend creates their card with that link and makes their first visit at the counter, both the referrer and the friend receive a bonus.",
      toggle: "Enable referrals",
      referrerLabel: "Referrer bonus",
      referrerHint:
        "Granted to the customer who shares their link, on the friend's first visit (0 = no bonus).",
      refereeLabel: "Friend bonus",
      refereeHint: "Granted to the new customer on their first visit (0 = no bonus).",
      capLabel: "Cap on rewarded friends per referrer",
      capHint:
        "0 = unlimited. Only friends who came (first visit) count; past the cap, the link no longer triggers a bonus.",
      hint: "One bonus per friend, no self-referral, bonuses credited on the first visit at the counter, and the code only works while this option is enabled.",
      errorAtLeastOne: "Set at least one bonus (referrer or friend) above 0.",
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
