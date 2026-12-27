import type { PwaMessages } from "../fr/pwa";

export const pwa: PwaMessages = {
  install: {
    region: "Install the app",
    title: "Install Jaiza",
    body: "Add your card to your home screen to open it in one tap, even offline.",
    action: "Install",
    dismiss: "Later",
    close: "Close install prompt",
  },
  update: {
    region: "App update",
    title: "Update available",
    body: "A new version of Jaiza is ready.",
    action: "Update",
    close: "Close",
  },
  offline: {
    metaTitle: "Offline",
    eyebrow: "Offline",
    title: "You're offline.",
    body: "This page isn't saved on this device yet. Go back online to view it.",
    cardHint: "A card you've already opened stays available offline.",
    retry: "Try again",
    home: "Back to home",
  },
};
