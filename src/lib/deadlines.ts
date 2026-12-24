import { enUS } from "date-fns/locale";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export type Urgency = "normal" | "amber" | "red";

export type DeadlineTimeRuleKind =
  | "APPLICANT_LOCAL"
  | "COLLEGE_LOCAL"
  | "US_EASTERN";

const DAY_MS = 24 * 60 * 60 * 1000;

const US_ZONE_ABBR: Record<string, string> = {
  "America/New_York": "ET",
  "America/Detroit": "ET",
  "America/Indiana/Indianapolis": "ET",
  "America/Chicago": "CT",
  "America/Denver": "MT",
  "America/Phoenix": "MT",
  "America/Los_Angeles": "PT",
  "America/Anchorage": "AKT",
  "Pacific/Honolulu": "HT",
};

/** Returns a valid IANA time zone, falling back to fallback (default "UTC"). */
export function safeTimeZone(
  tz: string | null | undefined,
  fallback = "UTC",
): string {
  const candidate = (tz ?? "").trim();
  if (candidate) {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: candidate });
      return candidate;
    } catch {
      // fall through to fallback
    }
  }
  try {
    Intl.DateTimeFormat(undefined, { timeZone: fallback });
    return fallback;
  } catch {
    return "UTC";
  }
}

function zoneLabel(timeZone: string, at: Date): string {
  if (US_ZONE_ABBR[timeZone]) {
    return US_ZONE_ABBR[timeZone];
  }
  return formatInTimeZone(at, timeZone, "zzz", { locale: enUS });
}

export function formatDeadline(
  at: Date,
  collegeTimeZone: string,
  studentTimeZone: string,
): string {
  const safeCollegeTz = safeTimeZone(collegeTimeZone, "America/New_York");
  const safeStudentTz = safeTimeZone(studentTimeZone, "UTC");
  const collegeDateTime = formatInTimeZone(
    at,
    safeCollegeTz,
    "MMM d, h:mm a",
    { locale: enUS },
  );
  const collegePart = `${collegeDateTime} ${zoneLabel(safeCollegeTz, at)}`;

  if (safeCollegeTz === safeStudentTz) {
    return `${collegePart} (your time)`;
  }

  const studentDateTime = formatInTimeZone(
    at,
    safeStudentTz,
    "MMM d, h:mm a",
    { locale: enUS },
  );
  return `${collegePart} · ${studentDateTime} your time`;
}

export function resolveRoundDeadline(
  roundDate: Date,
  timeRule: DeadlineTimeRuleKind,
  collegeTimeZone: string,
  studentTimeZone: string,
): { at: Date; effectiveTimeZone: string; display: string } {
  const safeStudentTz = safeTimeZone(studentTimeZone, "UTC");

  if (timeRule === "US_EASTERN") {
    const effectiveTimeZone = "America/New_York";
    return {
      at: roundDate,
      effectiveTimeZone,
      display: formatDeadline(roundDate, effectiveTimeZone, safeStudentTz),
    };
  }

  if (timeRule === "COLLEGE_LOCAL") {
    const effectiveTimeZone = safeTimeZone(collegeTimeZone, "America/New_York");
    return {
      at: roundDate,
      effectiveTimeZone,
      display: formatDeadline(roundDate, effectiveTimeZone, safeStudentTz),
    };
  }

  // APPLICANT_LOCAL: 11:59 PM on the advertised calendar date in the student's own zone.
  const sourceTz = safeTimeZone(collegeTimeZone, "America/New_York");
  const ymd = formatInTimeZone(roundDate, sourceTz, "yyyy-MM-dd", {
    locale: enUS,
  });
  const at = fromZonedTime(`${ymd} 23:59:00`, safeStudentTz);
  const localText = formatInTimeZone(at, safeStudentTz, "MMM d, h:mm a", {
    locale: enUS,
  });

  return {
    at,
    effectiveTimeZone: safeStudentTz,
    display: `${localText} your time (applicant local)`,
  };
}

/** A round whose deadline has gone by can't be picked any more. */
export function isPassed(
  roundDate: Date,
  timeRule: DeadlineTimeRuleKind,
  collegeTimeZone: string,
  studentTimeZone: string,
  now = new Date(),
): boolean {
  return resolveRoundDeadline(roundDate, timeRule, collegeTimeZone, studentTimeZone).at.getTime() < now.getTime();
}

function calendarDayUtcMs(date: Date, timeZone: string): number {
  const ymd = formatInTimeZone(date, safeTimeZone(timeZone, "UTC"), "yyyy-MM-dd", {
    locale: enUS,
  });
  const [y, m, d] = ymd.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function daysLeft(
  at: Date,
  now: Date,
  studentTimeZone: string,
): number {
  const safeStudentTz = safeTimeZone(studentTimeZone, "UTC");
  const atDay = calendarDayUtcMs(at, safeStudentTz);
  const nowDay = calendarDayUtcMs(now, safeStudentTz);
  return Math.round((atDay - nowDay) / DAY_MS);
}

export function urgency(days: number): Urgency {
  if (days <= 3) return "red";
  if (days < 14) return "amber";
  return "normal";
}

export function reminderTimes(
  at: Date,
  now: Date,
  offsetsDays: number[] = [14, 3, 1],
): Date[] {
  if (at.getTime() <= now.getTime()) {
    return [];
  }

  return offsetsDays
    .filter((days) => Number.isFinite(days) && days > 0)
    .map((days) => new Date(at.getTime() - days * DAY_MS))
    .filter((reminderAt) => reminderAt.getTime() > now.getTime())
    .sort((a, b) => a.getTime() - b.getTime());
}
