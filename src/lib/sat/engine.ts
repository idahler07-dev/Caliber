/** Pure SAT practice logic. No database, no network. */

import { SKILLS, type Section } from "./skills";

export const REVIEW_DAYS = [1, 3, 7, 21] as const;
export const DAY_MS = 86_400_000;

export const ERROR_CAUSES = ["concept", "careless", "time", "guess"] as const;
export type ErrorCause = (typeof ERROR_CAUSES)[number];

/**
 * Next state of a review item after the student reviews it.
 * Wrong answers restart at stage 0 (due in 1 day). Right answers move up a
 * stage; after the last stage (21 days) the item is finished (done = true).
 */
export function nextReview(
  stage: number,
  correct: boolean,
  now: Date,
): { stage: number; dueAt: Date; done: boolean } {
  if (!correct) {
    return { stage: 0, dueAt: new Date(now.getTime() + REVIEW_DAYS[0] * DAY_MS), done: false };
  }
  const cur = Number.isFinite(stage) ? Math.max(0, Math.floor(stage)) : 0;
  const next = cur + 1;
  if (next >= REVIEW_DAYS.length) {
    return { stage: REVIEW_DAYS.length - 1, dueAt: now, done: true };
  }
  return { stage: next, dueAt: new Date(now.getTime() + REVIEW_DAYS[next] * DAY_MS), done: false };
}

export type MasteryLabel = "Not started" | "Learning" | "Improving" | "Strong";

/** Mastery from a skill's attempts, newest first. Last 10 count; newer count more. */
export function mastery(correctNewestFirst: boolean[]): { pct: number | null; label: MasteryLabel } {
  const recent = correctNewestFirst.slice(0, 10);
  if (recent.length === 0) return { pct: null, label: "Not started" };
  let num = 0;
  let den = 0;
  recent.forEach((c, i) => {
    const w = 10 - i;
    den += w;
    if (c) num += w;
  });
  const pct = Math.round((num / den) * 100);
  const label: MasteryLabel =
    recent.length < 3 ? "Learning" : pct >= 80 ? "Strong" : pct >= 55 ? "Improving" : "Learning";
  return { pct, label };
}

/** Adaptive routing: do well on module 1 and you get the harder module 2. */
export function routeModule2(correct: number, total: number): "HARD" | "EASY" {
  if (!Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return "EASY";
  return correct / total >= 0.7 ? "HARD" : "EASY";
}

/**
 * Section score estimate on the 200 to 800 scale. A rough guide, not an official score:
 * the easier module 2 caps near 640, the harder one starts near 460.
 */
export function estimateSectionScore(
  correct: number,
  total: number,
  route: "HARD" | "EASY",
): number {
  if (!Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return 200;
  const raw = Math.max(0, Math.min(1, correct / total));
  const score = route === "HARD" ? 460 + 340 * raw : 200 + 440 * raw;
  return Math.round(score / 10) * 10;
}

export type StudyPlan = {
  weeksLeft: number | null;
  perDay: number;
  gap: number | null;
  message: string;
};

/** Simple, honest plan: more points to gain and less time means more questions a day. */
export function studyPlan(opts: {
  currentScore: number | null;
  targetScore: number | null;
  testDate: Date | null;
  now?: Date;
}): StudyPlan {
  const now = opts.now ?? new Date();
  const validDate = opts.testDate && Number.isFinite(opts.testDate.getTime()) ? opts.testDate : null;
  const weeksLeft = validDate
    ? Math.max(0, Math.ceil((validDate.getTime() - now.getTime()) / (7 * DAY_MS)))
    : null;
  const cur = opts.currentScore != null && Number.isFinite(opts.currentScore) ? opts.currentScore : null;
  const tgt = opts.targetScore != null && Number.isFinite(opts.targetScore) ? opts.targetScore : null;
  const gap = cur != null && tgt != null ? Math.max(0, tgt - cur) : null;
  let perDay = 15;
  if (gap != null && weeksLeft != null && weeksLeft > 0) {
    // About 60 points per 4 weeks at a steady pace is a reasonable guess.
    const weeksNeeded = Math.ceil(gap / 15);
    perDay = Math.min(40, Math.max(10, Math.round(15 * (weeksNeeded / weeksLeft))));
  }
  let message: string;
  if (weeksLeft === 0) message = "Your test date has passed. Set a new date to get a plan.";
  else if (cur != null && tgt != null && cur > tgt)
    message = "You are above your target. Keep practicing to stay sharp.";
  else if (gap === 0) message = "You are at your target. Keep practicing to stay there.";
  else if (gap != null && weeksLeft != null)
    message = `About ${perDay} questions a day for ${weeksLeft} week${weeksLeft === 1 ? "" : "s"}, plus your review items.`;
  else message = "Set a target score and a test date to get a plan. For now, aim for 15 questions a day.";
  return { weeksLeft, perDay, gap, message };
}

/** Where a score sits against a college's middle 50% range. */
export function scoreVsRange(
  score: number,
  sat25: number | null,
  sat75: number | null,
): "below" | "within" | "above" | "unknown" {
  if (
    !Number.isFinite(score) ||
    sat25 == null ||
    sat75 == null ||
    !Number.isFinite(sat25) ||
    !Number.isFinite(sat75) ||
    sat25 > sat75
  ) {
    return "unknown";
  }
  if (score < sat25) return "below";
  if (score > sat75) return "above";
  return "within";
}

/** Fisher-Yates with an injectable random so it can be tested. */
export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Built-in calculator: safe arithmetic, no eval ---------- */

/** Evaluates + - * / ^ ( ) and decimals. Returns null for anything invalid. */
export function calc(expr: string): number | null {
  const s = expr.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/");
  if (!s || s.length > 100 || !/^[0-9+\-*/^().]+$/.test(s)) return null;
  let i = 0;
  const peek = () => s[i];
  function number(): number | null {
    const m = /^\d*\.?\d+(?:\.)?/.exec(s.slice(i));
    if (!m) return null;
    i += m[0].length;
    const n = Number(m[0]);
    return Number.isFinite(n) ? n : null;
  }
  function primary(): number | null {
    if (peek() === "(") {
      i++;
      const v = expression();
      if (v === null || peek() !== ")") return null;
      i++;
      return v;
    }
    if (peek() === "-") {
      i++;
      const v = power();
      return v === null ? null : -v;
    }
    if (peek() === "+") {
      i++;
      return power();
    }
    return number();
  }
  function power(): number | null {
    const base = primary();
    if (base === null) return null;
    if (peek() === "^") {
      i++;
      const exp = power();
      if (exp === null) return null;
      const r = Math.pow(base, exp);
      return Number.isFinite(r) ? r : null;
    }
    return base;
  }
  function term(): number | null {
    let v = power();
    while (v !== null && (peek() === "*" || peek() === "/")) {
      const op = s[i++];
      const r = power();
      if (r === null) return null;
      if (op === "/" && r === 0) return null;
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function expression(): number | null {
    let v = term();
    while (v !== null && (peek() === "+" || peek() === "-")) {
      const op = s[i++];
      const r = term();
      if (r === null) return null;
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  const out = expression();
  if (out === null || i !== s.length || !Number.isFinite(out)) return null;
  return Math.round(out * 1e9) / 1e9;
}

type Rational = { num: bigint; den: bigint };

const SPR_RE = /^(-?)(\d+|\d*\.\d+|\d+\/\d+)$/;

function normalizeMinus(v: string): string {
  return v.replace(/[\u2212\u2013]/g, "-");
}

function bigGcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

function parseSprRational(raw: string): Rational | null {
  const m = SPR_RE.exec(raw);
  if (!m) return null;
  const neg = m[1] === "-";
  const body = m[2]!;
  let num: bigint;
  let den: bigint;
  if (body.includes("/")) {
    const [a, b] = body.split("/");
    num = BigInt(a!);
    den = BigInt(b!);
    if (den === 0n) return null;
  } else if (body.includes(".")) {
    const [intPart, fracPart] = body.split(".");
    den = 10n ** BigInt(fracPart!.length);
    num = BigInt((intPart || "0") + fracPart!);
  } else {
    num = BigInt(body);
    den = 1n;
  }
  if (neg && num !== 0n) num = -num;
  const g = bigGcd(num, den);
  return { num: num / g, den: den / g };
}

function isNonTerminatingRational(r: Rational): boolean {
  let d = r.den;
  while (d % 2n === 0n) d /= 2n;
  while (d % 5n === 0n) d /= 5n;
  return d > 1n;
}

function matchesNonTerminatingApprox(given: string, expected: Rational): boolean {
  const m = /^(-?)(\d*)\.(\d+)$/.exec(given);
  if (!m) return false;
  const neg = m[1] === "-";
  const intStr = m[2]!;
  const fracStr = m[3]!;
  // Only accept full-width 5-char positive / 6-char negative SPR entries.
  const maxWidth = neg ? 6 : 5;
  if (given.length !== maxWidth) return false;
  // Signs must match.
  if (neg !== (expected.num < 0n)) return false;
  // Count significant digits (strip leading zeros).
  const allDigits = (intStr + fracStr).replace(/^0+/, "");
  const sigDigits = allDigits.length;
  // Accept 4-sig-fig entries, or .0xxx entries (4 digits after dot with no leading integer digit).
  if (sigDigits !== 4 && !(intStr === "" && fracStr.length === 4)) return false;
  const absNum = expected.num < 0n ? -expected.num : expected.num;
  const scale = 10n ** BigInt(fracStr.length);
  const scaled = absNum * scale;
  const trunc = scaled / expected.den;
  const round = (scaled * 2n + expected.den) / (2n * expected.den);
  const givenScaled = BigInt((intStr || "0") + fracStr);
  if (givenScaled === 0n) return false;
  return givenScaled === trunc || givenScaled === round;
}

function normalizeSprToken(raw: string): string | null {
  const s = normalizeMinus(raw).trim();
  if (!s || s.length > 40) return null;
  // Reject internal whitespace between digits or around decimals (e.g. mixed numbers "1 1/2");
  // allow optional whitespace around "/" and directly after a leading "-".
  if (/\d\s+\d|\.\s+\d|\d\s+\./.test(s)) return null;
  return s.replace(/\s*\/\s*/g, "/").replace(/^-\s+/, "-").toLowerCase();
}

function splitExpectedAnswers(expectedRaw: string): string[] {
  const out: string[] = [];
  const parts = normalizeMinus(expectedRaw).split(/;|\bor\b|,\s+/i);
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (!trimmed.includes(",")) {
      out.push(trimmed);
      continue;
    }
    // Multi-group thousands-formatted number (e.g. "1,000,000") or single group with leading zero (e.g. "1,000", "2,000").
    if (/^-?\d{1,3}(?:,\d{3}){2,}(?:\.\d+)?$/.test(trimmed) || /^-?\d{1,3},0\d{2}(?:\.\d+)?$/.test(trimmed)) {
      out.push(trimmed.replace(/,/g, ""));
      continue;
    }
    for (const sub of trimmed.split(",")) {
      const s = sub.trim();
      if (s) out.push(s);
    }
  }
  return out;
}

/** Validates student-produced response (grid-in) syntax strictly (no expressions, zero denominators, or trailing dots). */
export function isValidSprAnswer(raw: string): boolean {
  const norm = normalizeSprToken(raw);
  if (!norm) return false;
  return parseSprRational(norm) !== null;
}

/** Matches student-produced response (grid-in) answers against comma/or-separated accepted values and fractions. */
export function isGridInCorrect(givenRaw: string, expectedRaw: string): boolean {
  const given = normalizeSprToken(givenRaw);
  if (!given) return false;
  const gRat = parseSprRational(given);
  if (!gRat) return false;

  const alts = splitExpectedAnswers(expectedRaw).map(normalizeSprToken).filter((x): x is string => x !== null);
  for (const alt of alts) {
    const aRat = parseSprRational(alt);
    if (!aRat) continue;
    if (gRat.num === aRat.num && gRat.den === aRat.den) return true;
    if (isNonTerminatingRational(aRat) && matchesNonTerminatingApprox(given, aRat)) return true;
  }
  return false;
}

/* ---------- Honest score ranges (issue 63) ---------- */

export type ScoreRange = { low: number; high: number; mid: number };

const roundTo10 = (n: number) => Math.round(n / 10) * 10;
const clampScore = (n: number) => Math.max(200, Math.min(800, n));

/**
 * The range a section estimate could reasonably sit in. Fewer questions means a wider range:
 * the half-width follows the spread of a pass rate over `answered` questions on the 200 to 800
 * scale, and never goes below 30 points because the estimate itself is only a model.
 */
export function scoreRange(mid: number, answered: number): ScoreRange {
  const safeAnswered = Number.isFinite(answered) ? answered : 1;
  const n = Math.max(1, safeAnswered);
  const half = Math.max(30, roundTo10((600 * 0.5) / Math.sqrt(n)));
  const safeMid = Number.isFinite(mid) ? mid : 500;
  const m = clampScore(roundTo10(safeMid));
  return { low: clampScore(m - half), high: clampScore(m + half), mid: m };
}

/** Total (400 to 1600) range from two section ranges. Section errors partly cancel, so the half-width is the root of the sum of squares. */
export function totalRange(rw: ScoreRange, math: ScoreRange): ScoreRange {
  const mid = rw.mid + math.mid;
  const half = roundTo10(Math.sqrt(((rw.high - rw.low) / 2) ** 2 + ((math.high - math.low) / 2) ** 2));
  return { low: Math.max(400, mid - half), high: Math.min(1600, mid + half), mid };
}

export function formatRange(r: ScoreRange): string {
  return r.low === r.high ? String(r.mid) : `${r.low} to ${r.high}`;
}

export type DomainRow = { slug: string; name: string; section: Section; correct: number; total: number; pct: number | null };

/** Correct out of total per content domain, in the College Board's order. Domains with no questions are left out. */
export function domainReport(items: { skill: string; correct: boolean }[]): DomainRow[] {
  return SKILLS.map((s) => {
    const mine = items.filter((i) => i.skill === s.slug);
    const correct = mine.filter((i) => i.correct).length;
    return { slug: s.slug, name: s.name, section: s.section, correct, total: mine.length, pct: mine.length ? Math.round((correct / mine.length) * 100) : null };
  }).filter((r) => r.total > 0);
}

/* ---------- Free diagnostic (issue 62) ---------- */

/**
 * Section estimate from a short, non-adaptive check. Harder questions count more
 * (1, 2 or 3 points by difficulty), so getting only the easy ones right lands lower.
 */
export function diagnosticEstimate(items: { difficulty: number; correct: boolean }[]): ScoreRange | null {
  const valid = items.filter((i) => Number.isFinite(i.difficulty));
  if (valid.length === 0) return null;
  let got = 0;
  let max = 0;
  for (const i of valid) {
    const w = Math.min(3, Math.max(1, i.difficulty));
    max += w;
    if (i.correct) got += w;
  }
  if (max <= 0) return null;
  return scoreRange(200 + 600 * (got / max), valid.length);
}

/* ---------- Weekly study plan (issue 64) ---------- */

export type WeekSession = {
  key: string;
  kind: "review" | "practice" | "test";
  title: string;
  detail: string;
  questions: number;
  skill: string | null;
  href: string;
};

export const SESSIONS_PER_WEEK = 5;
export const REST_DAYS = 2;

/** Monday 00:00 UTC of the week that contains `now`. */
export function weekStartUtc(now = new Date()): Date {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  return new Date(d.getTime() - dow * DAY_MS);
}

/**
 * This week's sessions: five sized blocks with two rest days, so missing a day costs nothing.
 * Weakest skills first (not started counts as weakest), review when items are due, and a
 * practice test when there's no recent estimate.
 */
export function weeklySessions(opts: {
  perDay: number;
  skills: { slug: string; name: string; pct: number | null; attempts: number }[];
  reviewDue: number;
  hasRecentTest: boolean;
}): WeekSession[] {
  const perDay = Number.isFinite(opts.perDay) && opts.perDay > 0 ? opts.perDay : 15;
  const reviewDue = Number.isFinite(opts.reviewDue) ? Math.max(0, Math.floor(opts.reviewDue)) : 0;
  const size = Math.max(10, Math.min(40, Math.round(perDay / 5) * 5));
  const weakest = [...opts.skills].sort((a, b) => {
    const pa = a.pct ?? -1;
    const pb = b.pct ?? -1;
    return pa - pb || a.attempts - b.attempts || a.name.localeCompare(b.name);
  });
  const out: WeekSession[] = [];
  if (reviewDue > 0) {
    const n = Math.min(reviewDue, size);
    out.push({ key: "review", kind: "review", title: "Review what you missed", detail: `${n} review question${n === 1 ? "" : "s"}`, questions: n, skill: null, href: "/sat/review" });
  }
  if (!opts.hasRecentTest) {
    out.push({ key: "test", kind: "test", title: "Take a practice test", detail: "One section, to update your score range", questions: 0, skill: null, href: "/sat/tests" });
  }
  for (const s of weakest) {
    if (out.length >= SESSIONS_PER_WEEK) break;
    out.push({ key: `practice-${s.slug}`, kind: "practice", title: s.name, detail: `${size} questions`, questions: size, skill: s.slug, href: `/sat/practice?skill=${s.slug}` });
  }
  return out.slice(0, SESSIONS_PER_WEEK);
}

/** A session counts as done this week once the student has answered its size in that skill (or any review / test for those kinds). */
export function sessionDone(
  s: WeekSession,
  week: { bySkill: Record<string, number>; reviewed: number; testsFinished: number },
): boolean {
  if (s.kind === "review") return week.reviewed >= s.questions;
  if (s.kind === "test") return week.testsFinished > 0;
  return (week.bySkill[s.skill ?? ""] ?? 0) >= s.questions;
}
