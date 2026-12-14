import { prisma } from "@/lib/db";
import { countWords, ESSAY_MAX_CHARS } from "@/lib/essays/text";
import { findCatalogPrompt } from "@/lib/essays/prompts";
import { localFeedback } from "@/lib/essays/feedback";
import { getTier, limitsFor, monthKey } from "@/server/plans";
import { calConfigured, complete } from "@/server/cal/provider";
import { CAL_MODELS, costMicroUsd } from "@/lib/cal-rules";
import { monthSpendMicro, monthlyBudgetMicro } from "@/server/cal/cal";
import type { FeedbackComment, FeedbackResult } from "@/lib/essays/feedback";
import type { EssayStatus } from "@/generated/prisma/client";

export const MAX_ESSAYS_PER_USER = 60;
export const MAX_VERSIONS_PER_ESSAY = 30;

export async function listEssays(userId: string) {
  return prisma.essay.findMany({
    where: { userId },
    orderBy: [{ updatedAt: "desc" }],
    select: {
      id: true, title: true, prompt: true, platform: true, wordLimit: true,
      status: true, wordCount: true, dueAt: true, updatedAt: true,
      college: { select: { id: true, name: true, slug: true } },
    },
  });
}

export type CreateEssayInput =
  | { catalogKey: string }
  | { title: string; prompt: string; wordLimit?: number | null; collegeId?: string | null; dueAt?: string | null };

export async function createEssay(userId: string, input: CreateEssayInput) {
  const count = await prisma.essay.count({ where: { userId } });
  if (count >= MAX_ESSAYS_PER_USER) return { ok: false as const, error: "limit_reached" as const };

  if ("catalogKey" in input) {
    const p = findCatalogPrompt(input.catalogKey);
    if (!p) return { ok: false as const, error: "unknown_prompt" as const };
    // One essay per catalogue prompt per user.
    const existing = await prisma.essay.findFirst({
      where: { userId, platform: p.platform, title: p.title, collegeId: null },
      select: { id: true },
    });
    if (existing) return { ok: true as const, id: existing.id, created: false };
    const e = await prisma.essay.create({
      data: { userId, platform: p.platform, title: p.title, prompt: p.prompt, wordLimit: p.wordLimit },
      select: { id: true },
    });
    return { ok: true as const, id: e.id, created: true };
  }

  let collegeId: string | null = null;
  if (input.collegeId) {
    const c = await prisma.college.findUnique({ where: { id: input.collegeId }, select: { id: true } });
    if (!c) return { ok: false as const, error: "unknown_college" as const };
    collegeId = c.id;
  }
  const e = await prisma.essay.create({
    data: {
      userId,
      collegeId,
      platform: collegeId ? "DIRECT" : "OTHER",
      title: input.title,
      prompt: input.prompt,
      wordLimit: input.wordLimit ?? null,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
    },
    select: { id: true },
  });
  return { ok: true as const, id: e.id, created: true };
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
  const data: Record<string, unknown> = {};
  if (patch.content !== undefined) {
    data.content = patch.content;
    data.wordCount = countWords(patch.content);
    // Typing moves an untouched essay to Drafting automatically.
    if (patch.content.trim() && patch.status === undefined) data.status = "DRAFTING";
  }
  if (patch.status !== undefined) data.status = patch.status;
  if (patch.title !== undefined) data.title = patch.title;
  if (patch.wordLimit !== undefined) data.wordLimit = patch.wordLimit;
  if (patch.dueAt !== undefined) data.dueAt = patch.dueAt ? new Date(patch.dueAt) : null;

  const res = await prisma.essay.updateMany({ where: { id, userId }, data });
  if (res.count === 0) return { ok: false as const, error: "not_found" as const };
  const e = await prisma.essay.findUnique({ where: { id }, select: { wordCount: true, status: true, updatedAt: true } });
  return { ok: true as const, essay: e! };
}

export async function deleteEssay(userId: string, id: string) {
  const res = await prisma.essay.deleteMany({ where: { id, userId } });
  return res.count > 0;
}

export async function createVersion(userId: string, id: string, label: string) {
  const e = await prisma.essay.findFirst({ where: { id, userId }, select: { content: true, wordCount: true } });
  if (!e) return { ok: false as const, error: "not_found" as const };
  const n = await prisma.essayVersion.count({ where: { essayId: id } });
  if (n >= MAX_VERSIONS_PER_ESSAY) return { ok: false as const, error: "limit_reached" as const };
  const v = await prisma.essayVersion.create({
    data: { essayId: id, label, content: e.content, wordCount: e.wordCount },
    select: { id: true, label: true, wordCount: true, createdAt: true },
  });
  return { ok: true as const, version: v };
}

export async function getVersion(userId: string, id: string, versionId: string) {
  return prisma.essayVersion.findFirst({ where: { id: versionId, essayId: id, essay: { userId } } });
}

/** Restoring first snapshots the current text so nothing is ever lost. */
export async function restoreVersion(userId: string, id: string, versionId: string) {
  const v = await getVersion(userId, id, versionId);
  if (!v) return { ok: false as const, error: "not_found" as const };
  const cur = await prisma.essay.findFirst({ where: { id, userId } });
  if (!cur) return { ok: false as const, error: "not_found" as const };
  const n = await prisma.essayVersion.count({ where: { essayId: id } });
  await prisma.$transaction([
    ...(cur.content.trim() && n < MAX_VERSIONS_PER_ESSAY
      ? [prisma.essayVersion.create({ data: { essayId: id, label: "Before restore", content: cur.content, wordCount: cur.wordCount } })]
      : []),
    prisma.essay.update({ where: { id }, data: { content: v.content, wordCount: v.wordCount } }),
  ]);
  return { ok: true as const, content: v.content, wordCount: v.wordCount };
}

export async function feedbackQuota(userId: string) {
  const tier = await getTier(userId);
  const limit = limitsFor(tier).essayFeedbackPerMonth;
  const start = new Date(`${monthKey()}-01T00:00:00.000Z`);
  const used = await prisma.essayFeedback.count({
    where: { essay: { userId }, createdAt: { gte: start } },
  });
  return { tier, limit, used, left: Math.max(0, limit - used) };
}

export async function requestFeedback(userId: string, id: string) {
  const e = await prisma.essay.findFirst({ where: { id, userId } });
  if (!e) return { ok: false as const, error: "not_found" as const };
  const q = await feedbackQuota(userId);
  if (q.left <= 0) return { ok: false as const, error: "quota" as const, quota: q };
  const ai = await aiFeedback(userId, e.prompt, e.content, e.wordLimit);
  const result = ai ?? localFeedback(e.content, { wordLimit: e.wordLimit });
  const row = await prisma.essayFeedback.create({
    data: { essayId: id, model: ai ? CAL_MODELS.deep : "local-checks", summary: result.summary, commentsJson: result.comments },
  });
  return { ok: true as const, feedback: row, quota: { ...q, used: q.used + 1, left: q.left - 1 } };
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
  if ((await monthSpendMicro()) >= monthlyBudgetMicro()) return null;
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
