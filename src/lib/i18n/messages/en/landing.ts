import type { LandingMessages } from "../fr/landing";

export const landing: LandingMessages = {
  meta: {
    title: "Jaiza — Every visit earns a reward",
    description:
      "Your customers' loyalty card, on their phone. One QR at the counter, one stamp per visit, real rewards. Free up to 30 customers.",
  },
  og: {
    badge: "Loyalty card · no app needed",
    headline: "Every visit earns its reward.",
    subline: "Your customers' card on their phone. One QR at the counter, one stamp per visit.",
    imageAlt: "Jaiza — Every visit earns its reward.",
  },
  nav: {
    label: "Main navigation",
    features: "Features",
    how: "How it works",
    pricing: "Pricing",
    faq: "FAQ",
  },
  header: {
    login: "Sign in",
    signup: "Create my programme",
  },
  hero: {
    badge: "Neighbourhood loyalty, without plastic cards",
    titleBefore: "Every visit earns its ",
    titleHighlight: "reward.",
    body: "Jaiza puts your loyalty card on your customers' phones: one QR at the counter, one stamp per visit, and a reward that makes them want to come back. And you finally see who returns.",
    signup: "Create my programme",
    demo: "Try the demo",
    demoPending: "Opening the demo…",
    demoPrefix: "Demo open: ",
    demoSuffix: " — no sign-up required.",
    bullets: ["Free up to 30 customers", "Ready in 5 minutes", "No commitment"],
    card: {
      tagline: "The café that knows you.",
      readyMerchant: "Café Zellige",
      readyLabel: "Reward ready",
      counterLabel: "At the counter",
      counterDetail: "Visit added · +1 stamp",
    },
  },
  sectors: {
    intro: "Made for counters:",
    items: [
      "Cafés & tea rooms",
      "Bakeries",
      "Restaurants & snacks",
      "Hairdressers & beauty",
      "Shops",
      "Gyms",
    ],
  },
  how: {
    eyebrow: "How it works",
    title: "Three moves at the counter. That's it.",
    body: "No training, no hardware. You create the programme, display the QR, and stamp. Customers just scan.",
    steps: [
      {
        title: "Create your programme",
        body: "Stamps or points, pace, rewards, colour: the card preview updates live. Allow five minutes.",
      },
      {
        title: "Display your QR",
        body: "Print the poster and put it on the counter. Customers scan, accept the terms, and their card appears within ten seconds.",
      },
      {
        title: "One stamp per visit",
        body: "The cashier scans the card — or types the C-XXXXXX code. The counter goes up, the reward unlocks, and is redeemed in one move.",
      },
    ],
    poster: {
      eyebrow: "A4 poster",
      line1: "Scan,",
      line2: "it's on us.",
      note: "Your QR is ready to print.",
    },
    progress: "5 / 8 stamps",
  },
  tour: {
    eyebrow: "Guided tour",
    title: "From scanned QR to reward, in four moves.",
    body: "The animated demo shows the whole journey: the customer joins, their card appears, the cashier adds a stamp, and the reward unlocks.",
    badge: "Animated demo",
    gifAlt:
      "Animated demo: the customer joins the programme, their card appears, the cashier adds a stamp and the reward unlocks.",
    steps: [
      {
        title: "The customer scans the QR",
        body: "The poster on the counter opens the business's sign-up page.",
      },
      {
        title: "Their card opens",
        body: "A first name, the terms accepted: the web card is ready, no app needed.",
      },
      {
        title: "The cashier stamps",
        body: "Scan or C-XXXXXX code: the visit is counted in one move.",
      },
      {
        title: "The reward unlocks",
        body: "At the threshold, the customer leaves with their reward.",
      },
    ],
    demo: "Try the demo",
    demoPending: "Opening the demo…",
  },
  stats: {
    eyebrow: "In numbers",
    title: "Simple to launch, made for the counter.",
    items: [
      {
        id: "clients",
        value: 30,
        label: "customers included in the Free plan",
        detail: "No credit card, no expiring trial.",
      },
      {
        id: "minutes",
        value: 5,
        label: "minutes to create your programme",
        detail: "The QR and poster are ready right after.",
      },
      {
        id: "qr",
        value: 1,
        label: "QR to display at the counter",
        detail: "One A4 poster is enough to start.",
      },
      {
        id: "apps",
        value: 0,
        label: "apps for customers to install",
        detail: "The card opens in the browser.",
      },
    ],
  },
  calculator: {
    eyebrow: "Calculator",
    title: "What your counter can generate.",
    body: "Adjust the number of customers and their monthly visits: Jaiza estimates visits, rewards and the plan you need.",
    clientsLabel: "Active customers",
    visitsLabel: "Visits per customer per month",
    clientsUnit: "customers",
    visitsUnit: "visits",
    perMonthUnit: "visits / month",
    formulaLabel: "Your calculation",
    results: {
      visitsPerMonth: "Visits per month",
      visitsPerYear: "Visits per year",
      rewards: "Rewards unlocked",
      rewardsHint: "Assumption: 1 reward for 8 visits, like the demo card.",
      plan: "Recommended plan",
      free: "Free",
      freeHint: "Up to 30 customers: 0 MAD.",
      pro: "Jaiza Pro",
      proHint: "249 MAD / month above 30 customers.",
      pricePeriod: "MAD / month",
    },
    footnote:
      "Indicative estimate for an 8-visit stamp programme; actual rewards depend on your thresholds.",
  },
  features: {
    eyebrow: "What's inside",
    title: "Everything you need to make them want to come back.",
    body: "The full journey, from scanned QR to served reward — with no unnecessary extras.",
    items: [
      {
        title: "The card that lives on their phone",
        body: "No app to install, no plastic card. Customers scan the counter QR and get a web card to bookmark, with their C-XXXXXX code and a QR to show on every visit.",
      },
      {
        title: "Rewards that unlock themselves",
        body: "Free coffee at 8 stamps, pastry at 12, brunch at 20: each tier unlocks on its own. Edit, add or pause a reward — the card follows within the second.",
      },
      {
        title: "A scanner that fits in your pocket",
        body: "The owner or a cashier scans the card with the camera, or types the code on the keyboard. One move, and the stamp is counted. Each cashier gets their own access, revocable at any time.",
      },
      {
        title: "Even when the network hesitates",
        body: "A stamp recorded offline goes into a local queue and syncs when the connection returns. Every operation carries a unique reference: a replay is never counted twice.",
      },
      {
        title: "The dashboard of returns",
        body: "Signed-up customers, return rate, visits over the last 14 days, rewards ready to serve: you see what brings people back, and who is ready to leave with their reward.",
      },
      {
        title: "Your customers stay yours",
        body: "When you collect emails, they are encrypted and never shown in your workspace. Consent is versioned, and the CSV export contains no personal data.",
      },
    ],
  },
  brand: {
    eyebrow: "Your brand, signed Jaiza",
    title: "The card looks like your business, not like software.",
    body: "Choose your colour, upload your logo, add a line that sounds like you. Stamps stay saffron, text stays readable, and the “Powered by Jaiza” signature stays on the card, on every plan. Customers see your name first.",
    yourColors: "Your colours",
    contrast: "Contrast checked",
    cards: {
      cafe: {
        tagline: "The café that knows you.",
      },
      studio: {
        tagline: "Hair & care · Rabat",
      },
      grocery: {
        tagline: "Good products, close to home.",
      },
      mode: {
        stamps: "Stamps",
        points: "Points",
      },
      pointsSuffix: "points earned",
    },
  },
  pricing: {
    eyebrow: "Pricing",
    titleLine1: "Free to get started.",
    titleLine2: "Pro when the counter is full.",
    body: "As long as you have fewer than 30 customers, you pay nothing. No expiring trial, no credit card to start.",
    free: {
      name: "Free",
      price: "0",
      period: "MAD / month",
      body: "To launch your programme and see your customers come back.",
      features: [
        "Up to 30 active customers",
        "1 point of sale",
        "Web card + printable QR",
        "Stamps or points, unlimited rewards",
        "Up to 3 cashiers",
        "Dashboard and export without email",
      ],
      cta: "Create my programme",
    },
    pro: {
      name: "Jaiza Pro",
      badge: "Unlimited customers",
      price: "249",
      period: "MAD / month",
      yearly: "or 2,490 MAD / year — two months free",
      body: "For businesses where the counter never empties.",
      features: [
        "Unlimited customers",
        "Everything in the Free plan",
        "Unlimited cashiers",
        "CSV export of your customers",
        "Custom rewards and branding",
      ],
      cta: "Upgrade to Pro in the demo",
      note: "Simulated payment: no credit card required in this demo.",
    },
  },
  faq: {
    eyebrow: "Frequently asked questions",
    title: "What people ask us at the counter.",
    body: "Another question? The demo answers live: create a programme, scan a card, watch the numbers move.",
    demo: "Open the demo",
    demoPending: "Opening…",
    items: [
      {
        q: "Do I need a physical card or a special device?",
        a: "No. An A4 poster with your QR is enough: print it from your workspace and put it on the counter. The cashier's phone (or yours) acts as the scanner. An NFC plate may join the setup later.",
      },
      {
        q: "Do my customers have to install an app?",
        a: "Not either. The card opens in the browser when scanning the QR. Customers can add it to their home screen, and find their card on another phone by scanning the QR again with the same email.",
      },
      {
        q: "What does a cashier see?",
        a: "Only the scanner, the customer's balance after a search, and the buttons to add a stamp or redeem a reward. Not the customer list, not the settings, not the dashboard. Their access is a one-time link, revocable immediately.",
      },
      {
        q: "Can I switch mode (stamps ↔ points) later?",
        a: "As long as no customer has a balance, yes. Once stamps or points have been counted, the mode locks so two units are never mixed; you remain free to change the pace, rewards and thresholds.",
      },
      {
        q: "How much does it cost?",
        a: "Free up to 30 customers. Beyond that, Jaiza Pro costs 249 MAD per month and per point of sale, or 2,490 MAD per year (two months free). In this demonstration, the subscription is simulated: no credit card is required.",
      },
      {
        q: "And my data, where is it?",
        a: "This demo stores everything in a SQLite/libSQL database. Customer emails are encrypted (AES-256-GCM) and looked up via an HMAC fingerprint, never in clear text. A real deployment would use a hosted database (Turso or Supabase) and backups — this is a portfolio project, not a commercial service.",
      },
    ],
  },
  cta: {
    title: "Your next reward is being prepared at the counter.",
    body: "Create your programme in five minutes, or jump straight into the demo and stamp a visit to see the card react.",
    signup: "Create my programme",
    demo: "Try the demo",
    demoPending: "Opening…",
  },
  footer: {
    about: "The loyalty card for neighbourhood businesses in Morocco. Every visit earns a reward — and your counter finally knows who comes back.",
    productTitle: "Product",
    product: {
      how: "How it works",
      features: "Features",
      tour: "Guided tour",
      calculator: "Calculator",
      pricing: "Pricing",
      merchantSpace: "Merchant space",
      signup: "Create my programme",
    },
    infoTitle: "Information",
    info: {
      conditions: "Terms of use",
      privacy: "Privacy & data",
      notice: "Legal notice",
      joinExample: "Sample customer page",
    },
    copyright: "© 2026 Jaiza. All rights reserved.",
    disclaimer:
      "Portfolio project — demonstration. Payments, emails and Google Wallet are simulated or disabled; no credit card is required.",
  },
  demoRewards: [
    { title: "Free coffee", description: "An espresso or a long coffee, on us." },
    { title: "Homemade pastry", description: "A pain au chocolat or a corne de gazelle." },
    { title: "Weekend brunch", description: "Full set menu, fresh juice included." },
  ],
};
