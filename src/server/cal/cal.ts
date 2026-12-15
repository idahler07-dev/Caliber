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
import { getTier, limitsFor, dayKey, monthKey } from "@/server/plans";
import { calConfigured, complete } from "./provider";

/** Monthly spend ceiling in USD; when reached, Cal drops to basic mode for everyone. */
export function monthlyBudgetMicro(): number {
  const usd = Number(process.env.CAL_MONTHLY_BUDGET_USD ?? "100");
  return Math.round((Number.isFinite(usd) ? usd : 100) * 1_000_000);
}

export async function monthSpendMicro(): Promise<number> {
  const agg = await prisma.calUsage.aggregate({
    where: { periodKey: monthKey() },
    _sum: { costMicroUsd: true },
  });
  return agg._sum.costMicroUsd ?? 0;
}

async function recordUsage(userId: string, model: string, inTok: number, outTok: number) {
  const cost = costMicroUsd(model, inTok, outTok);
  await prisma.calUsage.upsert({
    where: { userId_periodKey_model: { userId, periodKey: monthKey(), model } },
    create: { userId, periodKey: monthKey(), model, inputTokens: inTok, outputTokens: outTok, costMicroUsd: cost, requestCount: 1 },
    update: {
      inputTokens: { increment: inTok },
      outputTokens: { increment: outTok },
      costMicroUsd: { increment: cost },
      requestCount: { increment: 1 },
    },
  });
}

/** Messages sent today, counted in the RateLimit table (atomic upsert). */
async function bumpDaily(userId: string, cap: number): Promise<{ ok: boolean; used: number }> {
  const key = `cal-day:${userId}:${dayKey()}`;
  const resetAt = new Date(`${dayKey()}T23:59:59.999Z`);
  return prisma.$transaction(async (tx) => {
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

export async function calDailyStatus(userId: string) {
  const tier = await getTier(userId);
  const cap = limitsFor(tier).calMessagesPerDay;
  const row = await prisma.rateLimit.findUnique({ where: { key: `cal-day:${userId}:${dayKey()}` } });
  const used = row && row.resetAt > new Date() ? row.count : 0;
  return { tier, cap, used, left: Math.max(0, cap - used) };
}

export type CalReply =
  | { ok: true; reply: string; conversationId: string; mode: "ai" | "basic"; left: number }
  | { ok: false; error: "cap" | "empty"; left: number };

export async function chat(
  userId: string,
  input: { message: string; conversationId?: string | null; contextPath?: string | null },
): Promise<CalReply> {
  const message = input.message.trim();
  if (!message) return { ok: false, error: "empty", left: 0 };

  const tier = await getTier(userId);
  const cap = limitsFor(tier).calMessagesPerDay;
  const day = await bumpDaily(userId, cap);
  if (!day.ok) return { ok: false, error: "cap", left: 0 };
  const left = Math.max(0, cap - day.used);

  let convo = input.conversationId
    ? await prisma.calConversation.findFirst({ where: { id: input.conversationId, userId } })
    : null;
  const history = ((convo?.messagesJson as CalChatMessage[] | undefined) ?? []).filter(
    (m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string",
  );

  let reply: string;
  let mode: "ai" | "basic" = "basic";
  if (isEssayWritingRequest(message)) {
    reply = ESSAY_REFUSAL;
  } else {
    const overBudget = (await monthSpendMicro()) >= monthlyBudgetMicro();
    const result =
      calConfigured() && !overBudget
        ? await complete({
            model: CAL_MODELS.fast,
            system: CAL_SYSTEM + (input.contextPath ? `\nThe student is on the page: ${input.contextPath.slice(0, 80)}.` : ""),
            messages: trimHistory([...history, { role: "user", content: message }]),
          })
        : null;
    if (result) {
      reply = result.text;
      mode = "ai";
      await recordUsage(userId, result.model, result.inputTokens, result.outputTokens);
    } else {
      reply = offlineAnswer(message);
    }
  }

  const messages: CalChatMessage[] = [...history, { role: "user" as const, content: message }, { role: "assistant" as const, content: reply }].slice(-40);
  if (convo) {
    await prisma.calConversation.update({ where: { id: convo.id }, data: { messagesJson: messages } });
  } else {
    convo = await prisma.calConversation.create({
      data: { userId, contextPath: input.contextPath?.slice(0, 120) ?? null, title: message.slice(0, 60), messagesJson: messages },
    });
  }
  return { ok: true, reply, conversationId: convo.id, mode, left };
}

export async function getConversation(userId: string, id: string) {
  return prisma.calConversation.findFirst({ where: { id, userId } });
}

export async function latestConversation(userId: string) {
  return prisma.calConversation.findFirst({ where: { userId }, orderBy: { updatedAt: "desc" } });
}
