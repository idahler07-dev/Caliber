import { prisma } from "@/lib/db";
import {
  ERROR_CAUSES, REVIEW_DAYS, DAY_MS, estimateSectionScore, mastery, nextReview, routeModule2, shuffle,
  type ErrorCause,
} from "@/lib/sat/engine";
import { SKILLS, SKILL_SLUGS, sectionOf, type Section } from "@/lib/sat/skills";
import { SEED_QUESTIONS } from "@/lib/sat/bank-seed";
import { dayKey, getTier, limitsFor } from "@/server/plans";

/** What a student may see before answering: never the answer or explanation. */
const PUBLIC_Q = {
  id: true, skill: true, difficulty: true, passage: true, stem: true, choicesJson: true,
} as const;

export type PublicQuestion = {
  id: string; skill: string; difficulty: number; passage: string | null; stem: string; choices: string[];
};

function toPublic(q: { id: string; skill: string; difficulty: number; passage: string | null; stem: string; choicesJson: unknown }): PublicQuestion {
  return { id: q.id, skill: q.skill, difficulty: q.difficulty, passage: q.passage, stem: q.stem, choices: q.choicesJson as string[] };
}

function startOfDayUtc(): Date {
  return new Date(`${dayKey()}T00:00:00.000Z`);
}

export async function ensureBank() {
  // Idempotent: guarantees the starter bank exists even if the seed was not run.
  const n = await prisma.satQuestion.count();
  if (n > 0) return;
  await importQuestions(SEED_QUESTIONS);
}

export type ImportItem = {
  ref: string; skill: string; difficulty: number; passage?: string | null; stem: string;
  choices: string[]; answer: string; hint: string; explanation: string;
};

export async function importQuestions(items: ImportItem[]) {
  let created = 0, updated = 0;
  for (const q of items) {
    const data = {
      skill: q.skill, difficulty: q.difficulty, passage: q.passage ?? null, stem: q.stem,
      choicesJson: q.choices, answer: q.answer, hint: q.hint, explanation: q.explanation, active: true,
    };
    const existing = await prisma.satQuestion.findUnique({ where: { ref: q.ref }, select: { id: true } });
    if (existing) {
      await prisma.satQuestion.update({ where: { ref: q.ref }, data });
      updated++;
    } else {
      await prisma.satQuestion.create({ data: { ref: q.ref, ...data } });
      created++;
    }
  }
  return { created, updated };
}

export async function practiceQuota(userId: string) {
  const tier = await getTier(userId);
  const limit = limitsFor(tier).satQuestionsPerDay;
  const used = await prisma.satAttempt.count({
    where: { userId, mode: "PRACTICE", createdAt: { gte: startOfDayUtc() } },
  });
  return { tier, limit, used, left: Math.max(0, limit - used) };
}

/** Next practice questions: unseen first, then those missed most recently, never test-only ones. */
export async function nextQuestions(userId: string, skill: string | null, count: number) {
  await ensureBank();
  const where = { active: true, ...(skill ? { skill } : {}) };
  const all = await prisma.satQuestion.findMany({ where, select: { ...PUBLIC_Q } });
  const seen = await prisma.satAttempt.findMany({
    where: { userId, questionId: { in: all.map((q) => q.id) } },
    orderBy: { createdAt: "desc" },
    select: { questionId: true, correct: true },
  });
  const lastResult = new Map<string, boolean>();
  for (const a of seen) if (!lastResult.has(a.questionId)) lastResult.set(a.questionId, a.correct);
  const unseen = shuffle(all.filter((q) => !lastResult.has(q.id)));
  const missed = shuffle(all.filter((q) => lastResult.get(q.id) === false));
  const right = shuffle(all.filter((q) => lastResult.get(q.id) === true));
  return [...unseen, ...missed, ...right].slice(0, count).map(toPublic);
}

export async function getHint(userId: string, questionId: string) {
  const q = await prisma.satQuestion.findFirst({ where: { id: questionId, active: true }, select: { hint: true } });
  return q?.hint ?? null;
}

export type AnswerResult =
  | { ok: true; correct: boolean; answer: string; explanation: string; attemptId: string; left: number }
  | { ok: false; error: "not_found" | "daily_limit" | "bad_choice"; left?: number };

export async function submitAnswer(
  userId: string,
  input: { questionId: string; chosen: string; timeMs?: number; usedHint?: boolean; mode?: "PRACTICE" | "REVIEW" },
): Promise<AnswerResult> {
  const mode = input.mode ?? "PRACTICE";
  if (!["A", "B", "C", "D"].includes(input.chosen)) return { ok: false, error: "bad_choice" };
  const q = await prisma.satQuestion.findFirst({ where: { id: input.questionId, active: true } });
  if (!q) return { ok: false, error: "not_found" };

  let left = Infinity;
  if (mode === "PRACTICE") {
    const quota = await practiceQuota(userId);
    if (quota.left <= 0) return { ok: false, error: "daily_limit", left: 0 };
    left = quota.left - 1;
  }
  const correct = input.chosen === q.answer;
  const now = new Date();
  const attempt = await prisma.satAttempt.create({
    data: {
      userId, questionId: q.id, chosen: input.chosen, correct, mode,
      timeMs: Math.max(0, Math.min(Math.round(input.timeMs ?? 0), 30 * 60_000)),
      usedHint: Boolean(input.usedHint),
    },
  });
  await updateReview(userId, q.id, correct, now);
  return { ok: true, correct, answer: q.answer, explanation: q.explanation, attemptId: attempt.id, left: Number.isFinite(left) ? left : 999 };
}

/** Wrong answers enter (or restart) the review queue. Right answers advance an existing item. */
async function updateReview(userId: string, questionId: string, correct: boolean, now: Date) {
  const item = await prisma.satReviewItem.findUnique({ where: { userId_questionId: { userId, questionId } } });
  if (!item) {
    if (!correct) {
      await prisma.satReviewItem.create({
        data: { userId, questionId, stage: 0, dueAt: new Date(now.getTime() + REVIEW_DAYS[0] * DAY_MS) },
      });
    }
    return;
  }
  // Only advance once the item is due; practising early does not skip a stage.
  if (correct && item.dueAt > now && !item.doneAt) return;
  const n = nextReview(item.stage, correct, now);
  await prisma.satReviewItem.update({
    where: { id: item.id },
    data: { stage: n.stage, dueAt: n.dueAt, doneAt: n.done ? now : null },
  });
}

export async function tagError(userId: string, attemptId: string, cause: string) {
  if (!(ERROR_CAUSES as readonly string[]).includes(cause)) return false;
  const r = await prisma.satAttempt.updateMany({
    where: { id: attemptId, userId, correct: false },
    data: { errorCause: cause as ErrorCause },
  });
  return r.count > 0;
}

export async function reviewQueue(userId: string, limit = 20) {
  const items = await prisma.satReviewItem.findMany({
    where: { userId, doneAt: null, dueAt: { lte: new Date() }, question: { active: true } },
    orderBy: { dueAt: "asc" },
    take: limit,
    include: { question: { select: { ...PUBLIC_Q } } },
  });
  return items.map((i) => ({ itemId: i.id, stage: i.stage, question: toPublic(i.question) }));
}

export async function reviewCounts(userId: string) {
  const [due, total] = await Promise.all([
    prisma.satReviewItem.count({ where: { userId, doneAt: null, dueAt: { lte: new Date() } } }),
    prisma.satReviewItem.count({ where: { userId, doneAt: null } }),
  ]);
  return { due, total };
}

export async function progress(userId: string) {
  const attempts = await prisma.satAttempt.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 600,
    select: { correct: true, createdAt: true, mode: true, errorCause: true, question: { select: { skill: true } } },
  });
  const bySkill = SKILLS.map((s) => {
    const rows = attempts.filter((a) => a.question.skill === s.slug);
    const m = mastery(rows.map((r) => r.correct));
    return { ...s, attempts: rows.length, ...m };
  });
  const dayStrings = new Set(attempts.map((a) => a.createdAt.toISOString().slice(0, 10)));
  let streak = 0;
  for (let d = new Date(); ; d = new Date(d.getTime() - DAY_MS)) {
    const k = d.toISOString().slice(0, 10);
    if (dayStrings.has(k)) streak++;
    else if (streak > 0 || k !== dayKey()) break;
    if (streak > 400) break;
  }
  const causes: Record<string, number> = {};
  for (const a of attempts) if (!a.correct && a.errorCause) causes[a.errorCause] = (causes[a.errorCause] ?? 0) + 1;
  const total = attempts.length;
  const right = attempts.filter((a) => a.correct).length;
  return { bySkill, streak, causes, total, accuracy: total ? Math.round((right / total) * 100) : null };
}

/* ---------------- Practice tests: two adaptive modules per section ---------------- */

export const MODULE_SIZE = 4;

async function pickQuestions(section: Section, difficulties: number[], exclude: string[], n: number) {
  const skills = SKILL_SLUGS.filter((s) => sectionOf(s) === section);
  const pool = await prisma.satQuestion.findMany({
    where: { active: true, skill: { in: skills }, difficulty: { in: difficulties }, id: { notIn: exclude } },
    select: { id: true },
  });
  return shuffle(pool).slice(0, n).map((q) => q.id);
}

export async function startTest(userId: string, section: Section) {
  await ensureBank();
  const open = await prisma.satTest.findFirst({ where: { userId, status: "IN_PROGRESS" } });
  if (open) return { ok: true as const, id: open.id, resumed: true };
  const tier = await getTier(userId);
  const limit = limitsFor(tier).practiceTests;
  const count = await prisma.satTest.count({ where: { userId } });
  if (count >= limit) return { ok: false as const, error: "plan_limit" as const };
  const m1 = await pickQuestions(section, [1, 2], [], MODULE_SIZE);
  if (m1.length < MODULE_SIZE) return { ok: false as const, error: "not_enough_questions" as const };
  const t = await prisma.satTest.create({ data: { userId, section, m1Json: m1 } });
  return { ok: true as const, id: t.id, resumed: false };
}

export async function getTest(userId: string, id: string) {
  const t = await prisma.satTest.findFirst({ where: { id, userId } });
  if (!t) return null;
  const m1 = t.m1Json as string[];
  const m2 = (t.m2Json as string[] | null) ?? null;
  const answers = t.answersJson as Record<string, string>;
  const moduleNo = t.status !== "IN_PROGRESS" ? 3 : m2 ? 2 : 1;
  const ids = moduleNo === 3 ? [...m1, ...(m2 ?? [])] : moduleNo === 2 ? m2! : m1;
  const qs = await prisma.satQuestion.findMany({
    where: { id: { in: ids } },
    select: { ...PUBLIC_Q, answer: true, explanation: true },
  });
  const byId = new Map(qs.map((q) => [q.id, q]));
  const ordered = ids.map((qid) => byId.get(qid)).filter((q): q is NonNullable<typeof q> => Boolean(q));
  return {
    id: t.id, status: t.status, section: t.section as Section, module: moduleNo, route: t.route,
    scoreEstimate: t.scoreEstimate,
    questions: ordered.map((q) => ({
      ...toPublic(q),
      chosen: answers[q.id] ?? null,
      ...(moduleNo === 3
        ? { answer: q.answer, explanation: q.explanation }
        : {}),
    })),
  };
}

export async function answerTest(userId: string, id: string, questionId: string, chosen: string) {
  if (!["A", "B", "C", "D"].includes(chosen)) return { ok: false as const, error: "bad_choice" as const };
  const t = await prisma.satTest.findFirst({ where: { id, userId, status: "IN_PROGRESS" } });
  if (!t) return { ok: false as const, error: "not_found" as const };
  const live = ((t.m2Json as string[] | null) ?? (t.m1Json as string[]));
  if (!live.includes(questionId)) return { ok: false as const, error: "not_in_module" as const };
  const answers = { ...(t.answersJson as Record<string, string>), [questionId]: chosen };
  await prisma.satTest.update({ where: { id }, data: { answersJson: answers } });
  return { ok: true as const };
}

export async function submitModule(userId: string, id: string) {
  const t = await prisma.satTest.findFirst({ where: { id, userId, status: "IN_PROGRESS" } });
  if (!t) return { ok: false as const, error: "not_found" as const };
  const answers = t.answersJson as Record<string, string>;
  const m1 = t.m1Json as string[];
  const m2 = t.m2Json as string[] | null;
  const key = async (ids: string[]) => {
    const rows = await prisma.satQuestion.findMany({ where: { id: { in: ids } }, select: { id: true, answer: true } });
    return new Map(rows.map((r) => [r.id, r.answer]));
  };

  if (!m2) {
    const k = await key(m1);
    const correct = m1.filter((q) => answers[q] && answers[q] === k.get(q)).length;
    const route = routeModule2(correct, m1.length);
    const next = await pickQuestions(t.section as Section, route === "HARD" ? [3, 2] : [1, 2], m1, MODULE_SIZE);
    if (next.length === 0) return { ok: false as const, error: "not_enough_questions" as const };
    await prisma.satTest.update({ where: { id }, data: { m2Json: next, route } });
    return { ok: true as const, done: false as const, route };
  }

  const all = [...m1, ...m2];
  const k = await key(all);
  const correctIds = all.filter((q) => answers[q] && answers[q] === k.get(q));
  const score = estimateSectionScore(correctIds.length, all.length, (t.route as "HARD" | "EASY") ?? "EASY");
  const now = new Date();
  await prisma.satTest.update({ where: { id }, data: { status: "DONE", finishedAt: now, scoreEstimate: score } });
  for (const q of all) {
    const chosen = answers[q] ?? null;
    const correct = chosen !== null && chosen === k.get(q);
    await prisma.satAttempt.create({ data: { userId, questionId: q, chosen, correct, mode: "TEST", testId: id } });
    await updateReview(userId, q, correct, now);
  }
  return { ok: true as const, done: true as const, scoreEstimate: score, correct: correctIds.length, total: all.length };
}

export async function listTests(userId: string) {
  return prisma.satTest.findMany({
    where: { userId }, orderBy: { startedAt: "desc" }, take: 20,
    select: { id: true, status: true, section: true, scoreEstimate: true, startedAt: true, finishedAt: true },
  });
}

/** Latest estimate per section from finished tests, for the overview. */
export async function latestEstimates(userId: string) {
  const done = await prisma.satTest.findMany({
    where: { userId, status: "DONE" }, orderBy: { finishedAt: "desc" },
    select: { section: true, scoreEstimate: true },
  });
  const out: Partial<Record<Section, number>> = {};
  for (const t of done) {
    const s = t.section as Section;
    if (out[s] == null && t.scoreEstimate != null) out[s] = t.scoreEstimate;
  }
  return out;
}

export async function reportQuestion(questionId: string) {
  const r = await prisma.satQuestion.updateMany({ where: { id: questionId }, data: { reported: { increment: 1 } } });
  return r.count > 0;
}
