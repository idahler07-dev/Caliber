import { describe, expect, it } from "vitest";
import {
  AI_CAPS,
  dailyPeriodKey,
  essayFeedbackPeriodKey,
  estimateCostMicroUsd,
  evaluateAiAllowance,
  monthlyPeriodKey,
  routeAiModel,
} from "../../src/lib/ai/cost-guard";

describe("routeAiModel", () => {
  it("routes high-volume Q&A, hints, and error tagging to Haiku without prompt cache", () => {
    for (const task of ["cal_qa", "sat_hint", "error_tag"] as const) {
      const route = routeAiModel(task);
      expect(route.tier).toBe("haiku");
      expect(route.model).toContain("haiku");
      expect(route.usePromptCache).toBe(false);
    }
  });

  it("routes essay feedback and deep counselor reads to prompt-cached Sonnet", () => {
    for (const task of ["essay_feedback", "deep_counselor"] as const) {
      const route = routeAiModel(task);
      expect(route.tier).toBe("sonnet");
      expect(route.model).toContain("sonnet");
      expect(route.usePromptCache).toBe(true);
    }
  });

  it("honors configured model overrides when non-empty", () => {
    expect(routeAiModel("cal_qa", { haiku: "custom-haiku" }).model).toBe(
      "custom-haiku",
    );
    expect(
      routeAiModel("essay_feedback", { sonnet: "custom-sonnet" }).model,
    ).toBe("custom-sonnet");
  });
});

describe("estimateCostMicroUsd", () => {
  it("returns 0 when all token counts are 0", () => {
    expect(
      estimateCostMicroUsd("sonnet", { inputTokens: 0, outputTokens: 0 }),
    ).toBe(0);
  });

  it("prices Haiku noticeably cheaper than Sonnet and rewards cached input reads", () => {
    const haikuCost = estimateCostMicroUsd("haiku", {
      inputTokens: 1000,
      outputTokens: 500,
    });
    const sonnetUncachedCost = estimateCostMicroUsd("sonnet", {
      inputTokens: 1000,
      outputTokens: 500,
    });
    const sonnetCachedCost = estimateCostMicroUsd("sonnet", {
      inputTokens: 100,
      cacheReadTokens: 900,
      outputTokens: 500,
    });

    expect(haikuCost).toBeLessThan(sonnetUncachedCost);
    expect(sonnetCachedCost).toBeLessThan(sonnetUncachedCost);
  });
});

describe("evaluateAiAllowance", () => {
  const fixedNow = new Date("2026-12-14T15:00:00.000Z");

  it("formats UTC period keys consistently", () => {
    expect(dailyPeriodKey(fixedNow)).toBe("day:2026-12-14");
    expect(monthlyPeriodKey(fixedNow)).toBe("month:2026-12");
    expect(essayFeedbackPeriodKey(fixedNow)).toBe("essay-month:2026-12");
  });

  it("enforces Free cap of 1 essay feedback per month", () => {
    const first = evaluateAiAllowance({
      tier: "FREE",
      task: "essay_feedback",
      dailyRequestsUsed: 0,
      essayMonthlyRequestsUsed: 0,
      monthlyCostMicroUsdUsed: 0,
      now: fixedNow,
    });
    expect(first.allowed).toBe(true);
    expect(first.limit).toBe(1);
    expect(first.remaining).toBe(1);

    const second = evaluateAiAllowance({
      tier: "FREE",
      task: "essay_feedback",
      dailyRequestsUsed: 0,
      essayMonthlyRequestsUsed: 1,
      monthlyCostMicroUsdUsed: 5000,
      now: fixedNow,
    });
    expect(second.allowed).toBe(false);
    expect(second.reason).toBe("essay_monthly_limit");
    expect(second.resetLabel).toContain("Jan 1, 2027");
  });

  it("enforces Free 5/day vs Paid 60/day Cal limits", () => {
    const freeBlocked = evaluateAiAllowance({
      tier: "FREE",
      task: "cal_qa",
      dailyRequestsUsed: AI_CAPS.FREE.calDailyRequests,
      essayMonthlyRequestsUsed: 0,
      monthlyCostMicroUsdUsed: 0,
      now: fixedNow,
    });
    expect(freeBlocked.allowed).toBe(false);
    expect(freeBlocked.reason).toBe("cal_daily_limit");

    const paidAllowed = evaluateAiAllowance({
      tier: "PAID",
      task: "cal_qa",
      dailyRequestsUsed: 25,
      essayMonthlyRequestsUsed: 3,
      monthlyCostMicroUsdUsed: 120_000,
      now: fixedNow,
    });
    expect(paidAllowed.allowed).toBe(true);
    expect(paidAllowed.remaining).toBe(35);
  });

  it("trips the monthly USD cost circuit-breaker before any per-task cap for Paid and Free", () => {
    const paidTripped = evaluateAiAllowance({
      tier: "PAID",
      task: "essay_feedback",
      dailyRequestsUsed: 1,
      essayMonthlyRequestsUsed: 2,
      monthlyCostMicroUsdUsed: AI_CAPS.PAID.monthlyCostCapMicroUsd,
      now: fixedNow,
    });
    expect(paidTripped.allowed).toBe(false);
    expect(paidTripped.reason).toBe("monthly_cost_circuit_breaker");

    const freeTripped = evaluateAiAllowance({
      tier: "FREE",
      task: "cal_qa",
      dailyRequestsUsed: 0,
      essayMonthlyRequestsUsed: 0,
      monthlyCostMicroUsdUsed: AI_CAPS.FREE.monthlyCostCapMicroUsd,
      now: fixedNow,
    });
    expect(freeTripped.allowed).toBe(false);
    expect(freeTripped.reason).toBe("monthly_cost_circuit_breaker");
  });
});
