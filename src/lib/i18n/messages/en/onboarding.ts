import type { OnboardingMessages } from "../fr/onboarding";

export const onboarding: OnboardingMessages = {
  meta: {
    title: "Set up my programme",
  },
  page: {
    signedInAs: "Signed in as",
  },
  defaults: {
    locationName: "Main counter",
    rewardTitle: "Free drink",
  },
  form: {
    eyebrow: (firstName) => `Welcome ${firstName}`,
    title: "Let's set up your loyalty programme.",
    body:
      "Three minutes is enough. You can change everything later from your workspace: rewards, pace, card colour.",
    store: {
      title: "Your business",
      nameLabel: "Business name",
      namePlaceholder: "e.g. Café Zellige",
      nameHint: "This is the name your customers will see on their card.",
      categoryLabel: "Category",
      cityLabel: "City",
      locationLabel: "Point of sale name",
      locationPlaceholder: "e.g. Café Zellige — Gauthier",
      locationHint: "Useful if you have several counters. Only one is offered in the demo.",
    },
    program: {
      title: "Your programme",
      modeLabel: "Loyalty mode",
      stampsTitle: "Stamps",
      stampsBody: "One stamp per visit, an 8-slot card. Simple and visual.",
      pointsTitle: "Points",
      pointsBody: "Any number of points per visit (e.g. 10 points), rewards at 100, 250…",
      creditStampsLabel: "Stamps per visit",
      creditPointsLabel: "Points per visit",
      creditStampsHint: "1 is the most common.",
      creditPointsHint: "e.g. 10 points per visit.",
      stampGoalLabel: "Slots on the card",
      casesOption: (count) => `${count} slots`,
      stampGoalHint: "The number of stamps drawn on the card.",
      rewardTitleLabel: "First reward",
      rewardTitlePlaceholder: "e.g. Free coffee",
      rewardCostLabel: "Reward cost",
      rewardCostStamps: "stamps",
      rewardCostPoints: "points",
      rewardCostHint: "You can add more tiers later.",
    },
    card: {
      title: "Your card",
      colorLabel: "Card colour",
      presetAria: (name) => `${name} colour`,
      customColorAria: "Custom colour",
      contrastError:
        "This shade lacks contrast with white text. Choose a darker colour.",
      colorHint:
        "Card text stays white: the colour must be dark enough (contrast 4.5:1).",
      taglineLabel: "Welcome line",
      optional: "(optional)",
      taglinePlaceholder: "The café that knows you.",
      taglineSuggestions: [
        "The café that knows you.",
        "Your favourite break, just around the corner.",
        "Good products, close to home.",
      ],
    },
    submitPending: "Creating the programme…",
    submit: "Create my programme",
    note: "Free up to 30 customers. No credit card required.",
  },
  preview: {
    eyebrow: "Live preview",
    merchantFallback: "Your business",
    rewardFallback: "Your reward",
    listTitle: "What your customers will see",
    itemCard: "A web card in their name, to bookmark — with no app to install.",
    itemQrStamps: "A personal QR code to show at the counter to add a stamp.",
    itemQrPoints: "A personal QR code to show at the counter to add points.",
    itemProgress: (rewardTitle) => `Progress towards “${rewardTitle}” visible on every visit.`,
  },
};
