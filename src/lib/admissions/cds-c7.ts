/*
 * Common Data Set, Section C7: how much each factor counts in a college's first-year admission
 * decisions, as the college itself reports it (issue #56, A3).
 *
 * The CDS form marks each factor Very Important, Important, Considered or Not Considered. From the
 * 2024-2025 form on, "Racial/ethnic status" is no longer one of the factors, so C7 has 18 rows.
 *
 * Only rows copied from a college's own published CDS file go in VERIFIED_C7, each with its year
 * and the file's address. A college without a verified row returns null, and the page shows
 * "Not verified" rather than a guess. Keys are college slugs as the app stores them.
 */

export const C7_LEVELS = ["VERY_IMPORTANT", "IMPORTANT", "CONSIDERED", "NOT_CONSIDERED"] as const;
export type C7Level = (typeof C7_LEVELS)[number];

export const C7_LEVEL_LABEL: Record<C7Level, string> = {
  VERY_IMPORTANT: "Very important",
  IMPORTANT: "Important",
  CONSIDERED: "Considered",
  NOT_CONSIDERED: "Not considered",
};

export const C7_FACTORS = [
  { id: "rigor", label: "Rigor of secondary school record", group: "academic" },
  { id: "classRank", label: "Class rank", group: "academic" },
  { id: "gpa", label: "Academic GPA", group: "academic" },
  { id: "testScores", label: "Standardized test scores", group: "academic" },
  { id: "essay", label: "Application essay", group: "academic" },
  { id: "recommendations", label: "Recommendations", group: "academic" },
  { id: "interview", label: "Interview", group: "nonacademic" },
  { id: "extracurriculars", label: "Extracurricular activities", group: "nonacademic" },
  { id: "talent", label: "Talent or ability", group: "nonacademic" },
  { id: "character", label: "Character and personal qualities", group: "nonacademic" },
  { id: "firstGeneration", label: "First generation", group: "nonacademic" },
  { id: "alumniRelation", label: "Alumni relation", group: "nonacademic" },
  { id: "geography", label: "Geographical residence", group: "nonacademic" },
  { id: "stateResidency", label: "State residency", group: "nonacademic" },
  { id: "religion", label: "Religious affiliation or commitment", group: "nonacademic" },
  { id: "volunteer", label: "Volunteer work", group: "nonacademic" },
  { id: "work", label: "Work experience", group: "nonacademic" },
  { id: "interest", label: "Level of applicant's interest", group: "nonacademic" },
] as const;

export type C7FactorId = (typeof C7_FACTORS)[number]["id"];

export type C7Row = {
  /** The CDS year the marks come from, e.g. "2024-2025". */
  year: string;
  /** The college's own CDS file. */
  sourceUrl: string;
  factors: Record<C7FactorId, C7Level>;
};

/*
 * Verified rows. Empty until each college's marks are copied by hand from its own CDS file (see the
 * pull request for #56): the marks are boxes on a PDF form, and copying them by machine loses which
 * column each box sits in. Add a row only with its year and source address.
 */
export const VERIFIED_C7: Readonly<Record<string, C7Row>> = {};

export type C7Weighting = C7Row & {
  /** Factors grouped by level, highest first, for a compact display. */
  byLevel: { level: C7Level; label: string; factors: { id: C7FactorId; label: string }[] }[];
};

/** Checks a row: every one of the 18 factors marked with a known level, a year and an https source. */
export function isCompleteC7Row(row: unknown): row is C7Row {
  if (!row || typeof row !== "object") return false;
  const r = row as Partial<C7Row>;
  if (typeof r.year !== "string" || !/^\d{4}-\d{4}$/.test(r.year)) return false;
  if (typeof r.sourceUrl !== "string" || !r.sourceUrl.startsWith("https://")) return false;
  if (!r.factors || typeof r.factors !== "object") return false;
  return C7_FACTORS.every((f) => (C7_LEVELS as readonly string[]).includes((r.factors as Record<string, string>)[f.id]));
}

export function groupC7(row: C7Row): C7Weighting {
  return {
    ...row,
    byLevel: C7_LEVELS.map((level) => ({
      level,
      label: C7_LEVEL_LABEL[level],
      factors: C7_FACTORS.filter((f) => row.factors[f.id] === level).map((f) => ({ id: f.id, label: f.label })),
    })),
  };
}

/** The college's verified C7 weighting, or null when none is verified ("Not verified" on the page). */
export function getC7Weighting(
  slug: string,
  data: Readonly<Record<string, C7Row>> = VERIFIED_C7,
): C7Weighting | null {
  const row = data[slug];
  if (!row || !isCompleteC7Row(row)) return null;
  return groupC7(row);
}
