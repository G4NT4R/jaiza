import type { CashierMessages } from "../fr/cashier";

export const cashier: CashierMessages = {
  meta: {
    title: "Cashier space",
    claimTitle: "Activate a cashier",
  },
  denied: {
    badge: "Cashier space",
    title: "This device is not connected.",
    ownerBody:
      "This device is not activated as a cashier. As the owner, you can scan from your own workspace.",
    guestBody:
      "To use this device at the counter, open the one-time access link provided by the business owner. It is in their “Cashiers” workspace.",
    ownerScan: "Scan from my owner workspace",
    ownerManage: "Manage cashiers",
    ownerLogin: "I am the business owner",
    discover: "Discover Jaiza",
  },
  page: {
    roleLabel: "Cashier",
    mobileTitle: (deviceName) => `Counter · ${deviceName}`,
    eyebrow: "Counter",
    title: "Record a visit",
    body:
      "Scan the customer's card or enter their code, then add their visit or redeem their reward. Everything else in Jaiza stays out of this device's reach.",
    footerBefore: "Limited cashier access · ",
    footerAfter: " · Powered by ",
  },
  logout: {
    confirm:
      "Sign out of this device? The owner will need to provide a new link to use it again.",
    button: "Sign out",
    pending: "Signing out…",
    error: "Sign-out failed. Try again.",
  },
  claim: {
    badge: "Cashier space",
    eyebrow: "Counter invitation",
    title: (deviceName) => `Hello, ${deviceName}.`,
    bodyBefore:
      "Activate this device to record visits and hand out the rewards of customers of ",
    bodyAfter: ".",
    permission:
      "Counter-only access: look up a card, add a visit, redeem a reward. No statistics, no customer list, no settings.",
    validity: "This link is valid for 15 minutes and works only once.",
    invalidTitle: "This link is no longer valid.",
    invalidBody:
      "It has expired, has already been used, or the device has been revoked. Ask the business owner to generate a new link from their “Cashiers” workspace.",
    backHome: "Back to home",
    footerBefore: "Powered by ",
    footerAfter: " — portfolio demo, no real data required.",
    fallbackExpired: "This link is no longer valid. Ask the owner for a new link.",
    fallbackNetwork: "Connection failed. Check the network and try again.",
    activate: (deviceName) => `Activate “${deviceName}”`,
    activating: "Activating…",
    noteDevice:
      "This device keeps scanner access until the owner revokes it.",
    notePassword:
      "No password needed: this one-time link acts as the invitation.",
  },
  terminal: {
    day: {
      aria: "Today's counter",
      visits: "Visits today",
      rewards: "Rewards today",
    },
    lookup: {
      shortCode: "Enter the code printed on the card (e.g. C-7K2M9Q).",
      sessionExpired: "Your session has expired. Sign in again to continue.",
      fallback: "Could not look up this card.",
      scanned: (code) => `Card ${code} scanned.`,
      multiple: (count) => `${count} cards match this short code. Choose the right one.`,
      matchesTitle: "Matching cards",
      network: "A connection is required to look up a card. Check the network and try again.",
    },
    camera: {
      unsupported:
        "This browser does not give access to the camera (HTTPS or localhost is required). Enter the code manually.",
      notCard: "This QR code is not a Jaiza card. Ask the customer to open their card.",
      denied:
        "Camera access was denied. Allow it in the browser settings, or enter the code manually.",
      notFound: "No camera found on this device. Enter the code manually.",
      openFailed: "Could not open the camera. Enter the code manually.",
    },
    sync: {
      expired: "Session expired: cannot sync. Sign in again.",
      failed: "Sync failed. A new attempt will be made when the network returns.",
      partial: (synced, rejected, reason) =>
        `${synced} operation${synced > 1 ? "s" : ""} synced. ${rejected} rejected: ${reason}`,
      done: (synced) =>
        `${synced} offline visit${synced > 1 ? "s" : ""} synced. Cards are up to date.`,
      rejected: "Pending operations were rejected.",
      unknownCard: "card not found",
      offline: "Still offline: visits stay queued on this device.",
    },
    credit: {
      failed: "The visit could not be recorded.",
      duplicate: (code) =>
        `This visit had already been counted for ${code}. Nothing was added twice.`,
      success: (amount, unit, code, balance, balanceUnit) =>
        `+${amount} ${unit} for ${code} · new balance: ${balance} ${balanceUnit}.`,
      offline: (code) =>
        `Offline: the visit for ${code} is queued. It will sync automatically, with no double counting.`,
    },
    redeem: {
      offline:
        "Redeeming a reward needs the network to check the balance. Try again when the connection returns.",
      failed: "The reward could not be redeemed.",
      success: (title, code, cost, unit, balance) =>
        `“${title}” redeemed for ${code} (−${cost} ${unit}). New balance: ${balance}.`,
      network:
        "Connection lost during redemption. Check the customer's balance before trying again.",
    },
    undo: {
      lastStamp: (code) => `Last stamp · ${code}`,
      button: (seconds) => `Undo last stamp (${seconds}s)`,
      pending: "Undoing…",
      success: (code, amount, unit, balance, balanceUnit) =>
        `Last stamp undone for ${code} (−${amount} ${unit}) · new balance: ${balance} ${balanceUnit}.`,
      alreadyUndone: (code) => `This stamp had already been undone for ${code}.`,
      failed: "Could not undo this stamp.",
      expired: "The 30-second window has passed: this stamp can no longer be undone.",
      unavailable:
        "This stamp can no longer be undone: a more recent operation exists on this card.",
      network: "A connection is required to undo a stamp. Check the network and try again.",
    },
    status: {
      online: "Online",
      offline: "Offline",
      visitStamps: (amount, unit) => `1 visit = +${amount} ${unit}`,
      visitPoints: (amount) => `1 visit = +${amount} points`,
      happyHour: "Happy hour ×2",
      queued: (count) => `${count} awaiting sync`,
    },
    scanner: {
      eyebrow: "Counter",
      title: "Scan or enter a code",
      body: "Point at the QR shown on the customer's card, or type the code printed below it.",
      videoAria: "Camera preview for scanning the QR code",
      starting: "Opening the camera…",
      placeQr: "Place the QR inside the frame",
      unavailable: "Camera unavailable",
      ready: "Ready to scan",
      cameraHint:
        "Allow the camera to read the card QR code, or use the code below.",
      stopCamera: "Stop the camera",
      retryCamera: "Try the camera again",
      startCamera: "Turn on the camera",
      divider: "or enter the code",
      codeLabel: "Customer code",
      search: "Search",
      hint: "The code is printed under the card's QR (e.g. C-7K2M9Q). A short code (e.g. 2M9Q) is enough — press Enter to search.",
      usbToggle: "USB scanner",
      usbReady: "Scanner ready: scan the code and the lookup starts automatically.",
    },
    feedback: {
      title: "Counter feedback",
      hint: "Confirms visits, undos and errors on this device.",
      sound: "Sound",
      haptic: "Vibration",
    },
    queue: {
      title: (count) => `${count} visit${count > 1 ? "s" : ""} waiting`,
      body: () =>
        `Saved offline on this device. Syncing is safe: every operation carries a unique reference.`,
      syncing: "Syncing…",
      sync: "Sync now",
      offline: "Offline",
    },
    client: {
      rewardReady: "Reward ready",
      visits: (count) => `${count} visit${count > 1 ? "s" : ""}`,
      lastVisit: (relative) => `Last visit ${relative}`,
      firstVisit: "First visit coming up",
      overflow: (amount, unit) =>
        `+${amount} ${unit} beyond the card: progress continues towards the next tiers.`,
      available: (title, cost, unit) => `“${title}” is available (${cost} ${unit}).`,
      remainingBefore: "Still ",
      remainingAfter: (unit, title) => ` ${unit} before “${title}”.`,
      noRewards: "No active rewards at the moment.",
      redeemTitle: "Redeem a reward",
      redeemEmpty: "Add a reward from “Rewards” to be able to redeem it.",
      rewardAvailable: " · available",
      rewardMissing: (missing, unit) => ` · still ${missing} ${unit}`,
      redeemButton: "Redeem",
      creditPending: "Saving…",
      creditStamps: (amount, unit) => `Add +${amount} ${unit}`,
      creditPoints: (amount) => `Add +${amount} points`,
      creditNoteOnline:
        "The visit is recorded immediately. Use only once per visit.",
      creditNoteOffline:
        "Offline: the visit will be queued and synced automatically.",
      joined: (date) => `Joined on ${date}`,
      newCard: "New card",
    },
    empty: {
      title: "The customer's card, in one move.",
      body:
        "Scan the QR or enter the code: the balance appears, and you add the visit or redeem the reward straight away.",
      step1: "The customer opens their card on their phone and shows you their QR.",
      step2: "You scan it (or type the C-XXXXXX code) and check their balance.",
      step3Stamps: (amount, unit) => `You add +${amount} ${unit} for the visit.`,
      step3Points: (amount) => `You add +${amount} points for the visit.`,
      step4: "If a reward is ready, redeem it: the balance updates.",
      offlineNote:
        "No network? The stamp is queued on this device and synced later.",
    },
  },
};
