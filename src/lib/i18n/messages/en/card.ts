import type { CardMessages } from "../fr/card";

export const card: CardMessages = {
  loyaltyCard: {
    defaultSubtitle: "Loyalty card",
    mode: {
      stamps: "Stamps",
      points: "Points",
    },
    progressLabel: "Your progress",
    balanceLabel: "Your balance",
    visitStamps: (amount, unit) => `1 visit = ${amount} ${unit}`,
    casesLine: (filled, goal, overflow) =>
      `${filled} / ${goal} slots${overflow > 0 ? ` · +${overflow}` : ""}`,
    visitPoints: (amount) => `1 visit = +${amount} points`,
    progressAria: "Progress towards the next reward",
    pointsShort: "pts",
    rewardReadyPrefix: "Reward ready:",
    rewardReadyBody: (title) => `${title}. It's waiting for you at the counter.`,
    remainingBefore: "Only ",
    remainingAfter: (title) => ` to go before “${title}”.`,
    noRewards: "This programme's rewards are coming soon.",
    codeLabel: "Customer code",
    memberSince: (date) => `Member since ${date}`,
    presentAtCounter: "Show this card at the counter",
    stampGridAria: (count, unit, cells) => `${count} ${unit} out of ${cells}`,
  },
  page: {
    meta: {
      notFound: "Card not found",
      title: (merchantName) => `My card · ${merchantName}`,
      description: (merchantName, balance, unit) =>
        `Your ${merchantName} loyalty card: ${balance} ${unit}.`,
    },
    newBanner: {
      title: "Welcome! Your card is ready.",
      body: "Bookmark this page (or add it to your home screen): it follows you on every visit.",
    },
    returningBanner: {
      title: "We found your card again.",
      body: "Your balance and history are intact. See you soon at the counter.",
    },
    eyebrow: "Your loyalty card",
    how: {
      eyebrow: "On every visit",
      stamps: (amount, unit) => `Staff scan your QR code and add ${amount} ${unit}.`,
      points: (amount) => `Staff scan your QR code and add ${amount} points.`,
      ready: (title) =>
        `You have enough for “${title}”: ask for it at the counter and it will be deducted from your card.`,
      remaining: (remaining, unit, title) => `Still ${remaining} ${unit} before “${title}”.`,
      noRewards: "This programme's rewards are coming soon.",
      noApp: "No app to install",
      memberSince: (date) => `Member since ${date}`,
      visits: (count) => `${count} ${count === 1 ? "visit counted" : "visits counted"}`,
      tierProgress: (current, next, remaining) =>
        `${current} tier · ${remaining} more ${remaining > 1 ? "visits" : "visit"} to ${next}.`,
      tierTop: (current) => `${current} tier reached: enjoy your bonus on every visit.`,
    },
    rules: {
      eyebrow: "Your perks",
      title: "Programme rules",
      welcome: (amount, unit) => `Welcome bonus: +${amount} ${unit} on sign-up`,
      birthday: (amount, unit) => `Birthday: +${amount} ${unit} on the day, once a year`,
      happyHour: (days, start, end) => `Happy hour: ×2 ${days}, from ${start} to ${end}`,
      tierSilver: (visits, bonus, unit) =>
        bonus > 0
          ? `Silver from ${visits} visits: +${bonus} ${unit} per visit`
          : `Silver from ${visits} visits`,
      tierGold: (visits, bonus, unit) =>
        bonus > 0
          ? `Gold from ${visits} visits: +${bonus} ${unit} per visit`
          : `Gold from ${visits} visits`,
      referral: (referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `Referral: +${referrerBonus} ${referrerUnit} for the referrer, +${refereeBonus} ${refereeUnit} for the friend on the friend's first visit`;
        }
        if (referrerBonus > 0) return `Referral: +${referrerBonus} ${referrerUnit} for the referrer on the friend's first visit`;
        return `Referral: +${refereeBonus} ${refereeUnit} for the friend on their first visit`;
      },
    },
    qr: {
      eyebrow: "Show at the counter",
      aria: (code) => `QR code for your card ${code}`,
      hint: "Scan this QR code or read this code out to staff. This is your card.",
      personal: "Personal code — do not share this page.",
    },
    rewards: {
      eyebrow: "Your rewards",
      title: "What you can unlock",
      empty: "Rewards are coming soon. Your balance is still counted.",
      ready: "Ready",
      multi: "You have several rewards available: the counter can redeem several in a row.",
    },
    inbox: {
      eyebrow: "Your messages",
      title: "Your messages",
      empty: "No messages yet.",
      markRead: "Mark as read",
      openedAt: (date) => `Read on ${date}`,
    },
    notifications: {
      eyebrow: "Notifications",
      title: "How to reach you",
      body: "Choose the channels you accept to hear from this business.",
      web: "Web card inbox",
      email: "Email",
      whatsapp: "WhatsApp",
      save: "Save my preferences",
      saving: "Saving…",
      saved: "Preferences saved.",
      unsubscribe: "Unsubscribe from all notifications",
      unsubscribedTitle: "You are unsubscribed from notifications.",
      unsubscribedBody:
        "You will no longer receive messages from this business. Your card and stamps stay intact.",
      reactivate: "Reactivate notifications",
    },
    googleReview: {
      eyebrow: "Your opinion matters",
      title: "Your review on Google",
      body: (merchantName) =>
        `Share your experience at ${merchantName} on its Google listing.`,
      cta: "Leave a Google review",
      note: "No reward is tied to your rating: your review stays independent.",
      invitedTitle: "Thank you for your interest!",
      invitedBody:
        "You have already been invited to leave a review this month. You can be invited again next month.",
    },
    referral: {
      eyebrow: "Referral",
      title: "Invite your friends",
      body: (referrerBonus, referrerUnit, refereeBonus, refereeUnit) => {
        if (referrerBonus > 0 && refereeBonus > 0) {
          return `Share your link: your friend gets +${refereeBonus} ${refereeUnit} and you get +${referrerBonus} ${referrerUnit} after their first visit at the counter.`;
        }
        if (referrerBonus > 0) {
          return `Share your link: you get +${referrerBonus} ${referrerUnit} after your friend's first visit.`;
        }
        return `Share your link: your friend gets +${refereeBonus} ${refereeUnit} on their first visit at the counter.`;
      },
      linkLabel: "Your referral link",
      copy: "Copy link",
      copied: "Link copied",
      whatsapp: "Share on WhatsApp",
      shareText: (merchantName, link) =>
        `Join ${merchantName}'s loyalty programme with my link: ${link}`,
      stats: (count, pendingCount, bonus, unit) => {
        const suffix = `+${bonus} ${unit} earned`;
        if (count > 0 && pendingCount > 0) {
          return `${count} ${count > 1 ? "friends" : "friend"} came · ${pendingCount} pending · ${suffix}`;
        }
        if (count > 0) return `${count} ${count > 1 ? "friends" : "friend"} · ${suffix}`;
        if (pendingCount > 0) {
          return `${pendingCount} ${pendingCount > 1 ? "friends" : "friend"} waiting for their first visit`;
        }
        return "No referred friends yet";
      },
      referredBy: (code) => `You were referred by ${code}.`,
      note: "The bonus is credited on each friend's first visit; your code works as long as referrals are enabled.",
    },
    privacy:
      "This page is your personal access: it contains a secret token. If you change phone, scan the counter QR code again with the same email to find your card.",
    footer: {
      conditions: "Terms",
      privacy: "Privacy",
      question: (merchantName) => `A question? Ask ${merchantName} directly.`,
    },
  },
};
