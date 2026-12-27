import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { prisma } from "@/lib/db";
import { collegeWhere } from "@/server/college-scope";
import {
  isRealDate,
  isValidSatTotal,
  resolveYear,
  type CalAction,
  type CalActionResult,
} from "@/lib/cal-actions";
import { addCollegeToList, FREE_LIST_LIMIT } from "@/server/college-list";
import { safeTimeZone } from "@/lib/deadlines";
import { createCustomDeadline } from "@/server/deadlines";
import { updateAcademicsAndTests } from "@/server/profile";

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

type CollegeRow = { id: string; slug: string; name: string; shortName: string | null };

/** Exact name, short name or slug first; then a unique partial match. */
export function matchCollege(query: string, colleges: CollegeRow[]): { hit: CollegeRow | null; options: CollegeRow[] } {
  const q = norm(query);
  if (!q) return { hit: null, options: [] };
  const exact = colleges.filter(
    (c) => norm(c.name) === q || (c.shortName && norm(c.shortName) === q) || norm(c.slug.replace(/^sample-/, "")) === q,
  );
  if (exact.length === 1) return { hit: exact[0], options: exact };
  if (exact.length > 1) return { hit: null, options: exact };
  const partial = colleges.filter((c) => norm(c.name).includes(q) || (c.shortName && norm(c.shortName).includes(q)));
  if (partial.length === 1) return { hit: partial[0], options: partial };
  return { hit: null, options: partial.slice(0, 3) };
}

async function saveSatScore(userId: string, score: number): Promise<CalActionResult> {
  if (!isValidSatTotal(score)) {
    return {
      ok: false,
      type: "sat_score",
      label: "Open your profile",
      href: "/profile",
      summary: `I didn't save ${score}. SAT totals run from 400 to 1600 in steps of 10.`,
    };
  }
  await updateAcademicsAndTests(userId, { section: "academics", satStatus: "TAKEN", satTakenScore: score });
  return {
    ok: true,
    type: "sat_score",
    label: "See it on your profile",
    href: "/profile",
    summary: `Saved ${score} as your SAT score. Your college fit now uses it.`,
  };
}

async function addCollege(userId: string, query: string): Promise<CalActionResult> {
  const colleges = await prisma.college.findMany({ where: await collegeWhere(), select: { id: true, slug: true, name: true, shortName: true } });
  const { hit, options } = matchCollege(query, colleges);
  if (!hit) {
    return {
      ok: false,
      type: "add_college",
      label: "Explore colleges",
      href: "/colleges/explore",
      summary: options.length
        ? `I found more than one college for "${query}": ${options.map((o) => o.name).join(", ")}. Which one should I add?`
        : `I couldn't find "${query}" in Caliber's colleges yet. You can search for it on Explore.`,
    };
  }
  const res = await addCollegeToList(userId, hit.id);
  if (!res.ok) {
    if (res.error === "free_limit_reached") {
      return {
        ok: false,
        type: "add_college",
        label: "See plans",
        href: "/settings/plan",
        summary: `Your Free list holds ${FREE_LIST_LIMIT} colleges and it's full, so I didn't add ${hit.name}. Remove one, or see Plus for a longer list.`,
      };
    }
    return {
      ok: false,
      type: "add_college",
      label: "Explore colleges",
      href: "/colleges/explore",
      summary: `I couldn't add ${hit.name} right now. Try again from its page.`,
    };
  }
  return {
    ok: true,
    type: "add_college",
    label: `Open ${hit.shortName ?? hit.name}`,
    href: `/colleges/${hit.slug}`,
    summary: res.alreadyOnList
      ? `${hit.name} is already on your list.`
      : res.entry.category
        ? `Added ${hit.name} to your list as a ${res.entry.category.toLowerCase()}. Fit is how well it matches you, not your chance of getting in.`
        : `Added ${hit.name} to your list.`,
  };
}

async function addDeadline(
  userId: string,
  action: Extract<CalAction, { type: "add_deadline" }>,
  now: Date,
): Promise<CalActionResult> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } });
  const tz = safeTimeZone(user?.timeZone);
  if (!action.date) {
    return {
      ok: false,
      type: "add_deadline",
      label: "Open deadlines",
      href: "/deadlines",
      summary: 'Tell me the date too, like "add deadline MIT early action Nov 1".',
    };
  }
  const today = formatInTimeZone(now, tz, "yyyy-MM-dd");
  const d = resolveYear(action.date, today);
  if (!isRealDate(d)) {
    return {
      ok: false,
      type: "add_deadline",
      label: "Open deadlines",
      href: "/deadlines",
      summary: "That date isn't on the calendar. Check the month and day and try again.",
    };
  }
  const ymd = `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
  if (ymd < today) {
    return {
      ok: false,
      type: "add_deadline",
      label: "Open deadlines",
      href: "/deadlines",
      summary: `${ymd} has already passed in your time zone, so I didn't add it.`,
    };
  }
  const dueAt = fromZonedTime(`${ymd} 23:59:00`, tz);
  const title = action.title.slice(0, 120);
  await createCustomDeadline(userId, { title, dueAt, sourceTimeZone: tz });
  const shown = formatInTimeZone(dueAt, tz, "MMM d, yyyy");
  return {
    ok: true,
    type: "add_deadline",
    label: "Open deadlines",
    href: "/deadlines",
    summary: `Added "${title}" for ${shown}, 11:59 PM your time (${tz}). Reminders come 14, 3 and 1 day before.`,
  };
}

/** Runs one parsed action for this student. Every write is scoped to userId. */
export async function executeCalAction(userId: string, action: CalAction, now = new Date()): Promise<CalActionResult> {
  switch (action.type) {
    case "sat_score":
      return saveSatScore(userId, action.score);
    case "add_college":
      return addCollege(userId, action.query);
    case "add_deadline":
      return addDeadline(userId, action, now);
  }
}
