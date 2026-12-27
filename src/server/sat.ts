import { prisma } from "@/lib/db";
import { resolveActiveTier } from "@/lib/tier";
import {
  ERROR_CAUSES, REVIEW_DAYS, DAY_MS, estimateSectionScore, isGridInCorrect, isValidSprAnswer, mastery, nextReview, routeModule2, shuffle,
  scoreRange, sessionDone, studyPlan, totalRange, weekStartUtc, weeklySessions,
  type ErrorCause, type ScoreRange, type WeekSession,
} from "@/lib/sat/engine";
import { cbBankEnabled } from "@/lib/sat/official";
import { isActiveBluebookRef, type BankSource, type BankStatus } from "@/lib/sat/qb-structure";
import { isPlayableQuestion } from "@/lib/sat/rich-html";
import { SKILLS, SKILL_SLUGS, sectionOf, type Section } from "@/lib/sat/skills";
import { SEED_QUESTIONS } from "@/lib/sat/bank-seed";
import { getTier, limitsFor } from "@/server/plans";

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

export const PLAYABLE_WHERE = {
  AND: [
    { NOT: { stem: { contains: "[Figure/graph shown" } } },
    { OR: [{ passage: null }, { NOT: { passage: { contains: "[Figure/graph shown" } } }] },
  ],
};

function safeTimeZone(tz: string | null | undefined): string {
  if (!tz) return "UTC";
  try {
    Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

function dayKeyInTz(d: Date, tz: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTimeZone(tz),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${day}`;
}

function startOfDayInTz(now: Date, tz: string): Date {
  const safe = safeTimeZone(tz);
  const targetKey = dayKeyInTz(now, safe);
  const approxUtc = new Date(`${targetKey}T00:00:00.000Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safe,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(approxUtc);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const localAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  const candidate = new Date(approxUtc.getTime() - (localAsUtc - approxUtc.getTime()));
  return dayKeyInTz(candidate, safe) === targetKey ? candidate : approxUtc;
}

export function cbFilter(source: BankSource = "all") {
  const cbOn = cbBankEnabled();
  if (source === "cb") {
    return cbOn ? { ref: { startsWith: "cb-" } } : { id: "__none__" };
  }
  if (source === "caliber" || !cbOn) {
    return { NOT: { ref: { startsWith: "cb-" } } };
  }
  return {};
}

/** What a student may see before answering: never the answer or explanation. */
export const PUBLIC_Q = {
  id: true, skill: true, difficulty: true, passage: true, stem: true, choicesJson: true,
} as const;

export type PublicQuestion = {
  id: string; skill: string; difficulty: number; passage: string | null; stem: string; choices: string[];
};

export function toPublic(q: { id: string; skill: string; difficulty: number; passage: string | null; stem: string; choicesJson: unknown }): PublicQuestion {
  return { id: q.id, skill: q.skill, difficulty: q.difficulty, passage: q.passage, stem: q.stem, choices: q.choicesJson as string[] };
}

export type ImportItem = {
  ref: string; skill: string; difficulty: number; passage?: string | null; stem: string;
  choices: string[]; answer: string; hint: string; explanation: string;
};

async function importQuestionsTx(tx: TxClient, items: ImportItem[]) {
  let created = 0, updated = 0;
  for (const q of items) {
    const data = {
      skill: q.skill, difficulty: q.difficulty, passage: q.passage ?? null, stem: q.stem,
      choicesJson: q.choices, answer: q.answer, hint: q.hint, explanation: q.explanation, active: true,
    };
    const existing = await tx.satQuestion.findUnique({ where: { ref: q.ref }, select: { id: true } });
    if (existing) {
      await tx.satQuestion.update({ where: { ref: q.ref }, data });
      updated++;
    } else {
      await tx.satQuestion.create({ data: { ref: q.ref, ...data } });
      created++;
    }
  }
  return { created, updated };
}

export async function ensureBank() {
  // Idempotent and concurrency-safe: guarantees the starter bank exists even on simultaneous cold starts.
  const n = await prisma.satQuestion.count();
  if (n > 0) return;
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('sat-bank-import'::text))`;
    const count = await tx.satQuestion.count();
    if (count > 0) return;
    await importQuestionsTx(tx, SEED_QUESTIONS);
  });
}

export async function importQuestions(items: ImportItem[]) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('sat-bank-import'::text))`;
    return importQuestionsTx(tx, items);
  });
}

export async function practiceQuota(userId: string) {
  const [tier, user] = await Promise.all([
    getTier(userId),
    prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } }),
  ]);
  const limit = limitsFor(tier).satQuestionsPerDay;
  const tz = safeTimeZone(user?.timeZone);
  const used = await prisma.satAttempt.count({
    where: { userId, mode: "PRACTICE", createdAt: { gte: startOfDayInTz(new Date(), tz) } },
  });
  return { tier, limit, used, left: Math.max(0, limit - used) };
}

/** Question Bank summary split by Official CB vs Caliber Original, skill, and difficulty. */
export async function bankSummary() {
  await ensureBank();
  const cbOn = cbBankEnabled();
  const rows = await prisma.satQuestion.findMany({
    where: { active: true, ...PLAYABLE_WHERE, ...(cbOn ? {} : { NOT: { ref: { startsWith: "cb-" } } }) },
    select: { ref: true, skill: true, difficulty: true, stem: true, passage: true, choicesJson: true },
  });
  const bySkill = new Map<string, { cb: number; caliber: number; easy: number; medium: number; hard: number; gridIn: number; levels: { cb: [number, number, number]; caliber: [number, number, number] } }>();
  for (const s of SKILLS) {
    bySkill.set(s.slug, { cb: 0, caliber: 0, easy: 0, medium: 0, hard: 0, gridIn: 0, levels: { cb: [0, 0, 0], caliber: [0, 0, 0] } });
  }
  let cbTotal = 0;
  let caliberTotal = 0;
  for (const r of rows) {
    const choices = Array.isArray(r.choicesJson) ? (r.choicesJson as string[]) : [];
    if (!isPlayableQuestion({ stem: r.stem, passage: r.passage, choices })) continue;
    const isCb = r.ref.startsWith("cb-");
    if (isCb) cbTotal++;
    else caliberTotal++;
    const bucket = bySkill.get(r.skill);
    if (!bucket) continue;
    if (isCb) bucket.cb++;
    else bucket.caliber++;
    const lvl = r.difficulty === 1 ? 0 : r.difficulty === 3 ? 2 : 1;
    bucket.levels[isCb ? "cb" : "caliber"][lvl]++;
    if (r.difficulty === 1) bucket.easy++;
    else if (r.difficulty === 3) bucket.hard++;
    else bucket.medium++;
    if (choices.length === 0) bucket.gridIn++;
  }
  return {
    cbEnabled: cbOn,
    cbTotal,
    caliberTotal,
    total: cbTotal + caliberTotal,
    skills: SKILLS.map((s) => ({ ...s, ...bySkill.get(s.slug)! })),
  };
}

/** Per bank (official or Caliber) and skill: questions this student last got right (solved). */
export async function bankProgress(userId: string) {
  const rows = await prisma.satAttempt.findMany({
    where: { userId, question: { active: true, ...PLAYABLE_WHERE, ...cbFilter() } },
    orderBy: { createdAt: "desc" },
    select: { questionId: true, correct: true, question: { select: { skill: true, ref: true } } },
  });
  const seen = new Set<string>();
  const out: Record<"cb" | "caliber", Record<string, { done: number; right: number; attempted: number }>> = { cb: {}, caliber: {} };
  for (const r of rows) {
    if (seen.has(r.questionId)) continue;
    seen.add(r.questionId);
    const bank = r.question.ref.startsWith("cb-") ? out.cb : out.caliber;
    const b = (bank[r.question.skill] ??= { done: 0, right: 0, attempted: 0 });
    b.attempted++;
    if (r.correct === true) {
      b.done++;
      b.right++;
    }
  }
  return out;
}

type PracticeFilters = { source?: BankSource; difficulty?: number | number[] | null; status?: BankStatus; excludeBluebook?: boolean };

async function practiceCandidates(userId: string, skill: string | string[] | null, opts: PracticeFilters, countOnly: boolean) {
  await ensureBank();
  const source = opts.source ?? "all";
  const status = opts.status ?? "all";
  const skills = skill === null ? [] : Array.isArray(skill) ? skill : [skill];
  const difficulties = opts.difficulty == null ? [] : Array.isArray(opts.difficulty) ? opts.difficulty : [opts.difficulty];
  const excludeBluebook = opts.excludeBluebook ?? false;
  const where = {
    active: true,
    ...PLAYABLE_WHERE,
    ...cbFilter(source),
    ...(skills.length ? { skill: { in: skills } } : {}),
    ...(difficulties.length ? { difficulty: { in: difficulties } } : {}),
  };
  let playableRaw: { id: string; ref: string; skill: string }[];
  if (countOnly) {
    const raw = await prisma.satQuestion.findMany({
      where,
      select: { id: true, ref: true, skill: true, stem: true, passage: true, choicesJson: true },
    });
    playableRaw = raw.filter((q) => {
      const choices = Array.isArray(q.choicesJson) ? (q.choicesJson as string[]) : [];
      return isPlayableQuestion({ stem: q.stem, passage: q.passage, choices });
    });
  } else {
    playableRaw = await prisma.satQuestion.findMany({
      where,
      select: { id: true, ref: true, skill: true },
    });
  }
  const all = excludeBluebook ? playableRaw.filter((q) => !isActiveBluebookRef(q.ref)) : playableRaw;
  if (countOnly && status === "all") return all;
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
  const ordered = status === "unseen" ? unseen : status === "missed" ? missed : [...unseen, ...missed, ...right];

  return ordered;
}

export async function countPracticeMatches(userId: string, skills: string[], opts: PracticeFilters) {
  const candidates = await practiceCandidates(userId, skills, opts, true);
  const bySkill: Record<string, number> = {};
  for (const { skill } of candidates) bySkill[skill] = (bySkill[skill] ?? 0) + 1;
  return { matches: candidates.length, bySkill };
}

/** Next practice questions: unseen first, then those missed most recently, never test-only ones. */
export async function nextQuestions(
  userId: string,
  skill: string | string[] | null,
  count: number,
  opts: PracticeFilters = {},
) {
  const ordered = await practiceCandidates(userId, skill, opts, false);
  const picked: PublicQuestion[] = [];
  const batchSize = Math.max(count + 20, 40);
  for (let offset = 0; offset < ordered.length && picked.length < count; offset += batchSize) {
    const candidateIds = ordered.slice(offset, offset + batchSize).map((q) => q.id);
    const full = await prisma.satQuestion.findMany({ where: { id: { in: candidateIds } }, select: PUBLIC_Q });
    const byId = new Map(full.map((q) => [q.id, q]));
    for (const id of candidateIds) {
      const q = byId.get(id);
      if (!q) continue;
      const pub = toPublic(q);
      if (isPlayableQuestion(pub)) {
        picked.push(pub);
        if (picked.length >= count) break;
      }
    }
  }
  return picked;
}

export async function getHint(userId: string, questionId: string) {
  const openTests = await prisma.satTest.findMany({
    where: { userId, status: "IN_PROGRESS" },
    select: { m1Json: true, m2Json: true },
  });
  const inActiveTest = openTests.some((t) => {
    const m1 = Array.isArray(t.m1Json) ? (t.m1Json as string[]) : [];
    const m2 = Array.isArray(t.m2Json) ? (t.m2Json as string[]) : [];
    return m1.includes(questionId) || m2.includes(questionId);
  });
  if (inActiveTest) return null;
  const q = await prisma.satQuestion.findFirst({ where: { id: questionId, active: true, ...cbFilter() }, select: { hint: true } });
  return q?.hint ?? null;
}

export type AnswerResult =
  | { ok: true; correct: boolean; answer: string; explanation: string; attemptId: string; left: number }
  | { ok: false; error: "not_found" | "daily_limit" | "bad_choice"; left?: number };

export async function submitAnswer(
  userId: string,
  input: { questionId: string; chosen: string; timeMs?: number; usedHint?: boolean; mode?: "PRACTICE" | "REVIEW" },
): Promise<AnswerResult> {
  const requestedMode = input.mode ?? "PRACTICE";
  const chosenTrimmed = input.chosen.trim();
  if (!chosenTrimmed || chosenTrimmed.length > 40) return { ok: false, error: "bad_choice" };

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`sat-answer:${userId}`}::text))`;
    const openTests = await tx.satTest.findMany({
      where: { userId, status: "IN_PROGRESS" },
      select: { m1Json: true, m2Json: true },
    });
    const inActiveTest = openTests.some((t) => {
      const m1 = Array.isArray(t.m1Json) ? (t.m1Json as string[]) : [];
      const m2 = Array.isArray(t.m2Json) ? (t.m2Json as string[]) : [];
      return m1.includes(input.questionId) || m2.includes(input.questionId);
    });
    if (inActiveTest) return { ok: false, error: "not_found" };
    const q = await tx.satQuestion.findFirst({ where: { id: input.questionId, active: true, ...cbFilter() } });
    if (!q) return { ok: false, error: "not_found" };

    const choices = Array.isArray(q.choicesJson) ? (q.choicesJson as string[]) : [];
    const isGridIn = choices.length === 0;
    const normalizedChoice = isGridIn ? chosenTrimmed : chosenTrimmed.toUpperCase();
    if (!isGridIn && !["A", "B", "C", "D"].includes(normalizedChoice)) return { ok: false, error: "bad_choice" };

    const now = new Date();
    let effectiveMode: "PRACTICE" | "REVIEW" = "PRACTICE";
    if (requestedMode === "REVIEW") {
      const dueReview = await tx.satReviewItem.findUnique({
        where: { userId_questionId: { userId, questionId: q.id } },
        select: { doneAt: true, dueAt: true },
      });
      if (dueReview && !dueReview.doneAt && dueReview.dueAt <= now) {
        effectiveMode = "REVIEW";
      }
    }

    let left = Infinity;
    if (effectiveMode === "PRACTICE") {
      const sub = await tx.subscription.findUnique({ where: { userId } });
      const user = await tx.user.findUnique({ where: { id: userId }, select: { timeZone: true } });
      const used = await tx.satAttempt.count({
        where: { userId, mode: "PRACTICE", createdAt: { gte: startOfDayInTz(now, safeTimeZone(user?.timeZone)) } },
      });
      const limit = limitsFor(resolveActiveTier(sub)).satQuestionsPerDay;
      if (used >= limit) return { ok: false, error: "daily_limit", left: 0 };
      left = limit - (used + 1);
    }

    const correct = isGridIn ? isGridInCorrect(normalizedChoice, q.answer) : normalizedChoice === q.answer.toUpperCase();
    const attempt = await tx.satAttempt.create({
      data: {
        userId, questionId: q.id, chosen: normalizedChoice, correct, mode: effectiveMode,
        timeMs: Math.max(0, Math.min(Math.round(input.timeMs ?? 0), 30 * 60_000)),
        usedHint: Boolean(input.usedHint),
      },
    });
    await updateReviewTx(tx, userId, q.id, correct, now);
    return { ok: true, correct, answer: q.answer, explanation: q.explanation, attemptId: attempt.id, left: Number.isFinite(left) ? left : 999 };
  });
}

/** Wrong answers enter (or restart) the review queue. Right answers advance an existing item. */
export async function updateReviewTx(tx: TxClient, userId: string, questionId: string, correct: boolean, now: Date) {
  const item = await tx.satReviewItem.findUnique({ where: { userId_questionId: { userId, questionId } } });
  if (!item) {
    if (!correct) {
      await tx.satReviewItem.create({
        data: { userId, questionId, stage: 0, dueAt: new Date(now.getTime() + REVIEW_DAYS[0] * DAY_MS) },
      });
    }
    return;
  }
  // Only advance once the item is due; practicing early does not skip a stage.
  if (correct && item.dueAt > now && !item.doneAt) return;
  const n = nextReview(item.stage, correct, now);
  await tx.satReviewItem.update({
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
    where: { userId, doneAt: null, dueAt: { lte: new Date() }, question: { active: true, ...PLAYABLE_WHERE, ...cbFilter() } },
    orderBy: { dueAt: "asc" },
    take: limit,
    include: { question: { select: { ...PUBLIC_Q } } },
  });
  return items.map((i) => ({ itemId: i.id, stage: i.stage, question: toPublic(i.question) }));
}

export async function reviewCounts(userId: string) {
  const qWhere = { active: true, ...PLAYABLE_WHERE, ...cbFilter() };
  const [due, total] = await Promise.all([
    prisma.satReviewItem.count({ where: { userId, doneAt: null, dueAt: { lte: new Date() }, question: qWhere } }),
    prisma.satReviewItem.count({ where: { userId, doneAt: null, question: qWhere } }),
  ]);
  return { due, total };
}

export async function progress(userId: string) {
  const [user, recentAttempts, total, right, causeGroups, streakRows] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } }),
    prisma.satAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 600,
      select: { correct: true, question: { select: { skill: true } } },
    }),
    prisma.satAttempt.count({ where: { userId } }),
    prisma.satAttempt.count({ where: { userId, correct: true } }),
    prisma.satAttempt.groupBy({
      by: ["errorCause"],
      where: { userId, correct: false, errorCause: { not: null } },
      _count: { _all: true },
    }),
    prisma.satAttempt.findMany({
      where: { userId, createdAt: { gte: new Date(Date.now() - 405 * DAY_MS) } },
      select: { createdAt: true },
    }),
  ]);
  const bySkill = SKILLS.map((s) => {
    const rows = recentAttempts.filter((a) => a.question.skill === s.slug);
    const m = mastery(rows.map((r) => r.correct));
    // Mastery weights the latest responses. The bank displays a plain percentage instead.
    const recent = rows.slice(0, 10);
    const recentAccuracy = recent.length ? Math.round(100 * recent.filter((r) => r.correct).length / recent.length) : null;
    return { ...s, attempts: rows.length, recentAccuracy, ...m };
  });
  const tz = safeTimeZone(user?.timeZone);
  const todayKey = dayKeyInTz(new Date(), tz);
  const dayStrings = new Set(streakRows.map((a) => dayKeyInTz(a.createdAt, tz)));
  const [ty, tm, td] = todayKey.split("-").map(Number);
  let streak = 0;
  for (let t = Date.UTC(ty, tm - 1, td); ; t -= DAY_MS) {
    const k = new Date(t).toISOString().slice(0, 10);
    if (dayStrings.has(k)) streak++;
    else if (streak > 0 || k !== todayKey) break;
    if (streak > 400) break;
  }
  const causes: Record<string, number> = {};
  for (const g of causeGroups) {
    if (g.errorCause) causes[g.errorCause] = g._count._all;
  }
  return { bySkill, streak, causes, total, accuracy: total ? Math.round((right / total) * 100) : null };
}

/* ---------------- Practice tests: two adaptive modules per section ---------------- */

export const MODULE_SIZE = 4;
export type TestLength = "short" | "full";
export const FULL_MODULE_SIZE = { RW: 27, MATH: 22 } as const;

/* Math modules end with student-produced responses, about a quarter of them, as on test day. */
const SPR_SHARE = 0.27;

async function pickQuestionsTx(tx: TxClient, section: Section, difficulties: number[], exclude: string[], n: number) {
  const skills = SKILL_SLUGS.filter((s) => sectionOf(s) === section);
  const pool = await tx.satQuestion.findMany({
    where: {
      active: true,
      ...PLAYABLE_WHERE,
      ...cbFilter(),
      skill: { in: skills },
      difficulty: { in: difficulties },
      id: { notIn: exclude },
    },
    select: { id: true, stem: true, passage: true, choicesJson: true },
  });
  const playable = pool.filter((q) => {
    const choices = Array.isArray(q.choicesJson) ? (q.choicesJson as string[]) : [];
    return isPlayableQuestion({ stem: q.stem, passage: q.passage, choices });
  });
  const mcq = shuffle(
    playable.filter((q) => Array.isArray(q.choicesJson) && q.choicesJson.length === 4),
  );
  if (section !== "MATH") return mcq.slice(0, n).map((q) => q.id);
  const spr = shuffle(playable.filter((q) => Array.isArray(q.choicesJson) && q.choicesJson.length === 0));
  const wantSpr = Math.min(spr.length, Math.floor(n * SPR_SHARE));
  const mcqPicked = mcq.slice(0, n - wantSpr);
  const sprPicked = spr.slice(0, n - mcqPicked.length);
  return [...mcqPicked, ...sprPicked].map((q) => q.id);
}

export async function startTest(userId: string, section: Section, length: TestLength = "short") {
  await ensureBank();
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`sat-test-start:${userId}`}::text))`;
    const open = await tx.satTest.findFirst({ where: { userId, status: "IN_PROGRESS" } });
    if (open) return { ok: true as const, id: open.id, resumed: true };
    const sub = await tx.subscription.findUnique({ where: { userId } });
    const count = await tx.satTest.count({ where: { userId, status: { not: "DIAGNOSTIC" } } });
    const limit = limitsFor(resolveActiveTier(sub)).practiceTests;
    if (count >= limit) {
      let allowPairedMath = false;
      if (limit === 1 && count === 1 && section === "MATH" && length === "full") {
        const existing = await tx.satTest.findMany({
          where: { userId, status: { not: "DIAGNOSTIC" } },
          select: { section: true, status: true, m1Json: true, finishedAt: true },
        });
        const hasMathFull = existing.some(
          (t) => t.section === "MATH" && Array.isArray(t.m1Json) && t.m1Json.length > MODULE_SIZE,
        );
        const recentRwFull = existing.some(
          (t) =>
            t.section === "RW" &&
            t.status === "DONE" &&
            Array.isArray(t.m1Json) &&
            t.m1Json.length > MODULE_SIZE &&
            t.finishedAt !== null &&
            Date.now() - t.finishedAt.getTime() <= DAY_MS,
        );
        allowPairedMath = recentRwFull && !hasMathFull;
      }
      if (!allowPairedMath) return { ok: false as const, error: "plan_limit" as const };
    }

    let m1: string[];
    if (length === "full") {
      const skills = SKILL_SLUGS.filter((s) => sectionOf(s) === section);
      const sectionPool = await tx.satQuestion.findMany({
        where: { active: true, ...PLAYABLE_WHERE, ...cbFilter(), skill: { in: skills } },
        select: { id: true, stem: true, passage: true, choicesJson: true },
      });
      const totalPlayable = sectionPool.filter((q) => {
        const choices = Array.isArray(q.choicesJson) ? (q.choicesJson as string[]) : [];
        return (
          (choices.length === 4 || (section === "MATH" && choices.length === 0)) &&
          isPlayableQuestion({ stem: q.stem, passage: q.passage, choices })
        );
      }).length;
      const target = Math.min(FULL_MODULE_SIZE[section], Math.floor(totalPlayable / 2));
      if (target < MODULE_SIZE) return { ok: false as const, error: "not_enough_questions" as const };
      m1 = await pickQuestionsTx(tx, section, [1, 2], [], target);
      if (m1.length < target) {
        const extra = await pickQuestionsTx(tx, section, [3], m1, target - m1.length);
        m1 = [...m1, ...extra];
      }
      if (m1.length < MODULE_SIZE) return { ok: false as const, error: "not_enough_questions" as const };
    } else {
      m1 = await pickQuestionsTx(tx, section, [1, 2], [], MODULE_SIZE);
      if (m1.length < MODULE_SIZE) return { ok: false as const, error: "not_enough_questions" as const };
    }
    const t = await tx.satTest.create({ data: { userId, section, m1Json: m1 } });
    return { ok: true as const, id: t.id, resumed: false };
  });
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
    id: t.id,
    status: t.status,
    section: t.section as Section,
    module: moduleNo,
    length: (m1.length > MODULE_SIZE ? "full" : "short") as TestLength,
    route: t.route,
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
  const raw = chosen.trim().replace(/[\u2212\u2013]/g, "-");
  if (raw.length > 6) return { ok: false as const, error: "bad_choice" as const };
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`sat-test:${id}`}::text))`;
    const t = await tx.satTest.findFirst({ where: { id, userId, status: "IN_PROGRESS" } });
    if (!t) return { ok: false as const, error: "not_found" as const };
    const live = ((t.m2Json as string[] | null) ?? (t.m1Json as string[]));
    if (!live.includes(questionId)) return { ok: false as const, error: "not_in_module" as const };
    const q = await tx.satQuestion.findUnique({ where: { id: questionId }, select: { choicesJson: true } });
    const isGridIn = Array.isArray(q?.choicesJson) && q.choicesJson.length === 0;
    const given = isGridIn ? raw : raw.toUpperCase();
    /* An empty answer clears it, so a response you erased isn't graded. */
    if (given) {
      if (isGridIn) {
        const maxLen = given.startsWith("-") ? 6 : 5;
        if (given.length > maxLen || !isValidSprAnswer(given)) {
          return { ok: false as const, error: "bad_choice" as const };
        }
      } else if (!["A", "B", "C", "D"].includes(given)) {
        return { ok: false as const, error: "bad_choice" as const };
      }
    }
    const answers = { ...(t.answersJson as Record<string, string>) };
    if (given) answers[questionId] = given;
    else delete answers[questionId];
    await tx.satTest.update({ where: { id }, data: { answersJson: answers } });
    return { ok: true as const };
  });
}

export async function submitModule(userId: string, id: string, expectedModule?: number) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`sat-test:${id}`}::text))`;
    const t = await tx.satTest.findFirst({ where: { id, userId, status: "IN_PROGRESS" } });
    if (!t) return { ok: false as const, error: "not_found" as const };
    const answers = t.answersJson as Record<string, string>;
    const m1 = t.m1Json as string[];
    const m2 = t.m2Json as string[] | null;
    const currentModule = m2 ? 2 : 1;
    if (expectedModule !== undefined && currentModule !== expectedModule) {
      return { ok: false as const, error: "module_mismatch" as const };
    }
    /* One check for both kinds: a letter must match; a typed response matches by value (7/2 = 3.5). */
    const keyTx = async (ids: string[]) => {
      const rows = await tx.satQuestion.findMany({ where: { id: { in: ids } }, select: { id: true, answer: true, choicesJson: true } });
      const key = new Map(rows.map((r) => [r.id, r]));
      return (qid: string, given: string | undefined | null) => {
        const r = key.get(qid);
        if (!r || !given) return false;
        const grid = Array.isArray(r.choicesJson) && r.choicesJson.length === 0;
        return grid ? isGridInCorrect(given, r.answer) : given.toUpperCase() === r.answer.toUpperCase();
      };
    };

    if (!m2) {
      const k = await keyTx(m1);
      const correct = m1.filter((q) => k(q, answers[q])).length;
      const route = routeModule2(correct, m1.length);
      const target = Math.max(MODULE_SIZE, m1.length);
      let next = await pickQuestionsTx(tx, t.section as Section, route === "HARD" ? [3, 2] : [1, 2], m1, target);
      if (next.length < target) {
        const extra = await pickQuestionsTx(tx, t.section as Section, [1, 2, 3], [...m1, ...next], target - next.length);
        next = [...next, ...extra];
      }
      if (next.length === 0) return { ok: false as const, error: "not_enough_questions" as const };
      await tx.satTest.update({ where: { id }, data: { m2Json: next, route } });
      return { ok: true as const, done: false as const, route };
    }

    const all = [...m1, ...m2];
    const k = await keyTx(all);
    const correctIds = all.filter((q) => k(q, answers[q]));
    const score = estimateSectionScore(correctIds.length, all.length, (t.route as "HARD" | "EASY") ?? "EASY");
    const now = new Date();
    await tx.satTest.update({ where: { id }, data: { status: "DONE", finishedAt: now, scoreEstimate: score } });
    for (const q of all) {
      const chosen = answers[q] ?? null;
      if (chosen === null) continue;
      const correct = k(q, chosen);
      await tx.satAttempt.create({ data: { userId, questionId: q, chosen, correct, mode: "TEST", testId: id } });
      await updateReviewTx(tx, userId, q, correct, now);
    }
    return { ok: true as const, done: true as const, scoreEstimate: score, correct: correctIds.length, total: all.length };
  });
}

/** How many questions a finished test or check had, for its score range. */
function testQuestionCount(t: { m1Json: unknown; m2Json: unknown }): number {
  const a = Array.isArray(t.m1Json) ? t.m1Json.length : 0;
  const b = Array.isArray(t.m2Json) ? t.m2Json.length : 0;
  return a + b;
}

export function rangeOf(t: { scoreEstimate: number | null; m1Json: unknown; m2Json: unknown }): ScoreRange | null {
  return t.scoreEstimate == null ? null : scoreRange(t.scoreEstimate, testQuestionCount(t));
}

export async function listTests(userId: string) {
  const rows = await prisma.satTest.findMany({
    where: { userId }, orderBy: { startedAt: "desc" }, take: 20,
    select: { id: true, status: true, section: true, scoreEstimate: true, startedAt: true, finishedAt: true, m1Json: true, m2Json: true },
  });
  return rows.map(({ m1Json, m2Json, ...t }) => ({ ...t, range: rangeOf({ scoreEstimate: t.scoreEstimate, m1Json, m2Json }) }));
}

/**
 * Latest range per section (issue 63). A finished practice test wins; the free check counts
 * only until the first test of that section. The total appears once both sections have one.
 */
export async function latestRanges(userId: string): Promise<{ RW?: ScoreRange; MATH?: ScoreRange; total?: ScoreRange; fromCheck: boolean }> {
  const rows = await prisma.satTest.findMany({
    where: { userId, status: { in: ["DONE", "DIAGNOSTIC"] }, scoreEstimate: { not: null }, finishedAt: { not: null } },
    orderBy: { finishedAt: "desc" },
    select: { section: true, status: true, scoreEstimate: true, m1Json: true, m2Json: true },
  });
  const out: { RW?: ScoreRange; MATH?: ScoreRange; total?: ScoreRange; fromCheck: boolean } = { fromCheck: false };
  for (const section of ["RW", "MATH"] as const) {
    const mine = rows.filter((r) => r.section === section);
    const pick = mine.find((r) => r.status === "DONE") ?? mine[0];
    const r = pick ? rangeOf(pick) : null;
    if (r) {
      out[section] = r;
      if (pick!.status === "DIAGNOSTIC") out.fromCheck = true;
    }
  }
  if (out.RW && out.MATH) out.total = totalRange(out.RW, out.MATH);
  return out;
}

/**
 * This week's SAT sessions (issue 64). Skills are ranked from answers before this week, so the
 * plan holds still while the student works through it; progress is this week's answers.
 */
export async function weekPlan(userId: string, opts: { targetScore: number | null; testDate: Date | null; currentScore: number | null; reviewDue: number }) {
  const start = weekStartUtc();
  const [before, week, tests, lastTest] = await Promise.all([
    prisma.satAttempt.findMany({
      where: { userId, createdAt: { lt: start } }, orderBy: { createdAt: "desc" }, take: 600,
      select: { correct: true, question: { select: { skill: true } } },
    }),
    prisma.satAttempt.findMany({
      where: { userId, createdAt: { gte: start } },
      select: { mode: true, question: { select: { skill: true } } },
    }),
    prisma.satTest.count({ where: { userId, status: "DONE", finishedAt: { gte: start } } }),
    prisma.satTest.findFirst({ where: { userId, status: "DONE" }, orderBy: { finishedAt: "desc" }, select: { finishedAt: true } }),
  ]);
  const skills = SKILLS.map((s) => {
    const rows = before.filter((a) => a.question.skill === s.slug);
    return { slug: s.slug, name: s.name, attempts: rows.length, pct: mastery(rows.map((r) => r.correct)).pct };
  });
  const plan = studyPlan({ currentScore: opts.currentScore, targetScore: opts.targetScore, testDate: opts.testDate });
  const recent = lastTest?.finishedAt ? Date.now() - lastTest.finishedAt.getTime() < 28 * DAY_MS : false;
  const sessions: WeekSession[] = weeklySessions({ perDay: plan.perDay, skills, reviewDue: opts.reviewDue, hasRecentTest: recent || tests > 0 });
  const bySkill: Record<string, number> = {};
  let reviewed = 0;
  for (const a of week) {
    if (a.mode === "REVIEW") reviewed++;
    else if (a.mode === "PRACTICE") bySkill[a.question.skill] = (bySkill[a.question.skill] ?? 0) + 1;
  }
  const withDone = sessions.map((s) => ({ ...s, done: sessionDone(s, { bySkill, reviewed, testsFinished: tests }), progress: s.kind === "practice" ? Math.min(s.questions, bySkill[s.skill ?? ""] ?? 0) : null }));
  return { weekStart: start, sessions: withDone, doneCount: withDone.filter((s) => s.done).length, plan };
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
