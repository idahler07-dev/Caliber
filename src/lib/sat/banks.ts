import type { Section } from "@/lib/sat/skills";

/** The two question banks, by their address in /sat/bank/[bank]. */
export const BANKS = {
  caliber: { source: "caliber", title: "Caliber Bank", line: "Questions written by Caliber" },
  "college-board": { source: "cb", title: "College Board Bank", line: "Official College Board questions" },
} as const;
export type BankSlug = keyof typeof BANKS;

export const SECTION_SLUGS: Record<string, Section> = { "reading-writing": "RW", math: "MATH" };
