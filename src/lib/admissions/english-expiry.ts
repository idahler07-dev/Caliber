import { isRealYmd } from "@/lib/scores";

export type EnglishValidityStatus =
  | "NONE"
  | "WAIVED"
  | "DATE_MISSING"
  | "EXPIRED"
  | "EXPIRING_SOON"
  | "VALID";

export type EnglishValidityResult = {
  status: EnglishValidityStatus;
  expiresAt: Date | null;
  label: string;
};

const DAY_MS = 86_400_000;
const SOON_WINDOW_DAYS = 90;

function parseDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    const ymdMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})(?:$|[T\s])/);
    if (ymdMatch && !isRealYmd(ymdMatch[1])) return null;
  }
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function addTwoYearsUtc(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear() + 2, date.getUTCMonth(), date.getUTCDate()),
  );
}

/**
 * Evaluates 2-year validity of IELTS / TOEFL / Duolingo English Test scores
 * relative to a target application deadline (or today when none is provided).
 */
export function evaluateEnglishValidity(input: {
  testType: "IELTS" | "TOEFL" | "DUOLINGO" | "WAIVER" | "NONE";
  testDate?: Date | string | null;
  targetDate?: Date | string | null;
  now?: Date;
}): EnglishValidityResult {
  if (input.testType === "NONE") {
    return { status: "NONE", expiresAt: null, label: "Not added" };
  }
  if (input.testType === "WAIVER") {
    return { status: "WAIVED", expiresAt: null, label: "Waiver noted" };
  }

  const taken = parseDate(input.testDate);
  if (!taken) {
    return {
      status: "DATE_MISSING",
      expiresAt: null,
      label: "Add test date to check 2-year validity",
    };
  }

  const expiresAt = addTwoYearsUtc(taken);
  const reference = parseDate(input.targetDate) ?? input.now ?? new Date();
  const diffMs = expiresAt.getTime() - reference.getTime();
  const formattedExpiry = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(expiresAt);

  if (diffMs < 0) {
    return {
      status: "EXPIRED",
      expiresAt,
      label: `Expired on ${formattedExpiry} (2-year limit)`,
    };
  }

  const daysRemaining = Math.ceil(diffMs / DAY_MS);
  if (daysRemaining <= SOON_WINDOW_DAYS) {
    return {
      status: "EXPIRING_SOON",
      expiresAt,
      label: `Expires soon (${formattedExpiry})`,
    };
  }

  return {
    status: "VALID",
    expiresAt,
    label: `Valid until ${formattedExpiry}`,
  };
}
