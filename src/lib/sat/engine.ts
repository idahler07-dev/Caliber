/** Pure SAT practice logic. No database, no network. */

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
  const next = stage + 1;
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
  if (total <= 0) return "EASY";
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
  if (total <= 0) return 200;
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
  const weeksLeft = opts.testDate
    ? Math.max(0, Math.ceil((opts.testDate.getTime() - now.getTime()) / (7 * DAY_MS)))
    : null;
  const gap =
    opts.currentScore != null && opts.targetScore != null
      ? Math.max(0, opts.targetScore - opts.currentScore)
      : null;
  let perDay = 15;
  if (gap != null && weeksLeft != null && weeksLeft > 0) {
    // About 60 points per 4 weeks at a steady pace is a reasonable guess.
    const weeksNeeded = Math.ceil(gap / 15);
    perDay = Math.min(40, Math.max(10, Math.round(15 * (weeksNeeded / weeksLeft))));
  }
  let message: string;
  if (weeksLeft === 0) message = "Your test date has passed. Set a new date to get a plan.";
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
  if (sat25 == null || sat75 == null) return "unknown";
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

/** Matches student-produced response (grid-in) answers against comma/or-separated accepted values and fractions. */
export function isGridInCorrect(givenRaw: string, expectedRaw: string): boolean {
  const norm = (v: string) => v.trim().replace(/\s+/g, "").toLowerCase();
  const given = norm(givenRaw);
  if (!given || given.length > 40) return false;
  const gVal = calc(given);
  const alts = expectedRaw
    .split(/[,;]|\bor\b/i)
    .map(norm)
    .filter(Boolean);
  for (const alt of alts) {
    if (given === alt) return true;
    if (gVal !== null) {
      const aVal = calc(alt);
      if (aVal !== null && Math.abs(gVal - aVal) <= 1e-3) return true;
    }
  }
  return false;
}
