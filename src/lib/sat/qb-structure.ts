export type BankSource = "all" | "cb" | "caliber";
export type BankStatus = "all" | "unseen" | "missed";

/** Prefix markers used for active College Board Bluebook practice-test items. */
export const BLUEBOOK_REF_PREFIXES = ["bb-", "cb-bb-", "bluebook-"] as const;

/** Known individual refs flagged as active Bluebook overlaps. */
export const ACTIVE_BLUEBOOK_REFS = new Set<string>();

/**
 * Classifies whether a SatQuestion.ref corresponds to an active Bluebook practice-test item.
 */
export function isActiveBluebookRef(ref: string | null | undefined): boolean {
  if (!ref) return false;
  const lower = ref.trim().toLowerCase();
  if (ACTIVE_BLUEBOOK_REFS.has(lower)) return true;
  return (
    BLUEBOOK_REF_PREFIXES.some((prefix) => lower.startsWith(prefix)) ||
    lower.includes("-bb-") ||
    lower.includes("-bluebook-")
  );
}

export type CaliberPackPlaceholder = {
  id: string;
  section: "RW" | "MATH";
  skill: string;
  title: string;
  targetCount: number;
  status: "active_starter" | "placeholder";
  note: string;
};

/**
 * Structural placeholders for Caliber's own Original Question Bank.
 * Keeps Caliber's proprietary QB organized by section and skill alongside
 * or independent of the CB bank (when CB_BANK=off).
 */
export const CALIBER_QB_PLACEHOLDERS: CaliberPackPlaceholder[] = [
  {
    id: "cal-info-ideas",
    section: "RW",
    skill: "info-ideas",
    title: "Caliber Original: Information & Ideas",
    targetCount: 150,
    status: "active_starter",
    note: "Starter original items live; expanding passage-inference and quantitative-evidence sets.",
  },
  {
    id: "cal-craft-structure",
    section: "RW",
    skill: "craft-structure",
    title: "Caliber Original: Craft & Structure",
    targetCount: 150,
    status: "active_starter",
    note: "Starter original items live; expanding words-in-context and cross-text connections.",
  },
  {
    id: "cal-conventions",
    section: "RW",
    skill: "conventions",
    title: "Caliber Original: Standard English Conventions",
    targetCount: 150,
    status: "active_starter",
    note: "Starter original items live; expanding boundaries and verb/pronoun agreement drills.",
  },
  {
    id: "cal-expression",
    section: "RW",
    skill: "expression",
    title: "Caliber Original: Expression of Ideas",
    targetCount: 120,
    status: "active_starter",
    note: "Starter original items live; expanding rhetorical synthesis and transitions.",
  },
  {
    id: "cal-algebra",
    section: "MATH",
    skill: "algebra",
    title: "Caliber Original: Algebra",
    targetCount: 180,
    status: "active_starter",
    note: "Starter original items live; expanding linear systems and grid-in word problems.",
  },
  {
    id: "cal-advanced-math",
    section: "MATH",
    skill: "advanced-math",
    title: "Caliber Original: Advanced Math",
    targetCount: 180,
    status: "active_starter",
    note: "Starter original items live; expanding quadratics, exponentials, and rational functions.",
  },
  {
    id: "cal-data-analysis",
    section: "MATH",
    skill: "data-analysis",
    title: "Caliber Original: Problem-Solving & Data",
    targetCount: 150,
    status: "placeholder",
    note: "Placeholder pack: ratios, percentages, probability, and two-way table inference.",
  },
  {
    id: "cal-geometry",
    section: "MATH",
    skill: "geometry",
    title: "Caliber Original: Geometry & Trigonometry",
    targetCount: 120,
    status: "placeholder",
    note: "Placeholder pack: right-triangle trig, circle equations, and 3D volume.",
  },
];
