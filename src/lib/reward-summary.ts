/**
 * Reward progress helpers. Pure functions shared by server logic and UI.
 * Rewards are expected to be "active" already; the summary sorts them by cost.
 */

export type RewardView = {
  id: string;
  title: string;
  description: string | null;
  cost: number;
};

export type RewardSummary = {
  /** Active rewards, cheapest first. */
  active: RewardView[];
  /** Active rewards the current balance can already claim. */
  affordable: RewardView[];
  ready: boolean;
  /** The reward to show on the card: cheapest claimable one, else cheapest overall. */
  featured: RewardView | null;
  /** Units still missing for the featured reward (0 when ready or no reward). */
  remaining: number;
};

export function summarizeRewards(balance: number, activeRewards: RewardView[]): RewardSummary {
  const active = [...activeRewards].sort((a, b) => a.cost - b.cost || a.title.localeCompare(b.title));
  const affordable = active.filter((r) => r.cost <= balance);
  const ready = affordable.length > 0;
  const featured = ready ? affordable[0] : (active[0] ?? null);
  const remaining = featured && !ready ? featured.cost - balance : 0;
  return { active, affordable, ready, featured, remaining };
}
