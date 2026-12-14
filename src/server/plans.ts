import { prisma } from "@/lib/db";

export type Tier = "FREE" | "PLUS" | "SEASON_PASS";

/** Free vs Plus entitlements (PLAN §10). One place so every feature agrees. */
export const LIMITS = {
  FREE: {
    listColleges: 8,
    essayFeedbackPerMonth: 1,
    satQuestionsPerDay: 20,
    practiceTests: 1,
    calMessagesPerDay: 5,
  },
  PLUS: {
    listColleges: Infinity,
    essayFeedbackPerMonth: 30,
    satQuestionsPerDay: Infinity,
    practiceTests: Infinity,
    calMessagesPerDay: 60,
  },
} as const;

export function limitsFor(tier: Tier) {
  return tier === "FREE" ? LIMITS.FREE : LIMITS.PLUS;
}

/** A subscription only counts while active and not past its period end. */
export async function getTier(userId: string): Promise<Tier> {
  const sub = await prisma.subscription.findUnique({ where: { userId } });
  if (!sub || sub.tier === "FREE") return "FREE";
  if (sub.status !== "ACTIVE" && sub.status !== "PAST_DUE") return "FREE";
  if (sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() < Date.now()) return "FREE";
  return sub.tier as Tier;
}

export function monthKey(d = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
export function dayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}
