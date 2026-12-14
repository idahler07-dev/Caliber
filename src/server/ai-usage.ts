import { prisma } from "@/lib/db";
import {
  dailyPeriodKey,
  essayFeedbackPeriodKey,
  evaluateAiAllowance,
  monthlyPeriodKey,
  type AiAllowanceResult,
  type AiTaskKind,
  type PlanAccessTier,
} from "@/lib/ai/cost-guard";
import type { SubscriptionStatus, SubscriptionTier } from "@/generated/prisma/client";

export function resolveEffectivePlanTier(
  subscription?: {
    tier: SubscriptionTier;
    status: SubscriptionStatus;
  } | null,
): PlanAccessTier {
  if (
    subscription &&
    subscription.status === "ACTIVE" &&
    (subscription.tier === "PLUS" || subscription.tier === "SEASON_PASS")
  ) {
    return "PAID";
  }
  return "FREE";
}

function getBucketPeriodKey(task: AiTaskKind, now: Date): string {
  return task === "essay_feedback"
    ? essayFeedbackPeriodKey(now)
    : dailyPeriodKey(now);
}

export async function getEssayFeedbackAllowance(
  userId: string,
  now: Date = new Date(),
): Promise<AiAllowanceResult> {
  const monthKey = monthlyPeriodKey(now);
  const essayMonthKey = essayFeedbackPeriodKey(now);

  const [subscription, monthRows, essayRows] = await Promise.all([
    prisma.subscription.findUnique({
      where: { userId },
      select: { tier: true, status: true },
    }),
    prisma.calUsage.findMany({
      where: { userId, periodKey: monthKey },
      select: { costMicroUsd: true },
    }),
    prisma.calUsage.findMany({
      where: { userId, periodKey: essayMonthKey },
      select: { requestCount: true },
    }),
  ]);

  const tier = resolveEffectivePlanTier(subscription);
  const monthlyCostMicroUsdUsed = monthRows.reduce(
    (sum, r) => sum + r.costMicroUsd,
    0,
  );
  const essayMonthlyRequestsUsed = essayRows.reduce(
    (sum, r) => sum + r.requestCount,
    0,
  );

  return evaluateAiAllowance({
    tier,
    task: "essay_feedback",
    dailyRequestsUsed: 0,
    essayMonthlyRequestsUsed,
    monthlyCostMicroUsdUsed,
    now,
  });
}

export async function getCalDailyAllowance(
  userId: string,
  now: Date = new Date(),
): Promise<AiAllowanceResult> {
  const monthKey = monthlyPeriodKey(now);
  const dayKey = dailyPeriodKey(now);

  const [subscription, monthRows, dayRows] = await Promise.all([
    prisma.subscription.findUnique({
      where: { userId },
      select: { tier: true, status: true },
    }),
    prisma.calUsage.findMany({
      where: { userId, periodKey: monthKey },
      select: { costMicroUsd: true },
    }),
    prisma.calUsage.findMany({
      where: { userId, periodKey: dayKey },
      select: { requestCount: true },
    }),
  ]);

  const tier = resolveEffectivePlanTier(subscription);
  const monthlyCostMicroUsdUsed = monthRows.reduce(
    (sum, r) => sum + r.costMicroUsd,
    0,
  );
  const dailyRequestsUsed = dayRows.reduce((sum, r) => sum + r.requestCount, 0);

  return evaluateAiAllowance({
    tier,
    task: "cal_qa",
    dailyRequestsUsed,
    essayMonthlyRequestsUsed: 0,
    monthlyCostMicroUsdUsed,
    now,
  });
}

export type ReservedQuota =
  | {
      ok: true;
      tier: PlanAccessTier;
      bucketKey: string;
      monthKey: string;
      model: string;
      allowance: AiAllowanceResult;
    }
  | {
      ok: false;
      allowance: AiAllowanceResult;
    };

/**
 * Concurrency-safe reservation using a per-user Postgres transaction advisory
 * lock so parallel requests serialize cleanly without deadlocking against child
 * table foreign-key FOR KEY SHARE locks on User.
 */
export async function reserveAiQuota(
  userId: string,
  task: AiTaskKind,
  model: string,
  now: Date = new Date(),
): Promise<ReservedQuota> {
  const bucketKey = getBucketPeriodKey(task, now);
  const monthKey = monthlyPeriodKey(now);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`ai-quota:${userId}`}::text))`;

    const [subscription, monthRows, bucketRows] = await Promise.all([
      tx.subscription.findUnique({
        where: { userId },
        select: { tier: true, status: true },
      }),
      tx.calUsage.findMany({
        where: { userId, periodKey: monthKey },
        select: { costMicroUsd: true },
      }),
      tx.calUsage.findMany({
        where: { userId, periodKey: bucketKey },
        select: { requestCount: true },
      }),
    ]);

    const tier = resolveEffectivePlanTier(subscription);
    const monthlyCostMicroUsdUsed = monthRows.reduce(
      (sum, r) => sum + r.costMicroUsd,
      0,
    );
    const bucketUsed = bucketRows.reduce((sum, r) => sum + r.requestCount, 0);

    const allowance = evaluateAiAllowance({
      tier,
      task,
      dailyRequestsUsed: task === "essay_feedback" ? 0 : bucketUsed,
      essayMonthlyRequestsUsed: task === "essay_feedback" ? bucketUsed : 0,
      monthlyCostMicroUsdUsed,
      now,
    });

    if (!allowance.allowed) {
      return { ok: false as const, allowance };
    }

    await tx.calUsage.upsert({
      where: {
        userId_periodKey_model: {
          userId,
          periodKey: bucketKey,
          model,
        },
      },
      create: {
        userId,
        periodKey: bucketKey,
        model,
        requestCount: 1,
      },
      update: {
        requestCount: { increment: 1 },
      },
    });

    const afterAllowance = evaluateAiAllowance({
      tier,
      task,
      dailyRequestsUsed: task === "essay_feedback" ? 0 : bucketUsed + 1,
      essayMonthlyRequestsUsed: task === "essay_feedback" ? bucketUsed + 1 : 0,
      monthlyCostMicroUsdUsed,
      now,
    });

    return {
      ok: true as const,
      tier,
      bucketKey,
      monthKey,
      model,
      allowance: {
        ...afterAllowance,
        allowed: true,
        used: bucketUsed + 1,
        remaining: Math.max(0, allowance.limit - (bucketUsed + 1)),
      },
    };
  });
}

export async function recordAiTokens(
  userId: string,
  bucketKey: string,
  monthKey: string,
  model: string,
  usage: {
    inputTokens: number;
    outputTokens: number;
    costMicroUsd: number;
  },
): Promise<void> {
  const inputTokens = Math.max(0, Math.round(usage.inputTokens));
  const outputTokens = Math.max(0, Math.round(usage.outputTokens));
  const costMicroUsd = Math.max(0, Math.round(usage.costMicroUsd));

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`ai-quota:${userId}`}::text))`;

    await tx.calUsage.upsert({
      where: {
        userId_periodKey_model: { userId, periodKey: bucketKey, model },
      },
      create: {
        userId,
        periodKey: bucketKey,
        model,
        inputTokens,
        outputTokens,
        costMicroUsd,
        requestCount: 0,
      },
      update: {
        inputTokens: { increment: inputTokens },
        outputTokens: { increment: outputTokens },
        costMicroUsd: { increment: costMicroUsd },
      },
    });

    if (bucketKey !== monthKey) {
      await tx.calUsage.upsert({
        where: {
          userId_periodKey_model: { userId, periodKey: monthKey, model },
        },
        create: {
          userId,
          periodKey: monthKey,
          model,
          inputTokens,
          outputTokens,
          costMicroUsd,
          requestCount: 0,
        },
        update: {
          inputTokens: { increment: inputTokens },
          outputTokens: { increment: outputTokens },
          costMicroUsd: { increment: costMicroUsd },
        },
      });
    }
  });
}

export async function releaseAiQuota(
  userId: string,
  bucketKey: string,
  model: string,
): Promise<void> {
  await prisma.calUsage.updateMany({
    where: {
      userId,
      periodKey: bucketKey,
      model,
      requestCount: { gt: 0 },
    },
    data: {
      requestCount: { decrement: 1 },
    },
  });
}
