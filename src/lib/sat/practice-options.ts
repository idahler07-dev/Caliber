import type { BankSource, BankStatus } from "./qb-structure";
import { sectionOf, SKILL_SLUGS } from "./skills";

export type PracticeOptions = {
  section: "mixed" | "RW" | "MATH";
  skills: string[];
  source: BankSource;
  difficulty: number[];
  status: BankStatus;
  excludeBluebook: boolean;
  count: "5" | "10" | "20" | "50";
};

function firstParam(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function joinParam(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v.join(",") : String(v ?? "");
}

export function parsePracticeOptions(input: Record<string, string | string[] | undefined>): PracticeOptions {
  const { section: rawSection, skills, skill, source: rawSource, difficulty, status: rawStatus, excludeBluebook: rawExclude, count: rawCount } = input;
  const sectionValues = [
    ...new Set(
      (Array.isArray(rawSection) ? rawSection : [rawSection])
        .flatMap((v) => String(v ?? "").split(","))
        .filter((v): v is "RW" | "MATH" => v === "RW" || v === "MATH"),
    ),
  ];
  const section: PracticeOptions["section"] = sectionValues.length === 1 ? sectionValues[0] : "mixed";
  const source = firstParam(rawSource);
  const status = firstParam(rawStatus);
  const excludeBluebook = firstParam(rawExclude);
  const count = firstParam(rawCount);
  const validSkills = [
    ...new Set(
      joinParam(skills ?? skill)
        .split(",")
        .filter((s) => SKILL_SLUGS.includes(s) && (section === "mixed" || sectionOf(s) === section)),
    ),
  ];
  return {
    section,
    skills: validSkills,
    source: source === "cb" || source === "caliber" ? source : "all",
    difficulty: [
      ...new Set(
        joinParam(difficulty)
          .split(",")
          .map(Number)
          .filter((d) => d === 1 || d === 2 || d === 3),
      ),
    ],
    status: status === "unseen" || status === "missed" ? status : "all",
    excludeBluebook: excludeBluebook === "1" || excludeBluebook === "true",
    count: count === "10" || count === "20" || count === "50" ? count : validSkills.length && count !== "5" ? "20" : "5",
  };
}

export function practiceQuery(options: PracticeOptions) {
  const { section, skills, source, difficulty, status, excludeBluebook, count } = options;
  const qs = new URLSearchParams();
  if (section !== "mixed") qs.set("section", section);
  if (skills.length) qs.set("skills", skills.join(","));
  if (source !== "all") qs.set("source", source);
  if (difficulty.length) qs.set("difficulty", difficulty.join(","));
  if (status !== "all") qs.set("status", status);
  if (excludeBluebook) qs.set("excludeBluebook", "1");
  if (count !== "5" || skills.length) qs.set("count", count);
  return qs;
}
