import type { MerchantQrMessages } from "../fr/merchant-qr";

export const merchantQr: MerchantQrMessages = {
  metaTitle: "QR & poster",
  eyebrow: "The programme",
  title: "QR & poster",
  description:
    "Print the poster and place it on the counter: customers scan it, get their card in ten seconds, and every visit counts.",
  downloadQr: "Download QR (PNG)",
  link: {
    eyebrow: "Sign-up link",
    title: "The link behind the QR",
    description:
      "You can also share it on WhatsApp, Instagram or your storefront. It opens your sign-up page.",
    openClientPage: "Open customer page",
    copyShareMessage: "Copy share message",
    shareMessage: (name: string, url: string) =>
      `Join the loyalty programme of ${name}: ${url}`,
  },
  tips: {
    heading: "Putting the poster on the counter",
    print: "Print in A4 portrait (the poster next to it is already formatted). Ideally in colour.",
    place: "Place it at phone height, near the till or on the card stand.",
    test: "Test the QR code with your own phone before displaying it.",
    freeLimit: (name: string, limit: number) =>
      `Free plan: ${name} can welcome up to ${limit} clients. Beyond that, new sign-ups are paused until you upgrade to Pro.`,
  },
  poster: {
    programLabel: "Loyalty programme",
    headlineLine1: "Scan,",
    headlineLine2: "it's",
    headlineAccent: "on us.",
    taglineFallback: "Your loyalty card, right on your phone.",
    qrAria: (name: string) => `QR code to join the loyalty programme of ${name}`,
    step1: "Scan this QR code with your phone's camera.",
    step2Stamps: (count: string, unit: string) =>
      `Get your card: ${count} ${unit} with every visit.`,
    step2Points: (count: string, unit: string) =>
      `Get your card: ${count} ${unit} with every visit.`,
    step3Reward: (title: string, cost: string, unit: string) =>
      `Collect and enjoy “${title}” from ${cost} ${unit}.`,
    step3Generic: "Collect and enjoy the programme's rewards.",
    noApp: (city: string) => `No app to install · ${city}`,
    poweredBy: "Powered by",
  },
};
