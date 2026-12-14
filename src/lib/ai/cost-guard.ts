export type AiTaskKind =
  | "cal_qa"
  | "sat_hint"
  | "error_tag"
  | "essay_feedback"
  | "deep_counselor";

export type AiModelTier = "haiku" | "sonnet";

export type PlanAccessTier = "FREE" | "PAID";

export type AiRoute = {
  tier: AiModelTier;
  model: string;
  usePromptCache: boolean;
};

export const DEFAULT_HAIKU_MODEL = "claude-haiku-4-5-20251001";
export const DEFAULT_SONNET_MODEL = "claude-sonnet-4-5-20250929";

export function routeAiModel(
  task: AiTaskKind,
  overrides?: { haiku?: string | null; sonnet?: string | null },
): AiRoute {
  if (task === "essay_feedback" || task === "deep_counselor") {
    return {
      tier: "sonnet",
      model: overrides?.sonnet?.trim() || DEFAULT_SONNET_MODEL,
      usePromptCache: true,
    };
  }
  return {
    tier: "haiku",
    model: overrides?.haiku?.trim() || DEFAULT_HAIKU_MODEL,
    usePromptCache: false,
  };
}

export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheCreationTokens?: number;
};

const MODEL_MICRO_USD_PER_TOKEN: Record<
  AiModelTier,
  {
    input: number;
    output: number;
    cacheRead: number;
    cacheCreation: number;
  }
> = {
  // Approx Haiku pricing ($0.80 / 1M input, $4.00 / 1M output)
  haiku: {
    input: 0.8,
    output: 4.0,
    cacheRead: 0.08,
    cacheCreation: 1.0,
  },
  // Approx Sonnet pricing ($3.00 / 1M input, $15.00 / 1M output, 90% cache read savings)
  sonnet: {
    input: 3.0,
    output: 15.0,
    cacheRead: 0.3,
    cacheCreation: 3.75,
  },
};

export function estimateCostMicroUsd(
  tier: AiModelTier,
  usage: TokenUsage,
): number {
  const rates = MODEL_MICRO_USD_PER_TOKEN[tier];
  const input = Math.max(0, usage.inputTokens || 0);
  const output = Math.max(0, usage.outputTokens || 0);
  const cacheRead = Math.max(0, usage.cacheReadTokens || 0);
  const cacheCreate = Math.max(0, usage.cacheCreationTokens || 0);

  if (input === 0 && output === 0 && cacheRead === 0 && cacheCreate === 0) {
    return 0;
  }

  const total =
    input * rates.input +
    output * rates.output +
    cacheRead * rates.cacheRead +
    cacheCreate * rates.cacheCreation;

  return Math.max(1, Math.ceil(total));
}

export const AI_CAPS: Record<
  PlanAccessTier,
  {
    calDailyRequests: number;
    essayFeedbackMonthlyRequests: number;
    monthlyCostCapMicroUsd: number;
  }
> = {
  FREE: {
    calDailyRequests: 5,
    essayFeedbackMonthlyRequests: 1,
    monthlyCostCapMicroUsd: 500_000, // $0.50/month safety cap
  },
  PAID: {
    calDailyRequests: 60,
    essayFeedbackMonthlyRequests: 40,
    monthlyCostCapMicroUsd: 5_000_000, // $5.00/month circuit-breaker
  },
};

export function dailyPeriodKey(now: Date = new Date()): string {
  return `day:${now.toISOString().slice(0, 10)}`;
}

export function monthlyPeriodKey(now: Date = new Date()): string {
  return `month:${now.toISOString().slice(0, 7)}`;
}

export function essayFeedbackPeriodKey(now: Date = new Date()): string {
  return `essay-month:${now.toISOString().slice(0, 7)}`;
}

export function formatUtcMonthReset(now: Date = new Date()): string {
  const nextMonth = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
  );
  const formatted = nextMonth.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return `Resets ${formatted} (UTC)`;
}

export type AiBlockReason =
  | "essay_monthly_limit"
  | "cal_daily_limit"
  | "monthly_cost_circuit_breaker";

export type AiAllowanceResult = {
  allowed: boolean;
  tier: PlanAccessTier;
  task: AiTaskKind;
  limit: number;
  used: number;
  remaining: number;
  resetLabel: string;
  reason?: AiBlockReason;
  calmMessage?: string;
};

export function evaluateAiAllowance({
  tier,
  task,
  dailyRequestsUsed,
  essayMonthlyRequestsUsed,
  monthlyCostMicroUsdUsed,
  now = new Date(),
}: {
  tier: PlanAccessTier;
  task: AiTaskKind;
  dailyRequestsUsed: number;
  essayMonthlyRequestsUsed: number;
  monthlyCostMicroUsdUsed: number;
  now?: Date;
}): AiAllowanceResult {
  const cap = AI_CAPS[tier];
  const isEssay = task === "essay_feedback";
  const limit = isEssay ? cap.essayFeedbackMonthlyRequests : cap.calDailyRequests;
  const used = Math.max(
    0,
    isEssay ? essayMonthlyRequestsUsed : dailyRequestsUsed,
  );
  const remaining = Math.max(0, limit - used);
  const resetLabel = isEssay
    ? formatUtcMonthReset(now)
    : "Resets daily at 00:00 UTC";

  if (monthlyCostMicroUsdUsed >= cap.monthlyCostCapMicroUsd) {
    return {
      allowed: false,
      tier,
      task,
      limit,
      used,
      remaining,
      resetLabel: formatUtcMonthReset(now),
      reason: "monthly_cost_circuit_breaker",
      calmMessage:
        "You reached this month's AI usage safety cap. The editor and your drafts keep working as normal, and AI checks reopen next month.",
    };
  }

  if (isEssay && essayMonthlyRequestsUsed >= cap.essayFeedbackMonthlyRequests) {
    return {
      allowed: false,
      tier,
      task,
      limit,
      used,
      remaining: 0,
      resetLabel,
      reason: "essay_monthly_limit",
      calmMessage:
        tier === "FREE"
          ? `You've used your 1 free essay feedback check this month. ${resetLabel}, or try Plus for up to ${AI_CAPS.PAID.essayFeedbackMonthlyRequests} checks a month.`
          : `You've used all ${limit} essay feedback checks for this month. ${resetLabel}.`,
    };
  }

  if (!isEssay && dailyRequestsUsed >= cap.calDailyRequests) {
    return {
      allowed: false,
      tier,
      task,
      limit,
      used,
      remaining: 0,
      resetLabel,
      reason: "cal_daily_limit",
      calmMessage:
        tier === "FREE"
          ? `You've used today's ${limit} free Cal messages. ${resetLabel}, or try Plus for ${AI_CAPS.PAID.calDailyRequests} messages a day.`
          : `You've reached today's ${limit} Cal message limit. ${resetLabel}.`,
    };
  }

  return {
    allowed: true,
    tier,
    task,
    limit,
    used,
    remaining,
    resetLabel,
  };
}
