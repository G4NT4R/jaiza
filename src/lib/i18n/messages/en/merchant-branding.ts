import type { MerchantBrandingMessages } from "../fr/merchant-branding";

export const merchantBranding: MerchantBrandingMessages = {
  metaTitle: "Card identity",
  eyebrow: "The programme",
  title: "Card identity",
  description:
    "The card looks like your business, not a piece of software. Colour, logo, tagline: every setting shows live in the preview and on your customers' cards.",
  color: {
    heading: "Card colour",
    description: "The card background, with text that is always white.",
    presetNames: {
      "#0D5C4B": "Mint zellige",
      "#5B2A56": "Aubergine",
      "#1E3A5F": "Midnight blue",
      "#7A2E2E": "Brick",
      "#2F4858": "Slate",
    },
    colorAria: (name: string) => `Colour ${name}`,
    customAria: "Choose a custom colour",
    customLabel: "Custom colour",
    hexLabel: "Hex code",
    contrastOk: (ratio: string) => `Contrast ${ratio}:1 — readable`,
    contrastLow: (ratio: string) =>
      `Contrast ${ratio}:1 with white: too low (4.5:1 minimum). Choose a darker shade.`,
    invalidHex: "Enter a valid hexadecimal colour, e.g. #0D5C4B.",
  },
  logo: {
    heading: "Logo",
    hint: "PNG, JPEG or WebP, 200 KB maximum. Without a logo, the business initials are displayed.",
    previewAlt: "Logo preview",
    change: "Change logo",
    upload: "Upload a logo",
    remove: "Remove",
    errors: {
      format: "Unsupported format: use PNG, JPEG or WebP.",
      tooHeavy: (kb: number) => `Logo too large (${kb} KB). 200 KB maximum.`,
      read: "Could not read this file. Please try again.",
    },
  },
  tagline: {
    heading: "Welcome tagline",
    hint: "One line under the business name, on the card. Optional.",
    placeholder: "The café that knows you.",
    suggestions: [
      "The café that knows you.",
      "Your favourite break, just around the corner.",
      "Good products, close to home.",
    ],
  },
  submit: {
    pending: "Saving…",
    save: "Save identity",
    note: "Visible immediately on cards and the sign-up page.",
  },
  preview: {
    eyebrow: "Live preview",
    note: "The rewards shown are those of your active programme. The Jaiza brand stays in the card footer on every plan, including Pro.",
  },
};
