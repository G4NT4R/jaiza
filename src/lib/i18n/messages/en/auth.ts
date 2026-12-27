import type { AuthMessages } from "../fr/auth";

export const auth: AuthMessages = {
  meta: {
    login: {
      title: "Sign in",
      description: "Sign in to your Jaiza merchant workspace.",
    },
    signup: {
      title: "Create my programme",
      description:
        "Create your Jaiza loyalty programme in five minutes. Free up to 30 customers.",
    },
    forgot: {
      title: "Forgot password",
      description: "Get a link to reset your Jaiza password.",
    },
    reset: {
      title: "New password",
      description: "Choose a new password for your Jaiza account.",
    },
  },
  layout: {
    brandTitleBefore: "Every visit earns its ",
    brandTitleHighlight: "reward.",
    brandBody:
      "Your loyalty card fits in your customers' phones. One QR at the counter, one stamp per visit, and a reward that makes them want to come back.",
    card: {
      initials: "CZ",
      merchant: "Café Zellige",
      meta: "Casablanca · 8 stamps",
      progress: "5 stamps out of 8 — only 3 to go before the free coffee.",
    },
    note: "Portfolio project · demonstration. Payments and emails simulated.",
    backHome: "Back to home",
    footer: {
      conditions: "Terms",
      privacy: "Privacy",
      notice: "Legal notice",
    },
  },
  password: {
    label: "Password",
    show: "Show password",
    hide: "Hide password",
  },
  login: {
    eyebrow: "Merchant workspace",
    title: "Good to see you again.",
    body: "Sign in to find your customers, rewards and scanner.",
    demoMissingBefore: "The demo account is not initialised yet. Run ",
    demoMissingAfter: " then try again.",
    demo: "Try the demo without an account",
    demoPending: "Opening the demo…",
    divider: "or with your email",
    emailLabel: "Email",
    emailPlaceholder: "you@your-business.ma",
    forgot: "Forgot password?",
    submit: "Sign in",
    pending: "Signing in…",
    noProgram: "No programme yet?",
    createProgram: "Create my programme",
    demoBoxPrefix: "Demo: ",
  },
  signup: {
    eyebrow: "New programme",
    title: "Open your counter to loyalty.",
    body:
      "Free up to 30 customers. No credit card, no commitment. You set everything up in the next step.",
    nameLabel: "Your name",
    namePlaceholder: "Yassine El Amrani",
    emailLabel: "Work email",
    emailPlaceholder: "you@your-business.ma",
    passwordHint: "At least 8 characters, including one letter and one number.",
    submit: "Create my account",
    pending: "Creating the account…",
    legalBefore: "By creating an account, you accept the ",
    legalTerms: "terms of use",
    legalMiddle: " and the ",
    legalPrivacy: "privacy policy",
    legalAfter: ".",
    already: "Already have an account?",
    login: "Sign in",
  },
  forgot: {
    title: "Forgot password?",
    body: "Enter your email: we'll send you a link to choose a new password.",
    openReset: "Open the reset link",
    emailLabel: "Email",
    emailPlaceholder: "you@your-business.ma",
    submit: "Send the link",
    pending: "Sending…",
    back: "Back to sign in",
  },
  reset: {
    title: "New password",
    body: "Choose a strong password. Your other devices will be signed out.",
    passwordHint: "At least 8 characters, including one letter and one number.",
    confirmLabel: "Confirm password",
    submit: "Change my password",
    pending: "Saving…",
    requestNew: "Request a new link",
  },
};
