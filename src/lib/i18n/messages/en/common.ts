import type { CommonMessages } from "../fr/common";

export const common: CommonMessages = {
  skipToContent: "Skip to main content",
  backHome: "Back to home",
  login: "Sign in",
  signup: "Create my programme",
  logout: "Sign out",
  language: {
    label: "Display language",
    pickerLabel: "Interface language",
    title: "Language",
    description: "Choose the interface language: French, Arabic or English.",
    note: "Your choice is stored in a cookie on this device and applies to every Jaiza page.",
  },
  theme: {
    label: "Display theme",
    title: "Theme",
    light: "Light",
    dark: "Dark",
    system: "System",
  },
  actions: {
    copy: "Copy",
    copied: "Copied!",
    printPoster: "Print the poster",
  },
  autoRefresh: {
    label: "Updates automatically",
    title: (seconds: number) => `Auto-refresh every ${seconds} seconds`,
  },
  tiers: {
    bronze: "Bronze",
    silver: "Silver",
    gold: "Gold",
  },
};
