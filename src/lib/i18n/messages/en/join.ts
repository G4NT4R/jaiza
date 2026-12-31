import type { JoinMessages } from "../fr/join";

export const join: JoinMessages = {
  meta: {
    notFound: "Programme not found",
    title: (merchantName) => `Loyalty card · ${merchantName}`,
    descriptionFallback: (merchantName) =>
      `Join ${merchantName}'s loyalty programme: every visit earns a reward.`,
  },
  header: {
    poweredByBefore: "Powered by ",
    poweredByBrand: "Jaiza",
  },
  hero: {
    eyebrow: "Loyalty programme",
    defaultTagline: "Every visit earns a reward.",
    cta: "Get my card",
    stampsSummary: (amount, unit, goal) => `${amount} ${unit} per visit · ${goal} slots`,
    pointsSummary: (amount) => `${amount} points per visit`,
  },
  card: {
    eyebrow: "Your card",
    stampsTitle: "One stamp on every visit.",
    pointsTitle: "Points on every visit.",
    stampsBody: (amount, unit) =>
      `On every visit, your card earns ${amount} ${unit}. Once the slots are full, your reward is waiting for you at the counter.`,
    pointsBody: (amount) =>
      `On every visit, your card earns ${amount} points. As soon as you have enough points, swap them for a reward at the counter.`,
    rewardFallback: "your reward",
    cases: (goal) => `${goal} slots`,
    sample: (goal) => `Sample progress: 3 visits out of ${goal}.`,
  },
  steps: {
    eyebrow: "How it works",
    items: [
      {
        title: "1. Create your card here",
        body: () => "It stays on this phone, accessible from a simple link. No app to install.",
      },
      {
        title: "2. Show your QR at the counter",
        body: (unit) => `Staff scan it in a second and add ${unit} to your card.`,
      },
      {
        title: "3. Enjoy your reward",
        body: () =>
          "As soon as your balance reaches the threshold, the reward unlocks and is redeemed at the counter.",
      },
    ],
  },
  rewards: {
    eyebrow: "Rewards",
    title: "What's waiting for you.",
    empty: "The first rewards are coming soon. Your card is already valid.",
    firstBadge: "Easiest to reach",
    meta: (cost, unit, visits) =>
      `${cost} ${unit} · about ${visits} ${visits > 1 ? "visits" : "visit"}`,
  },
  rules: {
    eyebrow: "Perks",
    title: "Little extras.",
    welcome: (amount, unit) => `+${amount} ${unit} offered when you sign up`,
    birthday: (amount, unit) => `+${amount} ${unit} on your birthday`,
    happyHour: (days, start, end) => `×2 ${days}, from ${start} to ${end}`,
    tierSilver: (visits, bonus, unit) =>
      bonus > 0
        ? `Silver tier from ${visits} visits: +${bonus} ${unit} per visit`
        : `Silver tier from ${visits} visits`,
    tierGold: (visits, bonus, unit) =>
      bonus > 0
        ? `Gold tier from ${visits} visits: +${bonus} ${unit} per visit`
        : `Gold tier from ${visits} visits`,
    referral: (referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
      if (referrerBonus > 0 && refereeBonus > 0) {
        return `Referral: +${referrerBonus} ${referrerUnit} for the referrer, +${refereeBonus} ${refereeUnit} for the friend on the friend's first visit`;
      }
      if (referrerBonus > 0) return `Referral: +${referrerBonus} ${referrerUnit} for the referrer on the friend's first visit`;
      return `Referral: +${refereeBonus} ${refereeUnit} for the friend on their first visit`;
    },
  },
  aside: {
    note: "Under 30 seconds · no password to remember",
  },
  footer: {
    conditions: "Terms",
    privacy: "Privacy",
    note: "Your emails are encrypted and never shown to the business.",
  },
  form: {
    heading: "Get your card",
    intro: "It appears straight away on this phone. Bookmark this page.",
    fullTitle: "This programme is full for now.",
    fullBody: (merchantName) =>
      `${merchantName} has reached the customer limit of their free plan. Come back soon, or ask them to upgrade to Jaiza Pro.`,
    honeypotLabel: "Website",
    emailLabel: "Email",
    optional: "(optional)",
    emailPlaceholder: "you@example.ma",
    emailHint:
      "To find your card on another phone. Your email is encrypted and never shown to the business.",
    firstNameLabel: "First name",
    firstNamePlaceholder: "Amina",
    firstNameHint: "To personalise your programme messages.",
    birthdayLabel: "Birthday",
    birthdayHint:
      "To receive a little bonus on your birthday. Day and month are enough.",
    birthdayMonthLabel: "Month",
    birthdayDayLabel: "Day",
    birthdayMonthPlaceholder: "Month",
    birthdayDayPlaceholder: "Day",
    consentsLegend: "Consents",
    termsBefore: "I accept the ",
    termsLink: "terms of use",
    termsAfter: (merchantName) => ` of the ${merchantName} loyalty programme.`,
    privacyBefore:
      "I consent to the processing of my data (card, visits, email if provided) under the ",
    privacyLink: "privacy policy",
    privacyAfter: ".",
    marketingBefore: (merchantName) => `I agree to receive offers from ${merchantName} `,
    marketingOptional: "(optional — no email is sent in the demo)",
    marketingAfter: ".",
    pending: "Creating your card…",
    primary: "Get my card",
    primaryFull: "Programme full",
    existing:
      "Already have a card? Use the same email: we'll find it for you. Without an email, no contact data is requested — your card stays on this phone.",
    visitEquals: (amount, unit) => `1 visit = ${amount} ${unit}`,
    cardTypeStamps: "stamp card",
    cardTypePoints: "points card",
    referralInvite: (code, bonus, unit) =>
      bonus > 0
        ? `You were invited by ${code}: +${bonus} ${unit} offered on your first visit.`
        : `You were invited by ${code}.`,
    referralInviteNote:
      "The referral bonus is added to your card automatically after your first visit at the counter.",
  },
};
