export type Tier = "FREE" | "PLUS" | "SEASON_PASS";

export type SubscriptionSnapshot = {
  tier: string;
  status: string;
  currentPeriodEnd: Date | null;
};

/**
 * Resolves the active entitlement tier from a subscription record.
 * Canceled, expired, or unknown statuses always fall back to FREE.
 */
export function resolveActiveTier(
  sub: SubscriptionSnapshot | null | undefined,
  nowMs = Date.now(),
): Tier {
  if (!sub || sub.tier === "FREE") return "FREE";
  if (sub.status !== "ACTIVE" && sub.status !== "PAST_DUE") return "FREE";
  if (sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() < nowMs) {
    return "FREE";
  }
  if (sub.tier === "PLUS" || sub.tier === "SEASON_PASS") {
    return sub.tier;
  }
  return "FREE";
}
