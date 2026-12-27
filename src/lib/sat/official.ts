import index from "@/data/official-index.json";
import { SKILLS } from "@/lib/sat/skills";

/**
 * College Board question bank index: codes and labels only. No question text is
 * stored or shown. Students look each code up on the College Board's own free site.
 * Legal kill switch: set OFFICIAL_BANK=off to hide the page and its links.
 */
export const OFFICIAL_BANK_URL = "https://satsuitequestionbank.collegeboard.org/";

export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export const DIFFICULTIES: Difficulty[] = ["EASY", "MEDIUM", "HARD"];

const DOMAIN_TO_SKILL: Record<string, string> = {
  INFORMATION_AND_IDEAS: "info-ideas",
  CRAFT_AND_STRUCTURE: "craft-structure",
  STANDARD_ENGLISH_CONVENTIONS: "conventions",
  EXPRESSION_OF_IDEAS: "expression",
  ALGEBRA: "algebra",
  ADVANCED_MATH: "advanced-math",
  PROBLEM_SOLVING_AND_DATA_ANALYSIS: "data-analysis",
  GEOMETRY_AND_TRIGONOMETRY: "geometry",
};

const DOMAINS = index.domains as Record<string, Partial<Record<Difficulty, string[]>>>;

export function officialBankEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return (env.OFFICIAL_BANK ?? "on").trim().toLowerCase() !== "off";
}

/** Kill switch for imported CB practice questions (`ref` starting with `cb-`). Set `CB_BANK=off` to hide them immediately. */
export function cbBankEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return (env.CB_BANK ?? "on").trim().toLowerCase() !== "off";
}

export function officialCounts(): { slug: string; name: string; counts: Record<Difficulty, number>; total: number }[] {
  return SKILLS.map((s) => {
    const key = Object.keys(DOMAIN_TO_SKILL).find((k) => DOMAIN_TO_SKILL[k] === s.slug)!;
    const by = DOMAINS[key] ?? {};
    const counts = { EASY: by.EASY?.length ?? 0, MEDIUM: by.MEDIUM?.length ?? 0, HARD: by.HARD?.length ?? 0 };
    return { slug: s.slug, name: s.name, counts, total: counts.EASY + counts.MEDIUM + counts.HARD };
  });
}

export function officialCodes(slug: string, difficulty: Difficulty, limit = 50, offset = 0): { codes: string[]; total: number } {
  const key = Object.keys(DOMAIN_TO_SKILL).find((k) => DOMAIN_TO_SKILL[k] === slug);
  const all = (key && DOMAINS[key]?.[difficulty]) || [];
  const safeLimit = Number.isFinite(limit) && limit >= 1 ? Math.floor(limit) : 50;
  const maxOffset = all.length > 0 ? Math.floor((all.length - 1) / safeLimit) * safeLimit : 0;
  const rawOffset = Number.isFinite(offset) ? Math.floor(offset) : 0;
  const safeOffset = Math.max(0, Math.min(rawOffset, maxOffset));
  return { codes: all.slice(safeOffset, safeOffset + safeLimit), total: all.length };
}
