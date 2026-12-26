import type { MerchantRewardsMessages } from "../fr/merchant-rewards";

export const merchantRewards: MerchantRewardsMessages = {
  meta: {
    title: "Rewards",
  },
  eyebrow: "The programme",
  title: "Rewards",
  description: (unit) =>
    `The milestones your customers can reach with their ${unit}. Add, adjust or pause them: your customers' card updates within seconds.`,
  summary: (active, total) =>
    `active reward${active === 1 ? "" : "s"} out of ${total}. Changes apply to cards immediately.`,
  add: "Add a reward",
  addFirst: "Add a first reward",
  empty: {
    title: "No rewards yet.",
    description:
      "A loyalty card without a reward is a notebook without a promise. Add a first milestone — a free coffee, an alteration, a discount — and your customers will know why they come back.",
  },
  badge: {
    active: "Active",
    paused: "Paused",
  },
  actions: {
    edit: "Edit",
    pause: "Pause",
    reactivate: "Reactivate",
    delete: "Delete",
  },
  confirmDelete: (title) =>
    `Permanently delete "${title}"? The history of rewards already redeemed is kept.`,
  deleteAria: (title) => `Delete ${title}`,
  affordable: (count) =>
    count === 1
      ? "1 customer already has enough balance to claim it."
      : `${count} customers already have enough balance to claim it.`,
  noAffordable: "No customer has reached this milestone yet.",
  tip: 'Tip: the cost of the first reward is also the target shown on the card ("3 stamps left before Free coffee"). Keep your milestones in ascending order for a clear read.',
  form: {
    editEyebrow: "Edit",
    newEyebrow: "New",
    editTitle: "Edit reward",
    newTitle: "Add a reward",
    closeLabel: "Close form",
    titleLabel: "Reward name",
    titlePlaceholder: "e.g. Free coffee",
    titleHint: "What the customer sees on their card and at the counter.",
    costLabel: "Cost",
    descriptionLabel: "Description",
    optional: "(optional)",
    descriptionPlaceholder: "e.g. An espresso or a lungo, your choice.",
    activeAria: "Active reward",
    activeLabel: "Active reward",
    activeDescription: "Visible on cards and offered at the counter.",
    pausedDescription: "Paused: hidden from cards, history is kept.",
    saving: "Saving…",
    saveEdit: "Save changes",
    saveNew: "Add reward",
    cancel: "Cancel",
    savedFallback: "Reward saved.",
  },
};
