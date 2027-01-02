import type { MerchantActivityMessages } from "../fr/merchant-activity";

export const merchantActivity: MerchantActivityMessages = {
  meta: {
    title: "Activity log",
  },
  header: {
    eyebrow: "Traceability",
    title: "Activity log",
    description: "Every team action across your locations, timestamped and signed.",
  },
  filters: {
    label: "Filter by location",
    all: "All locations",
    apply: "Show",
  },
  table: {
    actor: "Member",
    action: "Action",
    location: "Location",
    date: "Date",
    details: "Details",
  },
  emptyTitle: "No activity yet",
  emptyBody: "Creations, edits, deletions and checkout operations will appear here.",
  merchantWide: "Whole business",
  count: (n: number) => `${n} event${n > 1 ? "s" : ""}`,
  note: "The log keeps the latest 200 actions of your business.",
};

