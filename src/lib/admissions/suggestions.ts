import type {
  AffordabilityRisk,
  BudgetBand,
  CampusSetting,
  CollegeSize,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { BUDGET_BAND_META } from "@/lib/admissions/countries";
import {
  fitCategory,
  fitScore as computeFitScore,
  type FitCategoryLower,
  type FitParts,
} from "@/lib/fit";

export type StudentFitInput = {
  satScore?: number | null;
  gpaNormalized4?: number | null;
  intendedMajor?: string | null;
  budgetBand?: BudgetBand | null;
  country?: string | null;
  preferredSize?: CollegeSize | null;
  preferredSetting?: CampusSetting | null;
  preferredRegions?: string[] | null;
};

export type CollegeFitInput = {
  id: string;
  slug: string;
  name: string;
  shortName?: string | null;
  city: string;
  state: string;
  region: string;
  control: string;
  setting: CampusSetting;
  size: CollegeSize;
  admitRate?: number | null;
  sat25?: number | null;
  sat75?: number | null;
  gpaAvg?: number | null;
  costOfAttendance?: number | null;
  testPolicy: TestPolicy;
  popularMajors: string[];
  aid?: {
    intlAidPolicy: IntlAidPolicy;
    meetsFullNeedIntl: boolean;
    meritAidIntl: boolean;
    isfaaAccepted: boolean;
    avgIntlAwardUsd?: number | null;
  } | null;
};

export type CollegeFitResult = {
  collegeId: string;
  category: FitCategory;
  fitScore: number | null;
  affordabilityRisk: AffordabilityRisk;
  signalsCompared: number;
  needAwareBumped: boolean;
  reason: string;
};

export type DetailedCollegeFitResult = CollegeFitResult & {
  parts: Record<keyof FitParts, number | "n/a">;
  whatWouldChange: string[];
};

const LOWER_TO_PRISMA_CATEGORY: Record<FitCategoryLower, FitCategory> = {
  reach: "REACH",
  match: "MATCH",
  safety: "SAFETY",
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function isInternationalApplicant(country?: string | null): boolean {
  if (!country) return true;
  const c = country.trim().toLowerCase();
  return c !== "united states" && c !== "usa" && c !== "us";
}

function scoreAcademic(
  student: StudentFitInput,
  college: CollegeFitInput,
): { score: number | null; satPosition: "below" | "inside" | "above" | "none" } {
  const hasSatSignal =
    typeof student.satScore === "number" &&
    college.testPolicy !== "TEST_BLIND" &&
    typeof college.sat25 === "number" &&
    typeof college.sat75 === "number";

  let satSubScore: number | null = null;
  let satPosition: "below" | "inside" | "above" | "none" = "none";

  if (
    hasSatSignal &&
    student.satScore != null &&
    college.sat25 != null &&
    college.sat75 != null
  ) {
    const sat = student.satScore;
    if (sat < college.sat25) {
      satPosition = "below";
      const diff = college.sat25 - sat;
      satSubScore = clamp(64 - diff * 0.25, 22, 64);
    } else if (sat <= college.sat75) {
      satPosition = "inside";
      const span = Math.max(1, college.sat75 - college.sat25);
      const ratio = (sat - college.sat25) / span;
      satSubScore = Math.round(68 + ratio * 18);
    } else {
      satPosition = "above";
      const surplus = sat - college.sat75;
      satSubScore = clamp(Math.round(88 + surplus * 0.12), 88, 99);
    }
  }

  let gpaSubScore: number | null = null;
  if (
    typeof student.gpaNormalized4 === "number" &&
    typeof college.gpaAvg === "number"
  ) {
    const delta = student.gpaNormalized4 - college.gpaAvg;
    gpaSubScore = clamp(Math.round(78 + delta * 45), 25, 98);
  }

  if (satSubScore !== null && gpaSubScore !== null) {
    return {
      score: Math.round(satSubScore * 0.7 + gpaSubScore * 0.3),
      satPosition,
    };
  }
  if (satSubScore !== null) {
    return { score: satSubScore, satPosition };
  }
  if (gpaSubScore !== null) {
    return { score: gpaSubScore, satPosition };
  }
  return { score: null, satPosition: "none" };
}

function evaluateAffordability(
  student: StudentFitInput,
  college: CollegeFitInput,
): {
  score: number | null;
  risk: AffordabilityRisk;
  needsSubstantialAid: boolean;
} {
  const band = student.budgetBand ?? null;
  const maxUsd = band ? BUDGET_BAND_META[band].maxUsd : null;
  const coa = college.costOfAttendance ?? null;
  const aidPolicy = college.aid?.intlAidPolicy ?? "UNKNOWN";
  const meetsFull = college.aid?.meetsFullNeedIntl ?? false;
  const merit = college.aid?.meritAidIntl ?? false;
  const avgAward = college.aid?.avgIntlAwardUsd ?? null;

  const needsSubstantialAid =
    maxUsd !== null && coa !== null
      ? maxUsd < coa * 0.5
      : band === "UNDER_10K" || band === "BAND_10K_20K";

  if (maxUsd === null) {
    if (meetsFull && aidPolicy === "NEED_BLIND") {
      return { score: null, risk: "LIKELY_AFFORDABLE", needsSubstantialAid: false };
    }
    if (meetsFull || merit) {
      return { score: null, risk: "DEPENDS_ON_FULL_AID", needsSubstantialAid: false };
    }
    return { score: null, risk: "BUDGET_STRETCH", needsSubstantialAid: false };
  }

  if (coa !== null && maxUsd >= coa) {
    return { score: 96, risk: "LIKELY_AFFORDABLE", needsSubstantialAid: false };
  }

  if (coa !== null && avgAward !== null && coa - avgAward <= maxUsd) {
    if (aidPolicy === "NEED_BLIND" && meetsFull) {
      return { score: 90, risk: "LIKELY_AFFORDABLE", needsSubstantialAid };
    }
    return { score: 78, risk: "DEPENDS_ON_FULL_AID", needsSubstantialAid };
  }

  if (meetsFull) {
    if (aidPolicy === "NEED_BLIND") {
      return { score: 86, risk: "LIKELY_AFFORDABLE", needsSubstantialAid };
    }
    return { score: 68, risk: "DEPENDS_ON_FULL_AID", needsSubstantialAid };
  }

  if (merit) {
    if (
      coa !== null &&
      avgAward !== null &&
      coa - avgAward <= maxUsd * 1.25
    ) {
      return { score: 60, risk: "DEPENDS_ON_FULL_AID", needsSubstantialAid };
    }
    return { score: 34, risk: "BUDGET_STRETCH", needsSubstantialAid };
  }

  if (aidPolicy === "NONE" || aidPolicy === "LIMITED") {
    return { score: 18, risk: "BUDGET_STRETCH", needsSubstantialAid };
  }

  return { score: 42, risk: "DEPENDS_ON_FULL_AID", needsSubstantialAid };
}

function scoreMajor(
  student: StudentFitInput,
  college: CollegeFitInput,
): { score: number | null; matched: boolean } {
  const major = student.intendedMajor?.trim();
  if (!major || major.toLowerCase() === "not sure yet") {
    return { score: null, matched: false };
  }
  const needle = major.toLowerCase();
  const matched = college.popularMajors.some(
    (m) => m.toLowerCase().includes(needle) || needle.includes(m.toLowerCase()),
  );
  return { score: matched ? 92 : 54, matched };
}

function scorePreferences(
  student: StudentFitInput,
  college: CollegeFitInput,
): number | null {
  const checks: number[] = [];
  if (student.preferredSize) {
    checks.push(student.preferredSize === college.size ? 100 : 50);
  }
  if (student.preferredSetting) {
    checks.push(student.preferredSetting === college.setting ? 100 : 55);
  }
  if (student.preferredRegions && student.preferredRegions.length > 0) {
    checks.push(
      student.preferredRegions.includes(college.region) ? 100 : 45,
    );
  }
  if (checks.length === 0) return null;
  return Math.round(checks.reduce((a, b) => a + b, 0) / checks.length);
}

export function evaluateCollegeFitDetailed(
  student: StudentFitInput,
  college: CollegeFitInput,
): DetailedCollegeFitResult {
  const academic = scoreAcademic(student, college);
  const afford = evaluateAffordability(student, college);
  const major = scoreMajor(student, college);
  const prefs = scorePreferences(student, college);

  const scoreResult = computeFitScore({
    academic: academic.score,
    affordability: afford.score,
    major: major.score,
    preferences: prefs,
  });

  const admitRate = college.admitRate ?? null;
  const intl = isInternationalApplicant(student.country);
  const aidPolicy = college.aid?.intlAidPolicy ?? "UNKNOWN";
  const effectiveSat =
    college.testPolicy === "TEST_BLIND" ? null : (student.satScore ?? null);

  const baseLower = fitCategory({
    admitRate,
    sat: effectiveSat,
    sat25: college.sat25 ?? null,
    sat75: college.sat75 ?? null,
    gpaNormalized4: student.gpaNormalized4 ?? null,
    gpaAvg: college.gpaAvg ?? null,
  });

  const finalLower = fitCategory({
    admitRate,
    sat: effectiveSat,
    sat25: college.sat25 ?? null,
    sat75: college.sat75 ?? null,
    gpaNormalized4: student.gpaNormalized4 ?? null,
    gpaAvg: college.gpaAvg ?? null,
    isInternational: intl,
    needsSubstantialAid: afford.needsSubstantialAid,
    intlAidPolicy: aidPolicy,
  });

  const category: FitCategory = finalLower
    ? LOWER_TO_PRISMA_CATEGORY[finalLower]
    : "MATCH";
  const needAwareBumped =
    baseLower !== null && finalLower !== null && baseLower !== finalLower;

  // Build concise, honest 1-line reason.
  const parts: string[] = [];
  if (admitRate !== null && admitRate < 0.15) {
    parts.push(`${Math.round(admitRate * 100)}% admit rate makes this a Reach for all applicants`);
  } else if (academic.satPosition === "above" && admitRate !== null && admitRate <= 0.5) {
    parts.push(
      `Your SAT tops the mid-50%, held at ${category === "REACH" ? "Reach" : "Match"} by its ${Math.round(admitRate * 100)}% admit rate`,
    );
  } else if (academic.satPosition === "inside") {
    parts.push("Your SAT sits inside the college's middle 50%");
  } else if (academic.satPosition === "below") {
    parts.push("SAT sits below the middle 50% range");
  } else if (academic.satPosition === "above") {
    parts.push("SAT exceeds the middle 50% with accessible admission");
  } else if (college.testPolicy === "TEST_BLIND") {
    parts.push("Test-blind admissions evaluated on GPA and coursework");
  } else {
    parts.push("Tentative fit — add your SAT or GPA to refine");
  }

  if (needAwareBumped) {
    parts.push("adjusted one tier harder for need-aware/limited international aid");
  } else if (college.aid?.meetsFullNeedIntl && aidPolicy === "NEED_BLIND") {
    parts.push("need-blind and meets full international need");
  } else if (major.matched && student.intendedMajor) {
    parts.push(`offers ${student.intendedMajor}`);
  }

  // Build "What would change it" hints for the College Detail Fit tab.
  const whatWouldChange: string[] = [];
  if (
    college.testPolicy !== "TEST_BLIND" &&
    college.sat25 != null &&
    college.sat75 != null
  ) {
    if (student.satScore == null) {
      whatWouldChange.push(
        `Adding an SAT score around ${college.sat25}–${college.sat75} replaces the admit-rate fallback.`,
      );
    } else if (admitRate !== null && admitRate < 0.15) {
      whatWouldChange.push(
        `Even a 1600 SAT remains Reach because the overall admit rate is under 15% (${Math.round(admitRate * 100)}%).`,
      );
    } else if (category === "REACH" && student.satScore < college.sat25) {
      const targetCategory = fitCategory({
        admitRate,
        sat: college.sat25,
        sat25: college.sat25,
        sat75: college.sat75,
        isInternational: intl,
        needsSubstantialAid: afford.needsSubstantialAid,
        intlAidPolicy: aidPolicy,
      });
      if (targetCategory === "match") {
        whatWouldChange.push(
          `Reaching ${college.sat25} on the SAT (+${college.sat25 - student.satScore} pts) moves your fit from Reach to Match.`,
        );
      } else {
        whatWouldChange.push(
          `Reaching ${college.sat25} puts you in the middle 50%, though need-aware aid still holds this at Reach.`,
        );
      }
    } else if (category === "MATCH" && admitRate !== null && admitRate > 0.5 && !needAwareBumped) {
      const safetyTarget = Math.min(1600, college.sat75 + 10);
      if (student.satScore <= college.sat75) {
        whatWouldChange.push(
          `Reaching ${safetyTarget} on the SAT (+${safetyTarget - student.satScore} pts) moves your fit from Match to Safety.`,
        );
      }
    }
  }

  if (student.gpaNormalized4 == null) {
    whatWouldChange.push(
      "Adding your GPA and grading scale in Profile sharpens the academic readiness score.",
    );
  }
  if (!student.budgetBand || student.budgetBand === "PREFER_NOT_TO_SAY") {
    whatWouldChange.push(
      "Setting your private family budget band unlocks the 25% affordability weight.",
    );
  }
  if (!student.intendedMajor || student.intendedMajor === "Not sure yet") {
    whatWouldChange.push(
      "Choosing an intended major activates the 20% major-match signal.",
    );
  }

  return {
    collegeId: college.id,
    category,
    fitScore:
      scoreResult.score !== null ? Math.round(scoreResult.score) : null,
    affordabilityRisk: afford.risk,
    signalsCompared: scoreResult.signalsCompared,
    needAwareBumped,
    reason: `${parts.join("; ")}.`,
    parts: scoreResult.parts,
    whatWouldChange,
  };
}

export function evaluateCollegeFit(
  student: StudentFitInput,
  college: CollegeFitInput,
): CollegeFitResult {
  const detailed = evaluateCollegeFitDetailed(student, college);
  return {
    collegeId: detailed.collegeId,
    category: detailed.category,
    fitScore: detailed.fitScore,
    affordabilityRisk: detailed.affordabilityRisk,
    signalsCompared: detailed.signalsCompared,
    needAwareBumped: detailed.needAwareBumped,
    reason: detailed.reason,
  };
}

export type SuggestedCollegeItem = {
  college: CollegeFitInput;
  fit: CollegeFitResult;
};

const RISK_PRIORITY: Record<AffordabilityRisk, number> = {
  LIKELY_AFFORDABLE: 0,
  DEPENDS_ON_FULL_AID: 1,
  BUDGET_STRETCH: 2,
};

export function suggestColleges(
  student: StudentFitInput,
  colleges: CollegeFitInput[],
  count = 9,
): SuggestedCollegeItem[] {
  const evaluated: SuggestedCollegeItem[] = colleges.map((college) => ({
    college,
    fit: evaluateCollegeFit(student, college),
  }));

  const sortBucket = (items: SuggestedCollegeItem[]) =>
    [...items].sort((a, b) => {
      const riskDiff =
        RISK_PRIORITY[a.fit.affordabilityRisk] -
        RISK_PRIORITY[b.fit.affordabilityRisk];
      if (riskDiff !== 0) return riskDiff;
      return (b.fit.fitScore ?? 50) - (a.fit.fitScore ?? 50);
    });

  const reaches = sortBucket(evaluated.filter((e) => e.fit.category === "REACH"));
  const matches = sortBucket(evaluated.filter((e) => e.fit.category === "MATCH"));
  const safeties = sortBucket(evaluated.filter((e) => e.fit.category === "SAFETY"));

  const picked: SuggestedCollegeItem[] = [];
  const usedIds = new Set<string>();

  const takeFrom = (bucket: SuggestedCollegeItem[], target: number) => {
    let taken = 0;
    for (const item of bucket) {
      if (taken >= target || picked.length >= count) break;
      if (usedIds.has(item.college.id)) continue;
      picked.push(item);
      usedIds.add(item.college.id);
      taken += 1;
    }
  };

  // Balanced 3 Reach / 3 Match / 3 Safety
  takeFrom(reaches, 3);
  takeFrom(matches, 3);
  takeFrom(safeties, 3);

  // Fill any remaining slots up to `count` if one bucket had fewer than 3 colleges
  if (picked.length < count) {
    const remaining = sortBucket(
      evaluated.filter((e) => !usedIds.has(e.college.id)),
    );
    for (const item of remaining) {
      if (picked.length >= count) break;
      picked.push(item);
      usedIds.add(item.college.id);
    }
  }

  return picked;
}
