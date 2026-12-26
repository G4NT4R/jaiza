import type { MerchantScanMessages } from "../fr/merchant-scan";

export const merchantScan: MerchantScanMessages = {
  meta: {
    title: "Scan a card",
  },
  eyebrow: "Counter",
  title: "Scan a card",
  description:
    "One simple step between a customer and their reward: scan the QR code on their card or enter their code, then add the visit.",
  note: {
    lead: "Good to know:",
    beforeCode: "the camera works over HTTPS or on",
    afterCode:
      ". On a device without a camera (or on plain HTTP), code entry is still available. If the network goes down, visits credited offline are queued and synced automatically once you're back online — never counted twice.",
  },
};
