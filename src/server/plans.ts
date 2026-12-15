import { prisma } from "@/lib/db";
import { resolveActiveTier, type Tier } from "@/lib/tier";

export { resolveActiveTier, type Tier };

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
  return resolveActiveTier(sub);
}

export function monthKey(d = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
export function dayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}
