import { prisma } from "@/lib/db";
import { countWords, ESSAY_MAX_CHARS } from "@/lib/essays/text";
import { findCatalogPrompt } from "@/lib/essays/prompts";
import { localFeedback } from "@/lib/essays/feedback";
import { getTier, limitsFor, monthKey } from "@/server/plans";
import { calConfigured, complete } from "@/server/cal/provider";
import { CAL_MODELS, costMicroUsd } from "@/lib/cal-rules";
import { monthSpendMicro, monthlyBudgetMicro, userMonthSpendMicro, userMonthlyBudgetMicro } from "@/server/cal/cal";
import { resolveActiveTier } from "@/lib/tier";
import type { FeedbackComment, FeedbackResult } from "@/lib/essays/feedback";
import type { EssayStatus } from "@/generated/prisma/client";

export const MAX_ESSAYS_PER_USER = 60;
export const MAX_VERSIONS_PER_ESSAY = 30;

function feedbackRateLimitKey(userId: string, d = new Date()): string {
  return `essay-feedback:month:${userId}:${monthKey(d)}`;
}

function nextMonthStartUtc(d = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 0, 0, 0, 0));
}

async function essayRows(userId: string, includeContent: boolean) {
  return prisma.essay.findMany({
    where: { userId },
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true, title: true, prompt: true, platform: true, wordLimit: true,
      content: includeContent,
      status: true, wordCount: true, dueAt: true, updatedAt: true,
      college: { select: { id: true, name: true, slug: true } },
    },
  });
}

// Keep draft text out of the list API. Only the signed-in page needs a preview.
export async function listEssays(userId: string) {
  return essayRows(userId, false);
}

export async function libraryEssays(userId: string) {
  const rows = await essayRows(userId, true);
  return rows.map(({ content, ...row }) => ({
    ...row,
    excerpt: Array.from(content.trim().replace(/\s+/g, " ")).slice(0, 240).join(""),
  }));
}

export type CreateEssayInput =
  | { catalogKey: string }
  | { title: string; prompt: string; wordLimit?: number | null; collegeId?: string | null; dueAt?: string | null; platform?: "COMMON_APP" | "COALITION" | "UC" | null };

export async function createEssay(userId: string, input: CreateEssayInput) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`essays-create:${userId}`}::text))`;

    if ("catalogKey" in input) {
      const p = findCatalogPrompt(input.catalogKey);
      if (!p) return { ok: false as const, error: "unknown_prompt" as const };
      // A college supplement belongs to that college: prefer the copy on the student's list.
      let collegeId: string | null = null;
      if (p.group.kind === "college") {
        const names = p.group.matchNames;
        const listed = await tx.listEntry.findFirst({
          where: { userId, college: { name: { in: names } } },
          select: { collegeId: true },
        });
        const any = listed
          ? null
          : await tx.college.findFirst({
              where: { name: { in: names } },
              orderBy: [{ isSample: "asc" }, { createdAt: "asc" }],
              select: { id: true },
            });
        collegeId = listed?.collegeId ?? any?.id ?? null;
      }
      // One essay per library prompt per user (matched on the official wording).
      const existing = await tx.essay.findFirst({
        where: { userId, prompt: p.prompt },
        select: { id: true },
      });
      if (existing) return { ok: true as const, id: existing.id, created: false };
      const count = await tx.essay.count({ where: { userId } });
      if (count >= MAX_ESSAYS_PER_USER) return { ok: false as const, error: "limit_reached" as const };
      const e = await tx.essay.create({
        data: { userId, collegeId, platform: p.storedPlatform, title: p.title, prompt: p.prompt, wordLimit: p.wordLimit },
        select: { id: true },
      });
      return { ok: true as const, id: e.id, created: true };
    }

    const count = await tx.essay.count({ where: { userId } });
    if (count >= MAX_ESSAYS_PER_USER) return { ok: false as const, error: "limit_reached" as const };

    let collegeId: string | null = null;
    if (input.collegeId) {
      const c = await tx.college.findUnique({ where: { id: input.collegeId }, select: { id: true } });
      if (!c) return { ok: false as const, error: "unknown_college" as const };
      collegeId = c.id;
    }
    const e = await tx.essay.create({
      data: {
        userId,
        collegeId,
        platform: input.platform ?? (collegeId ? "DIRECT" : "OTHER"),
        title: input.title,
        prompt: input.prompt,
        wordLimit: input.wordLimit ?? null,
        dueAt: input.dueAt ? new Date(input.dueAt) : null,
      },
      select: { id: true },
    });
    return { ok: true as const, id: e.id, created: true };
  });
}

/** Always scoped to the owner: another user's id looks like "not found". */
export async function getEssay(userId: string, id: string) {
  return prisma.essay.findFirst({
    where: { id, userId },
    include: {
      college: { select: { id: true, name: true, slug: true } },
      versions: { orderBy: { createdAt: "desc" }, select: { id: true, label: true, wordCount: true, createdAt: true } },
      feedbacks: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });
}

export async function saveEssay(
  userId: string,
  id: string,
  patch: { content?: string; status?: EssayStatus; title?: string; wordLimit?: number | null; dueAt?: string | null },
) {
  if (patch.content !== undefined && patch.content.length > ESSAY_MAX_CHARS) {
    return { ok: false as const, error: "too_long" as const };
  }
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`essay:${id}`}::text))`;
    const existing = await tx.essay.findFirst({ where: { id, userId }, select: { id: true, status: true } });
    if (!existing) return { ok: false as const, error: "not_found" as const };

    const data: Record<string, unknown> = {};
    if (patch.content !== undefined) {
      data.content = patch.content;
      data.wordCount = countWords(patch.content);
      // Typing moves an untouched essay to Drafting automatically without demoting Reviewing/Final drafts.
      if (patch.content.trim() && patch.status === undefined && existing.status === "NOT_STARTED") {
        data.status = "DRAFTING";
      }
    }
    if (patch.status !== undefined) data.status = patch.status;
    if (patch.title !== undefined) data.title = patch.title;
    if (patch.wordLimit !== undefined) data.wordLimit = patch.wordLimit;
    if (patch.dueAt !== undefined) data.dueAt = patch.dueAt ? new Date(patch.dueAt) : null;

    const e = await tx.essay.update({
      where: { id },
      data,
      select: { wordCount: true, status: true, updatedAt: true },
    });
    return { ok: true as const, essay: e };
  });
}

export async function deleteEssay(userId: string, id: string) {
  // Serialize deletion with autosave and version changes for this draft.
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`essay:${id}`}::text))`;
    const res = await tx.essay.deleteMany({ where: { id, userId } });
    return res.count > 0;
  });
}

export async function createVersion(userId: string, id: string, label: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`essay:${id}`}::text))`;
    const e = await tx.essay.findFirst({ where: { id, userId }, select: { content: true, wordCount: true } });
    if (!e) return { ok: false as const, error: "not_found" as const };
    const n = await tx.essayVersion.count({ where: { essayId: id } });
    if (n >= MAX_VERSIONS_PER_ESSAY) return { ok: false as const, error: "limit_reached" as const };
    const v = await tx.essayVersion.create({
      data: { essayId: id, label, content: e.content, wordCount: e.wordCount },
      select: { id: true, label: true, wordCount: true, createdAt: true },
    });
    return { ok: true as const, version: v };
  });
}

export async function getVersion(userId: string, id: string, versionId: string) {
  return prisma.essayVersion.findFirst({ where: { id: versionId, essayId: id, essay: { userId } } });
}

/** Restoring first snapshots the current text so nothing is ever lost. */
export async function restoreVersion(userId: string, id: string, versionId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`essay:${id}`}::text))`;
    const v = await tx.essayVersion.findFirst({ where: { id: versionId, essayId: id, essay: { userId } } });
    if (!v) return { ok: false as const, error: "not_found" as const };
    const cur = await tx.essay.findFirst({ where: { id, userId } });
    if (!cur) return { ok: false as const, error: "not_found" as const };
    const n = await tx.essayVersion.count({ where: { essayId: id } });
    if (cur.content.trim() && n < MAX_VERSIONS_PER_ESSAY) {
      await tx.essayVersion.create({
        data: { essayId: id, label: "Before restore", content: cur.content, wordCount: cur.wordCount },
      });
    }
    await tx.essay.update({ where: { id }, data: { content: v.content, wordCount: v.wordCount } });
    return { ok: true as const, content: v.content, wordCount: v.wordCount };
  });
}

export async function feedbackQuota(userId: string) {
  const now = new Date();
  const key = feedbackRateLimitKey(userId, now);
  const start = new Date(`${monthKey(now)}-01T00:00:00.000Z`);
  const [tier, rowCount, rl] = await Promise.all([
    getTier(userId),
    prisma.essayFeedback.count({ where: { essay: { userId }, createdAt: { gte: start } } }),
    prisma.rateLimit.findUnique({ where: { key } }),
  ]);
  const limit = limitsFor(tier).essayFeedbackPerMonth;
  const rlCount = rl && rl.resetAt > now ? rl.count : 0;
  const used = Math.max(rowCount, rlCount);
  return { tier, limit, used, left: Math.max(0, limit - used) };
}

export async function requestFeedback(userId: string, id: string) {
  const now = new Date();
  const key = feedbackRateLimitKey(userId, now);
  const start = new Date(`${monthKey(now)}-01T00:00:00.000Z`);
  const resetAt = nextMonthStartUtc(now);

  const reserved = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`essay-fb:${userId}`}::text))`;
    const e = await tx.essay.findFirst({
      where: { id, userId },
      select: { id: true, prompt: true, content: true, wordLimit: true },
    });
    if (!e) return { ok: false as const, error: "not_found" as const };
    const sub = await tx.subscription.findUnique({ where: { userId } });
    const rowCount = await tx.essayFeedback.count({ where: { essay: { userId }, createdAt: { gte: start } } });
    const rl = await tx.rateLimit.findUnique({ where: { key } });
    const tier = resolveActiveTier(sub);
    const limit = limitsFor(tier).essayFeedbackPerMonth;
    const rlCount = rl && rl.resetAt > now ? rl.count : 0;
    const used = Math.max(rowCount, rlCount);
    if (used >= limit) {
      return { ok: false as const, error: "quota" as const, quota: { tier, limit, used, left: 0 } };
    }
    const nextUsed = used + 1;
    await tx.rateLimit.upsert({
      where: { key },
      create: { key, count: nextUsed, resetAt },
      update: { count: nextUsed, resetAt },
    });
    return {
      ok: true as const,
      essay: e,
      quota: { tier, limit, used: nextUsed, left: Math.max(0, limit - nextUsed) },
    };
  });

  if (!reserved.ok) return reserved;

  const ai = await aiFeedback(userId, reserved.essay.prompt, reserved.essay.content, reserved.essay.wordLimit);
  const result = ai ?? localFeedback(reserved.essay.content, { wordLimit: reserved.essay.wordLimit });
  try {
    const row = await prisma.essayFeedback.create({
      data: { essayId: id, model: ai ? CAL_MODELS.deep : "local-checks", summary: result.summary, commentsJson: result.comments },
    });
    return { ok: true as const, feedback: row, quota: reserved.quota };
  } catch (err) {
    await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`essay-fb:${userId}`}::text))`;
      const rl = await tx.rateLimit.findUnique({ where: { key } });
      if (rl && rl.resetAt > new Date() && rl.count > 0) {
        await tx.rateLimit.update({ where: { key }, data: { count: rl.count - 1 } });
      }
    }).catch(() => {});
    const stillExists = await prisma.essay.findFirst({ where: { id, userId }, select: { id: true } });
    if (!stillExists) return { ok: false as const, error: "not_found" as const };
    throw err;
  }
}

const FEEDBACK_SYSTEM = `You give feedback on a student's college application essay. Return ONLY JSON: {"summary": string, "comments": [{"group": "Story"|"Structure"|"Voice"|"Polish", "note": string}]}.
Rules: 4 to 8 comments. Each note is an observation or a question about the student's text (max 40 words). NEVER write, rewrite, or suggest replacement sentences or phrases. Never quote more than 6 words of the essay. Do not praise generically. Do not predict admission.`;

async function aiFeedback(
  userId: string,
  prompt: string,
  content: string,
  wordLimit: number | null,
): Promise<FeedbackResult | null> {
  if (!calConfigured() || countWords(content) < 40) return null;
  if (
    (await monthSpendMicro()) >= monthlyBudgetMicro() ||
    (await userMonthSpendMicro(userId)) >= userMonthlyBudgetMicro()
  ) {
    return null;
  }
  const r = await complete({
    model: CAL_MODELS.deep,
    system: FEEDBACK_SYSTEM,
    maxTokens: 900,
    messages: [{ role: "user", content: `Prompt: ${prompt}\nWord limit: ${wordLimit ?? "none"}\n\nEssay:\n${content}` }],
  });
  if (!r) return null;
  const cost = costMicroUsd(r.model, r.inputTokens, r.outputTokens);
  await prisma.calUsage.upsert({
    where: { userId_periodKey_model: { userId, periodKey: monthKey(), model: r.model } },
    create: { userId, periodKey: monthKey(), model: r.model, inputTokens: r.inputTokens, outputTokens: r.outputTokens, costMicroUsd: cost, requestCount: 1 },
    update: { inputTokens: { increment: r.inputTokens }, outputTokens: { increment: r.outputTokens }, costMicroUsd: { increment: cost }, requestCount: { increment: 1 } },
  });
  return parseAiFeedback(r.text);
}

export function parseAiFeedback(raw: string): FeedbackResult | null {
  try {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    const obj = JSON.parse(raw.slice(start, end + 1)) as { summary?: unknown; comments?: unknown };
    if (typeof obj.summary !== "string" || !Array.isArray(obj.comments)) return null;
    const groups = new Set(["Story", "Structure", "Voice", "Polish"]);
    const comments = (obj.comments as FeedbackComment[])
      .filter((c) => c && groups.has(c.group) && typeof c.note === "string" && c.note.trim())
      .slice(0, 8)
      .map((c) => ({ group: c.group, note: c.note.trim().slice(0, 300) }));
    if (comments.length === 0) return null;
    return { summary: obj.summary.slice(0, 400), comments };
  } catch {
    return null;
  }
}
