import { prisma } from "@/lib/db";
import { monthKey } from "@/server/plans";
import { monthlyBudgetMicro } from "@/server/cal/cal";

export async function getAdminOverview() {
  const period = monthKey();
  const [users, plus, season, pendingDeletion, calAgg, reported, essays] = await Promise.all([
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.subscription.count({ where: { tier: "PLUS", status: "ACTIVE" } }),
    prisma.subscription.count({ where: { tier: "SEASON_PASS", status: "ACTIVE" } }),
    prisma.user.count({ where: { deletionRequestedAt: { not: null } } }),
    prisma.calUsage.aggregate({
      where: { periodKey: period },
      _sum: { costMicroUsd: true, requestCount: true, inputTokens: true, outputTokens: true },
    }),
    prisma.satQuestion.count({ where: { reported: { gt: 0 } } }),
    prisma.essay.count(),
  ]);
  const spend = calAgg._sum.costMicroUsd ?? 0;
  return {
    users, plus, season, pendingDeletion, essays,
    reportedQuestions: reported,
    cal: {
      period,
      requests: calAgg._sum.requestCount ?? 0,
      spendUsd: spend / 1_000_000,
      budgetUsd: monthlyBudgetMicro() / 1_000_000,
      overBudget: spend >= monthlyBudgetMicro(),
    },
  };
}
