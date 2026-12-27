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
  normalizeAdmitRate,
  type FitCategoryLower,
  type FitParts,
} from "@/lib/fit";
import { eligibleIntlAward, intlCostOfAttendance } from "@/lib/money";

export type StudentFitInput = {
  satScore?: number | null;
  gpaNormalized4?: number | null;
  intendedMajor?: string | null;
  budgetBand?: BudgetBand | null;
  budgetUsd?: number | null;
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
  openAdmission?: boolean | null;
  sat25?: number | null;
  sat75?: number | null;
  gpaAvg?: number | null;
  costOfAttendance?: number | null;
  tuitionInState?: number | null;
  tuitionOutOfState?: number | null;
  roomBoardOnCampus?: number | null;
  booksSupplies?: number | null;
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

function finiteOrNull(n: number | null | undefined): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n : null;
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
  const sat = finiteOrNull(student.satScore);
  const rawSat25 = finiteOrNull(college.sat25);
  const rawSat75 = finiteOrNull(college.sat75);
  const hasSatSignal =
    sat !== null &&
    college.testPolicy !== "TEST_BLIND" &&
    rawSat25 !== null &&
    rawSat75 !== null;

  let satSubScore: number | null = null;
  let satPosition: "below" | "inside" | "above" | "none" = "none";

  if (hasSatSignal && sat !== null && rawSat25 !== null && rawSat75 !== null) {
    const sat25 = Math.min(rawSat25, rawSat75);
    const sat75 = Math.max(rawSat25, rawSat75);
    if (sat < sat25) {
      satPosition = "below";
      const diff = sat25 - sat;
      satSubScore = clamp(64 - diff * 0.25, 22, 64);
    } else if (sat <= sat75) {
      satPosition = "inside";
      const span = Math.max(1, sat75 - sat25);
      const ratio = (sat - sat25) / span;
      satSubScore = Math.round(68 + ratio * 18);
    } else {
      satPosition = "above";
      const surplus = sat - sat75;
      satSubScore = clamp(Math.round(88 + surplus * 0.12), 88, 99);
    }
  }

  let gpaSubScore: number | null = null;
  const studentGpa = finiteOrNull(student.gpaNormalized4);
  const collegeGpa = finiteOrNull(college.gpaAvg);
  if (studentGpa !== null && collegeGpa !== null) {
    const delta = studentGpa - collegeGpa;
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
  const exactBudget = finiteOrNull(student.budgetUsd);
  const maxUsd =
    exactBudget !== null && exactBudget >= 0
      ? exactBudget
      : band
        ? BUDGET_BAND_META[band].maxUsd
        : null;
  const coa = intlCostOfAttendance({
    control: college.control,
    costOfAttendance: college.costOfAttendance ?? null,
    tuitionInState: college.tuitionInState ?? null,
    tuitionOutOfState: college.tuitionOutOfState ?? null,
    roomBoardOnCampus: college.roomBoardOnCampus ?? null,
    booksSupplies: college.booksSupplies ?? null,
  });
  const aidPolicy = college.aid?.intlAidPolicy ?? "UNKNOWN";
  const meetsFull = college.aid?.meetsFullNeedIntl ?? false;
  const merit = college.aid?.meritAidIntl ?? false;
  const avgAward = eligibleIntlAward({
    intlAidPolicy: aidPolicy,
    meritAidIntl: merit,
    avgIntlAwardUsd: college.aid?.avgIntlAwardUsd ?? null,
  });

  const needsSubstantialAid =
    maxUsd !== null && coa !== null
      ? maxUsd < coa * 0.5
      : maxUsd !== null
        ? maxUsd < 20_000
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
  const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const needle = major.toLowerCase();
  const needleRe = new RegExp(`\\b${escapeRe(needle)}\\b`);
  const matched = college.popularMajors.some((raw) => {
    const m = raw.trim().toLowerCase();
    if (!m) return false;
    return needleRe.test(m) || new RegExp(`\\b${escapeRe(m)}\\b`).test(needle);
  });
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

  const admitRate = normalizeAdmitRate(college.admitRate);
  const openAdmission = college.openAdmission ?? null;
  const intl = isInternationalApplicant(student.country);
  const aidPolicy = college.aid?.intlAidPolicy ?? "UNKNOWN";
  const satScore = finiteOrNull(student.satScore);
  const effectiveSat =
    college.testPolicy === "TEST_BLIND" ? null : satScore;
  const rawSat25 = finiteOrNull(college.sat25);
  const rawSat75 = finiteOrNull(college.sat75);
  const sat25 =
    rawSat25 !== null && rawSat75 !== null
      ? Math.min(rawSat25, rawSat75)
      : rawSat25;
  const sat75 =
    rawSat25 !== null && rawSat75 !== null
      ? Math.max(rawSat25, rawSat75)
      : rawSat75;
  const gpaNormalized4 = finiteOrNull(student.gpaNormalized4);
  const gpaAvg = finiteOrNull(college.gpaAvg);

  const baseLower = fitCategory({
    admitRate,
    openAdmission,
    sat: effectiveSat,
    sat25,
    sat75,
    gpaNormalized4,
    gpaAvg,
  });

  const finalLower = fitCategory({
    admitRate,
    openAdmission,
    sat: effectiveSat,
    sat25,
    sat75,
    gpaNormalized4,
    gpaAvg,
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
  if (openAdmission === true) {
    parts.push("Open admission college — admits most applicants who meet basic requirements");
  } else if (admitRate !== null && admitRate < 0.15) {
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
  } else if (gpaNormalized4 !== null && gpaAvg !== null) {
    parts.push("Based on your GPA against the college's average");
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
    openAdmission !== true &&
    college.testPolicy !== "TEST_BLIND" &&
    sat25 !== null &&
    sat75 !== null
  ) {
    if (satScore === null) {
      whatWouldChange.push(
        `Add your SAT score to compare it with the middle 50%, ${sat25}–${sat75}.`,
      );
    } else if (admitRate !== null && admitRate < 0.15) {
      whatWouldChange.push(
        `Even a 1600 SAT remains Reach because the overall admit rate is under 15% (${Math.round(admitRate * 100)}%).`,
      );
    } else if (category === "REACH" && satScore < sat25) {
      const targetCategory = fitCategory({
        admitRate,
        openAdmission,
        sat: sat25,
        sat25,
        sat75,
        gpaNormalized4,
        gpaAvg,
        isInternational: intl,
        needsSubstantialAid: afford.needsSubstantialAid,
        intlAidPolicy: aidPolicy,
      });
      if (targetCategory === "match") {
        whatWouldChange.push(
          `Reaching ${sat25} on the SAT (+${sat25 - satScore} pts) moves your fit from Reach to Match.`,
        );
      } else {
        whatWouldChange.push(
          `Reaching ${sat25} puts you in the middle 50%, though need-aware aid still holds this at Reach.`,
        );
      }
    } else if (category === "MATCH" && admitRate !== null && admitRate > 0.5 && !needAwareBumped) {
      const safetyTarget = Math.min(1600, sat75 + 10);
      if (sat75 < 1600 && satScore <= sat75) {
        whatWouldChange.push(
          `Reaching ${safetyTarget} on the SAT (+${safetyTarget - satScore} pts) moves your fit from Match to Safety.`,
        );
      }
    }
  }

  if (gpaNormalized4 === null) {
    whatWouldChange.push(
      "Adding your GPA and grading scale in Profile sharpens the academic readiness score.",
    );
  }
  const hasBudgetUsd =
    typeof student.budgetUsd === "number" &&
    Number.isFinite(student.budgetUsd) &&
    student.budgetUsd >= 0;
  if (!hasBudgetUsd && (!student.budgetBand || student.budgetBand === "PREFER_NOT_TO_SAY")) {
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
