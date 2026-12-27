/**
 * Actions Cal can take when the student types a clear command (issue #57):
 * save an SAT score, add a college to the list, add a personal deadline.
 * Pure parsing only (no database), so it is unit tested. Questions and
 * advice ("should I add MIT?") are never actions: only commands are.
 */

export type CalAction =
  | { type: "sat_score"; score: number }
  | { type: "add_college"; query: string }
  | { type: "add_deadline"; title: string; date: CalDate | null };

/** A calendar date as typed. year is null when the student left it out. */
export type CalDate = { year: number | null; month: number; day: number };

export type CalActionResult = {
  ok: boolean;
  type: CalAction["type"];
  /** Short link text, e.g. "Open your list". */
  label: string;
  href: string;
  /** One or two sentences Cal says back. */
  summary: string;
};

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6,
  jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11,
  dec: 12, december: 12,
};
const MONTH_RE = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";

/** Advice-seeking openers: these are questions, not commands. */
const QUESTION_OPENER = /^\s*(should|would|is it|do you think|does it|what if|why|how)\b/i;

function cleanQuery(raw: string): string {
  return raw
    .replace(/^(please\s+)?(the\s+)/i, "")
    .replace(/["'“”‘’]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/** Finds a date in free text: 2026-11-01, Nov 1, November 1st 2026, 1 Nov, 11/01/2026. */
export function findDate(text: string): { date: CalDate; match: string } | null {
  const iso = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (iso) return { date: { year: +iso[1], month: +iso[2], day: +iso[3] }, match: iso[0] };
  const md = text.match(new RegExp(`\\b${MONTH_RE}\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b`, "i"));
  if (md) {
    return {
      date: { year: md[3] ? +md[3] : null, month: MONTHS[md[1].toLowerCase().replace(".", "")], day: +md[2] },
      match: md[0],
    };
  }
  const dm = text.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH_RE}(?:,?\\s+(\\d{4}))?\\b`, "i"));
  if (dm) {
    return {
      date: { year: dm[3] ? +dm[3] : null, month: MONTHS[dm[2].toLowerCase().replace(".", "")], day: +dm[1] },
      match: dm[0],
    };
  }
  // US style month/day/year, the way US colleges write deadlines.
  const us = text.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
  if (us) return { date: { year: us[3] ? +us[3] : null, month: +us[1], day: +us[2] }, match: us[0] };
  return null;
}

/** True when the date exists on the calendar (no Feb 30). */
export function isRealDate(d: { year: number; month: number; day: number }): boolean {
  if (d.month < 1 || d.month > 12 || d.day < 1) return false;
  const last = new Date(Date.UTC(d.year, d.month, 0)).getUTCDate();
  return d.day <= last;
}

/**
 * Fills in a missing year: the next time that month and day come round,
 * counted from today's date in the student's time zone (`todayYmd`).
 */
export function resolveYear(d: CalDate, todayYmd: string): { year: number; month: number; day: number } {
  if (d.year) return { year: d.year, month: d.month, day: d.day };
  const [y, m, day] = todayYmd.split("-").map(Number);
  const passed = d.month < m || (d.month === m && d.day < day);
  let year = passed ? y + 1 : y;
  if (d.month === 2 && d.day === 29) {
    while (!isRealDate({ year, month: 2, day: 29 })) {
      year += 1;
    }
  }
  return { year, month: d.month, day: d.day };
}

export function isValidSatTotal(score: number): boolean {
  return Number.isInteger(score) && score >= 400 && score <= 1600 && score % 10 === 0;
}

export function parseCalAction(message: string): CalAction | null {
  const text = message.trim();
  if (!text || text.length > 400 || QUESTION_OPENER.test(text)) return null;
  const lower = text.toLowerCase();

  // 1. Personal deadline: "add deadline MIT early action Nov 1", "add a deadline for my CSS Profile on 2026-11-15".
  const dl = text.match(/\b(?:add|create|save|set)\s+(?:a\s+|an\s+|my\s+)?(?:personal\s+|custom\s+|new\s+)?deadline\b[:\-–\s]*(.*)$/i);
  if (dl) {
    const rest = dl[1] ?? "";
    const found = findDate(rest);
    const title = cleanQuery(
      (found ? rest.replace(found.match, " ") : rest)
        .replace(/\b(for|on|by|due|at)\s*$/i, "")
        .replace(/^\s*(for|called|named|titled)\b/i, "")
        .replace(/\s+(on|by|due)\s*$/i, "")
        .replace(/[.,;:!?]+$/g, ""),
    ).replace(/^(my|a|an)\s+/i, "");
    return { type: "add_deadline", title: title || "Deadline", date: found?.date ?? null };
  }

  // 2. College: check before sat_score so "add MIT to my list because my SAT is 1480" adds MIT.
  const col = text.match(/\b(?:add|save|put)\s+(.+?)\s+(?:to|on|onto|in|into)\s+(?:my\s+)?(?:college\s+)?(?:list|colleges)\b/i);
  if (col) {
    const query = cleanQuery(col[1]);
    if (
      query &&
      !/\b(it|this|that|them|these|those|one|a college|colleges|note|reminder|task|todo|to-do|item|thing|deadline|essay)\b$/i.test(query)
    ) {
      return { type: "add_college", query };
    }
  }

  // 3. SAT score: "log my SAT score 1480", "my SAT is 1420", "I got 1390 on the SAT", "I need to update my SAT score to 1480".
  if (!/\b(target|goal|aim|want|hope|predict|practice test|mock|estimate|superscore)\b|\bneed\b(?!\s+to\s+(?:log|record|save|set|update|add|put)\b)/i.test(lower)) {
    const verb = text.match(/\b(?:log|record|save|set|update|add|put)\b[^.?!]{0,25}?\bsat\b(?:\s+(?:score|total|result))?\b[^.?!\d]{0,12}?(\d{3,4})\b/i);
    const stated = text.match(/\bmy\s+(?:new\s+|official\s+|real\s+)?sat(?:\s+(?:score|total|result))?\s+(?:is|was|=|:)\s*(?:now\s+)?(\d{3,4})\b/i);
    const got = text.match(/\bi\s+(?:got|scored)\s+(?:a\s+)?(\d{3,4})\s+on\s+(?:the|my)\s+sat\b/i);
    const hit = verb ?? stated ?? got;
    if (hit) return { type: "sat_score", score: Number(hit[1]) };
  }

  return null;
}
