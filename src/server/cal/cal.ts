import { prisma } from "@/lib/db";
import {
  CAL_MODELS,
  CAL_SYSTEM,
  ESSAY_REFUSAL,
  costMicroUsd,
  isEssayWritingRequest,
  offlineAnswer,
  trimHistory,
  type CalChatMessage,
} from "@/lib/cal-rules";
import { parseCalAction, type CalActionResult } from "@/lib/cal-actions";
import { getTier, limitsFor, dayKey, monthKey } from "@/server/plans";
import { executeCalAction } from "./actions";
import { calConfigured, complete } from "./provider";

/** Monthly spend ceiling in USD; when reached, Cal drops to basic mode for everyone. */
export function monthlyBudgetMicro(): number {
  const usd = Number(process.env.CAL_MONTHLY_BUDGET_USD?.trim() || "100");
  return Math.round((Number.isFinite(usd) && usd > 0 ? usd : 100) * 1_000_000);
}

/** Per-user monthly AI spend ceiling in USD; guards against a single user exhausting the pool. */
export function userMonthlyBudgetMicro(): number {
  const usd = Number(process.env.CAL_USER_MONTHLY_BUDGET_USD?.trim() || "5");
  return Math.round((Number.isFinite(usd) && usd > 0 ? usd : 5) * 1_000_000);
}

export async function monthSpendMicro(): Promise<number> {
  const agg = await prisma.calUsage.aggregate({
    where: { periodKey: monthKey() },
    _sum: { costMicroUsd: true },
  });
  return agg._sum.costMicroUsd ?? 0;
}

export async function userMonthSpendMicro(userId: string): Promise<number> {
  const agg = await prisma.calUsage.aggregate({
    where: { userId, periodKey: monthKey() },
    _sum: { costMicroUsd: true },
  });
  return agg._sum.costMicroUsd ?? 0;
}

async function recordUsage(userId: string, model: string, inTok: number, outTok: number) {
  const period = monthKey();
  const cost = costMicroUsd(model, inTok, outTok);
  await prisma.calUsage.upsert({
    where: { userId_periodKey_model: { userId, periodKey: period, model } },
    create: { userId, periodKey: period, model, inputTokens: inTok, outputTokens: outTok, costMicroUsd: cost, requestCount: 1 },
    update: {
      inputTokens: { increment: inTok },
      outputTokens: { increment: outTok },
      costMicroUsd: { increment: cost },
      requestCount: { increment: 1 },
    },
  });
}

/** Messages sent today, counted in the RateLimit table (atomic per key). */
async function bumpDaily(userId: string, cap: number): Promise<{ ok: boolean; used: number }> {
  const day = dayKey();
  const key = `cal-day:${userId}:${day}`;
  const resetAt = new Date(`${day}T23:59:59.999Z`);
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`rl:${key}`}::text))`;
    const row = await tx.rateLimit.findUnique({ where: { key } });
    const used = row && row.resetAt > new Date() ? row.count : 0;
    if (used >= cap) return { ok: false, used };
    await tx.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, resetAt },
      update: { count: used + 1, resetAt },
    });
    return { ok: true, used: used + 1 };
  });
}

async function refundDaily(userId: string): Promise<void> {
  const key = `cal-day:${userId}:${dayKey()}`;
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`rl:${key}`}::text))`;
    const row = await tx.rateLimit.findUnique({ where: { key } });
    if (row && row.resetAt > new Date() && row.count > 0) {
      await tx.rateLimit.update({ where: { key }, data: { count: row.count - 1 } });
    }
  }).catch(() => {});
}

export async function calDailyStatus(userId: string) {
  const tier = await getTier(userId);
  const cap = limitsFor(tier).calMessagesPerDay;
  const row = await prisma.rateLimit.findUnique({ where: { key: `cal-day:${userId}:${dayKey()}` } });
  const used = row && row.resetAt > new Date() ? row.count : 0;
  return { tier, cap, used, left: Math.max(0, cap - used), ai: calConfigured() };
}

export type CalReply =
  | {
      ok: true;
      reply: string;
      conversationId: string;
      mode: "ai" | "basic";
      left: number;
      /** Present when the message was a command Cal carried out (issue #57). */
      actions?: CalActionResult[];
    }
  | { ok: false; error: "cap" | "empty" | "aborted"; left: number };

/** A stored message; assistant turns may carry the actions Cal took, so links survive a reload. */
type StoredMessage = CalChatMessage & { actions?: CalActionResult[] };

function cleanHistory(raw: unknown): StoredMessage[] {
  return ((raw as StoredMessage[] | undefined) ?? []).filter(
    (m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string",
  );
}

export async function chat(
  userId: string,
  input: { message: string; conversationId?: string | null; contextPath?: string | null },
  signal?: AbortSignal,
): Promise<CalReply> {
  const message = input.message.trim();
  if (!message) return { ok: false, error: "empty", left: 0 };

  const tier = await getTier(userId);
  const cap = limitsFor(tier).calMessagesPerDay;
  // Only a model call spends the daily allowance. Commands, the essay refusal and the basic
  // answers given while AI is off are free, so a student is never charged for a canned reply.
  let left = (await calDailyStatus(userId)).left;

  const convo = input.conversationId
    ? await prisma.calConversation.findFirst({ where: { id: input.conversationId, userId } })
    : null;
  const history = cleanHistory(convo?.messagesJson);

  let reply: string;
  let mode: "ai" | "basic" = "basic";
  let actions: CalActionResult[] | undefined;
  // Order matters: the essay refusal is checked first, so a request to write an
  // essay can never trigger an action (tests/e2e/cal.spec.ts "refuses to write an essay").
  const action = isEssayWritingRequest(message) ? null : parseCalAction(message);
  if (isEssayWritingRequest(message)) {
    reply = ESSAY_REFUSAL;
  } else if (action) {
    if (signal?.aborted) return { ok: false, error: "aborted", left };
    // A clear command: do it and confirm in plain words. No model call needed.
    const result = await executeCalAction(userId, action);
    actions = [result];
    reply = result.summary;
  } else {
    const overBudget =
      (await monthSpendMicro()) >= monthlyBudgetMicro() ||
      (await userMonthSpendMicro(userId)) >= userMonthlyBudgetMicro();
    const useAi = calConfigured() && !overBudget;
    if (useAi) {
      if (signal?.aborted) return { ok: false, error: "aborted", left };
      const day = await bumpDaily(userId, cap);
      if (!day.ok) return { ok: false, error: "cap", left: 0 };
      left = Math.max(0, cap - day.used);
    }
    const result =
      useAi
        ? await complete({
            model: CAL_MODELS.fast,
            system: CAL_SYSTEM + (input.contextPath ? `\nThe student is on the page: ${input.contextPath.slice(0, 80)}.` : ""),
            messages: trimHistory([...history, { role: "user", content: message }]),
            signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30_000)]) : undefined,
          })
        : null;
    if (signal?.aborted) {
      if (useAi) {
        await refundDaily(userId);
        left = Math.min(cap, left + 1);
      }
      return { ok: false, error: "aborted", left };
    }
    if (result) {
      reply = result.text;
      mode = "ai";
      await recordUsage(userId, result.model, result.inputTokens, result.outputTokens);
    } else {
      if (useAi) {
        await refundDaily(userId);
        left = Math.min(cap, left + 1);
      }
      reply = offlineAnswer(message);
    }
  }

  if (signal?.aborted) return { ok: false, error: "aborted", left };

  const convoId = convo?.id ?? null;
  const saved = await prisma.$transaction(async (tx) => {
    if (convoId) {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`cal-convo:${convoId}`}::text))`;
      const fresh = await tx.calConversation.findFirst({ where: { id: convoId, userId } });
      if (fresh) {
        const nextMessages: StoredMessage[] = [
          ...cleanHistory(fresh.messagesJson),
          { role: "user" as const, content: message },
          { role: "assistant" as const, content: reply, ...(actions ? { actions } : {}) },
        ].slice(-40);
        return tx.calConversation.update({ where: { id: fresh.id }, data: { messagesJson: nextMessages }, select: { id: true } });
      }
    }
    const initialMessages: StoredMessage[] = [
      { role: "user" as const, content: message },
      { role: "assistant" as const, content: reply, ...(actions ? { actions } : {}) },
    ];
    return tx.calConversation.create({
      data: { userId, contextPath: input.contextPath?.slice(0, 120) ?? null, title: message.slice(0, 60), messagesJson: initialMessages },
      select: { id: true },
    });
  });

  return { ok: true, reply, conversationId: saved.id, mode, left, ...(actions ? { actions } : {}) };
}

export async function getConversation(userId: string, id: string) {
  return prisma.calConversation.findFirst({ where: { id, userId } });
}

export async function latestConversation(userId: string) {
  return prisma.calConversation.findFirst({ where: { userId }, orderBy: { updatedAt: "desc" } });
}
