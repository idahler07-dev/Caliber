import { prisma } from "@/lib/db";
import { diagnosticEstimate, domainReport, formatRange, shuffle, totalRange, type DomainRow, type ScoreRange } from "@/lib/sat/engine";
import { isPlayableQuestion } from "@/lib/sat/rich-html";
import { SKILLS, type Section } from "@/lib/sat/skills";
import { cbFilter, ensureBank, PLAYABLE_WHERE, PUBLIC_Q, toPublic, updateReviewTx, type PublicQuestion } from "@/server/sat";

/** Free SAT check (issue 62): 3 questions per domain, one of each difficulty where the bank has it. 24 in all. */
import { DIAGNOSTIC_PER_SKILL } from "@/lib/sat/diagnostic";
export { DIAGNOSTIC_MINUTES, DIAGNOSTIC_PER_SKILL } from "@/lib/sat/diagnostic";

export type DiagnosticResult = {
  sections: { section: Section; range: ScoreRange; label: string; correct: number; total: number }[];
  total: { range: ScoreRange; label: string } | null;
  domains: DomainRow[];
  answered: number;
  questions: number;
};

/** Picks the question ids. Multiple-choice only, respecting the CB_BANK switch. */
export async function pickDiagnosticIds(rand: () => number = Math.random): Promise<string[]> {
  await ensureBank();
  const pool = await prisma.satQuestion.findMany({
    where: {
      active: true,
      ...PLAYABLE_WHERE,
      ...cbFilter(),
    },
    select: { id: true, skill: true, difficulty: true, stem: true, passage: true, choicesJson: true },
  });
  const mcq = pool.filter((q) => {
    const choices = Array.isArray(q.choicesJson) ? (q.choicesJson as string[]) : [];
    return choices.length === 4 && isPlayableQuestion({ stem: q.stem, passage: q.passage, choices });
  });
  const ids: string[] = [];
  for (const s of SKILLS) {
    const mine = mcq.filter((q) => q.skill === s.slug);
    const picked: string[] = [];
    for (const d of [1, 2, 3]) {
      const one = shuffle(mine.filter((q) => q.difficulty === d && !picked.includes(q.id)), rand)[0];
      if (one) picked.push(one.id);
    }
    for (const q of shuffle(mine.filter((x) => !picked.includes(x.id)), rand)) {
      if (picked.length >= DIAGNOSTIC_PER_SKILL) break;
      picked.push(q.id);
    }
    ids.push(...picked);
  }
  return ids;
}

/** One question, never with its answer. Only ids carried by a valid token reach here. */
export async function diagnosticQuestion(id: string): Promise<PublicQuestion | null> {
  const q = await prisma.satQuestion.findFirst({ where: { id, active: true, ...cbFilter() }, select: PUBLIC_Q });
  return q ? toPublic(q) : null;
}

export async function gradeDiagnostic(ids: string[], answers: Record<string, string>): Promise<DiagnosticResult> {
  const rows = await prisma.satQuestion.findMany({ where: { id: { in: ids } }, select: { id: true, skill: true, difficulty: true, answer: true } });
  const items = rows.map((r) => ({ skill: r.skill, difficulty: r.difficulty, correct: answers[r.id] === r.answer, section: SKILLS.find((s) => s.slug === r.skill)?.section }));
  const sections: DiagnosticResult["sections"] = [];
  for (const section of ["RW", "MATH"] as const) {
    const mine = items.filter((i) => i.section === section);
    const range = diagnosticEstimate(mine);
    if (range) sections.push({ section, range, label: formatRange(range), correct: mine.filter((i) => i.correct).length, total: mine.length });
  }
  const rw = sections.find((s) => s.section === "RW");
  const math = sections.find((s) => s.section === "MATH");
  const total = rw && math ? totalRange(rw.range, math.range) : null;
  return {
    sections,
    total: total ? { range: total, label: formatRange(total) } : null,
    domains: domainReport(items),
    answered: Object.keys(answers).length,
    questions: ids.length,
  };
}

/**
 * Saves a signed-out result into the student's account: each answer becomes a practice
 * attempt (so skills and the review queue start from it) and each section a finished
 * check that shows as the current estimate until a practice test replaces it.
 * Claiming the same result twice does nothing the second time.
 */
export async function claimDiagnostic(userId: string, ids: string[], answers: Record<string, string>) {
  const rows = await prisma.satQuestion.findMany({ where: { id: { in: ids } }, select: { id: true, skill: true, difficulty: true, answer: true } });
  if (rows.length === 0) return { ok: false as const, error: "not_found" as const };
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`sat-diagnostic:${userId}`}::text))`;
    const sortedKey = (arr: string[]) => [...new Set(arr)].sort().join(",");
    const targetKey = sortedKey(ids);
    const already = await tx.satTest.findMany({ where: { userId, status: "DIAGNOSTIC" }, select: { m1Json: true, startedAt: true } });
    const byBatch = new Map<string, string[]>();
    for (const t of already) {
      const k = t.startedAt.toISOString();
      const prev = Array.isArray(t.m1Json) ? (t.m1Json as string[]) : [];
      byBatch.set(k, [...(byBatch.get(k) ?? []), ...prev]);
    }
    if (targetKey && [...byBatch.values()].some((batch) => batch.length > 0 && sortedKey(batch) === targetKey)) {
      return { ok: true as const, claimed: false };
    }
    const now = new Date();
    for (const section of ["RW", "MATH"] as const) {
      const mine = rows.filter((r) => SKILLS.find((s) => s.slug === r.skill)?.section === section);
      const range = diagnosticEstimate(mine.map((r) => ({ difficulty: r.difficulty, correct: answers[r.id] === r.answer })));
      if (!range) continue;
      const t = await tx.satTest.create({
        data: {
          userId, section, status: "DIAGNOSTIC", m1Json: mine.map((r) => r.id),
          answersJson: Object.fromEntries(mine.filter((r) => answers[r.id]).map((r) => [r.id, answers[r.id]])),
          scoreEstimate: range.mid, startedAt: now, finishedAt: now,
        },
      });
      // Saved as test answers so they feed skills and review without using up today's free practice.
      for (const r of mine) {
        const chosen = answers[r.id] ?? null;
        if (chosen === null) continue;
        const correct = chosen === r.answer;
        await tx.satAttempt.create({ data: { userId, questionId: r.id, chosen, correct, mode: "TEST", testId: t.id } });
        await updateReviewTx(tx, userId, r.id, correct, now);
      }
    }
    return { ok: true as const, claimed: true };
  });
}
