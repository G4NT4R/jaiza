import type { LegalMessages } from "../fr/legal";

export const legal: LegalMessages = {
  shell: {
    home: "Home",
    footer: "© 2026 Jaiza — portfolio project, demonstration.",
    navLabel: "Legal documents",
    conditions: "Terms of use",
    privacy: "Privacy",
    notice: "Legal notice",
  },
  article: {
    updated: (date) => `Last updated: ${date}`,
    updatedDate: "20 December 2026",
  },
  conditions: {
    meta: {
      title: "Terms of use",
      description:
        "The terms of use of Jaiza, a loyalty card platform for neighbourhood businesses.",
    },
    title: "Terms of use",
    intro:
      "These terms govern the use of Jaiza, a service that lets neighbourhood businesses create and run a loyalty programme on their customers' phones. By creating an account, you accept them.",
    callout:
      "Jaiza is a portfolio project in demonstration mode. Payments, emails and notifications are simulated or disabled; no real money is collected. These terms describe the intended operation of the service.",
    sections: [
      {
        heading: "1. Purpose of the service",
        blocks: [
          {
            p: "Jaiza provides the merchant with a workspace to configure a loyalty programme (stamps or points), publish a sign-up page accessible by QR code, view their customers' cards and record visits and rewards.",
          },
          {
            p: "The end customer gets a dematerialised card, accessible from a browser, with no app installation.",
          },
        ],
      },
      {
        heading: "2. Merchant account",
        blocks: [
          {
            ul: [
              "You must provide accurate information when creating your account.",
              "Your credentials are personal. Any action taken from your account or from a cashier device activated with your agreement is attributed to you.",
              "You can revoke a cashier's access at any time from your workspace.",
              "You must be at least 18 years old and acting on behalf of a business.",
            ],
          },
        ],
      },
      {
        heading: "3. Loyalty programme and relationship with your customers",
        blocks: [
          {
            p: "The loyalty programme is operated by you, in your name. You are responsible for its content (rewards, conditions for earning them, availability), its lawfulness and the actual delivery of the rewards advertised.",
          },
          {
            p: "You agree not to use Jaiza for a misleading programme, an unauthorised lottery or an unlawful activity. Rewards cannot constitute a means of payment.",
          },
        ],
      },
      {
        heading: "4. Plans and pricing",
        blocks: [
          {
            ul: [
              "**Free plan**: 0 MAD, up to 30 active customers per point of sale, all essential features (card, QR, rewards, scanner, cashiers, dashboard, export without personal data).",
              "**Jaiza Pro**: 249 MAD per month or 2,490 MAD per year (two months free), unlimited customers and unlimited cashiers. In the demonstration, subscribing is simulated and no real payment is requested.",
              "Prices may change; current subscriptions keep their price until the end of the paid period.",
            ],
          },
        ],
      },
      {
        heading: "5. Limits and availability",
        blocks: [
          {
            p: "The service is provided “as is”. We make our best efforts to ensure its availability, with no guarantee of uninterrupted operation. In the demonstration version, data may be reset at any time.",
          },
          {
            p: "If you reach the 30-customer limit of the free plan, new cards are suspended until you subscribe to Jaiza Pro or delete cards. Existing cards continue to work.",
          },
        ],
      },
      {
        heading: "6. Personal data",
        blocks: [
          {
            p: "The processing of data (merchant, customers and consents) is described in the [privacy policy](/confidentialite), which forms an integral part of these terms.",
          },
        ],
      },
      {
        heading: "7. Termination",
        blocks: [
          {
            ul: [
              "You may stop using the service at any time.",
              "In the event of a serious breach or fraudulent use, account access may be suspended.",
              "You remain responsible for rewards already promised to your customers and valid at the time of termination.",
            ],
          },
        ],
      },
      {
        heading: "8. Liability",
        blocks: [
          {
            p: "Jaiza cannot be held liable for indirect damages, nor for data loss resulting from use contrary to these terms or from a reset as part of the demonstration.",
          },
        ],
      },
      {
        heading: "9. Governing law",
        blocks: [
          {
            p: "These terms are governed by Moroccan law, in particular Law No. 09-08 on the protection of individuals with regard to the processing of personal data. In the event of a dispute, the competent courts of Casablanca shall have jurisdiction.",
          },
        ],
      },
    ],
  },
  privacy: {
    meta: {
      title: "Privacy policy",
      description:
        "How Jaiza processes and protects the data of merchants and loyalty programme customers.",
    },
    title: "Privacy policy",
    intro:
      "Trust between a business and its customers is the raw material of a loyalty programme. This page explains what data Jaiza processes, why, for how long and with what protections.",
    callout:
      "This policy describes the intended operation of Jaiza. As part of the portfolio demonstration, data is stored in a local SQLite/libSQL database and no data is transmitted to third parties.",
    sections: [
      {
        heading: "1. Responsibilities",
        blocks: [
          {
            ul: [
              "**The merchant** (business operator) determines the purposes of the loyalty programme, the rewards and the use of customer data. They act as data controller for their programme.",
              "**Jaiza** provides the technical platform and processes data on behalf of the merchant, under Moroccan Law No. 09-08 and, where European regulations apply, the GDPR.",
            ],
          },
        ],
      },
      {
        heading: "2. Data processed",
        blocks: [
          { p: "For the merchant account:" },
          {
            ul: [
              "name, email address, password stored only as a hash (scrypt);",
              "business information: name, category, city, card identity;",
              "sessions and cashier device tokens, stored as SHA-256 hashes;",
              "loyalty operations: visits, stamps or points, rewards redeemed, adjustments and their reason.",
            ],
          },
          { p: "For programme customers:" },
          {
            ul: [
              "card code and balance (stamps or points), number of visits, sign-up date and last visit date;",
              "email _optional_: kept in two forms only — an HMAC fingerprint (to find a card without storing the address) and an AES-256-GCM ciphertext. The plain address is never stored or displayed in the merchant workspace;",
              "timestamped consents: accepted terms version, version of this policy, choice regarding commercial offers.",
            ],
          },
          {
            p: "Jaiza does not collect or resell browsing data for advertising purposes and integrates no third-party trackers.",
          },
        ],
      },
      {
        heading: "3. Purposes and legal bases",
        blocks: [
          {
            ul: [
              "**Providing the loyalty programme** (card, balance, rewards): performance of the contractual relationship with the customer and the merchant.",
              "**Finding a lost card or changing phone**: customer consent, given by providing their email.",
              "**Commercial messages from the merchant**: specific and separate consent, which can be withdrawn at any time. No real email is sent in the demonstration.",
              "**Security and abuse prevention**: legitimate interest of the merchant and Jaiza (sessions, device tokens, unique reference against double counting).",
            ],
          },
        ],
      },
      {
        heading: "4. Retention periods",
        blocks: [
          {
            ul: [
              "Merchant account data: for the duration of use of the service.",
              "Customer cards and visit history: for the duration of the programme, then deletion or anonymisation at the merchant's request.",
              "Sessions: 30 days from sign-in. Password reset tokens: 30 minutes.",
              "Cashier activation link: 15 minutes, single use. Device tokens: until revoked.",
              "Demonstration data: reset each time the reset command is run.",
            ],
          },
        ],
      },
      {
        heading: "5. Recipients",
        blocks: [
          {
            p: "Customer data is accessible only to the merchant (as code, balance and history, without plain email) and to the cashiers they have authorised, limited to counter operations. No data is sold or transferred to third parties.",
          },
          {
            p: "In a real deployment, hosting of the database (for example Turso) and of the application (for example Vercel) would involve technical subcontractors covered by appropriate contractual guarantees.",
          },
        ],
      },
      {
        heading: "6. Security",
        blocks: [
          {
            ul: [
              "Passwords hashed with scrypt and a random salt; constant-time comparison.",
              "Tokens (session, card, cashier) stored only as SHA-256 hashes and delivered via `httpOnly`, `SameSite=Lax`, `Secure` cookies in production.",
              "Customer emails encrypted with AES-256-GCM using a dedicated key, searched via a secret-keyed HMAC fingerprint.",
              "Unique reference per operation: the same visit cannot be counted twice, even when replayed offline.",
              "Rate limiting of sign-in attempts and expiry of reset links.",
            ],
          },
        ],
      },
      {
        heading: "7. Your rights",
        blocks: [
          {
            p: "Under Law No. 09-08, you have the right to access, rectify, object to and delete your data, as well as the right to withdraw your consent at any time.",
          },
          {
            ul: [
              "**Customer of a business**: contact the merchant first, as they manage your card and can delete or anonymise it.",
              "You may also contact the National Commission for the Control of Personal Data Protection (CNDP) in Morocco.",
            ],
          },
        ],
      },
      {
        heading: "8. Cookies",
        blocks: [
          {
            p: "Jaiza only uses strictly necessary cookies: a session cookie for the merchant workspace and, where applicable, a device cookie for the cashier terminal. No advertising cookie is set and no consent banner is therefore required.",
          },
        ],
      },
      {
        heading: "9. Minors",
        blocks: [
          {
            p: "The service is intended for adult merchants. Cards for minor customers must be created with the agreement of their legal representative.",
          },
        ],
      },
      {
        heading: "10. Changes",
        blocks: [
          {
            p: "Any substantial change to this policy will be the subject of a new version, whose date is shown at the top of the page. The version accepted by each customer is kept with their consent.",
          },
        ],
      },
    ],
  },
  notice: {
    meta: {
      title: "Legal notice",
      description: "Publisher, hosting and intellectual property of the Jaiza service.",
    },
    title: "Legal notice",
    intro:
      "Information about the publisher of the Jaiza site, its hosting and the rights applicable to its content.",
    sections: [
      {
        heading: "Publisher",
        blocks: [
          {
            p: "Jaiza is a portfolio project for demonstration purposes, designed and developed by a software engineering student (data and artificial intelligence). It is not a commercial company and offers no paid service.",
          },
          {
            ul: [
              "Contact: via the issues and tickets of the project's public repository.",
              "Publication director: the author of the project.",
            ],
          },
        ],
      },
      {
        heading: "Hosting",
        blocks: [
          {
            p: "The demonstration version may be hosted on a free cloud hosting platform (for example Vercel) with a hosted database (for example Turso). The local version works without any external service.",
          },
        ],
      },
      {
        heading: "Intellectual property",
        blocks: [
          {
            p: "The brand, the name “Jaiza”, the logo, the texts, the visuals and the code of this site are the property of their author. Any reproduction for commercial purposes without authorisation is prohibited. The open source libraries used remain subject to their respective licences.",
          },
        ],
      },
      {
        heading: "Demonstration data",
        blocks: [
          {
            p: "The businesses, customers, histories and rewards presented in the demonstration are fictitious and generated automatically. Any resemblance to real businesses or persons would be coincidental. Payments, emails and notifications are simulated or disabled.",
          },
        ],
      },
      {
        heading: "Links and third-party services",
        blocks: [
          {
            p: "The demonstration integrates no third-party advertising tracking service, no external QR code generator and no font hosted by a third party. The fonts used are loaded via the application framework's font optimisation component.",
          },
        ],
      },
      {
        heading: "Governing law",
        blocks: [
          {
            p: "This site is governed by Moroccan law. In the event of a difficulty, an amicable solution will be sought before any legal action.",
          },
        ],
      },
    ],
  },
};
