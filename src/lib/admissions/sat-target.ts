import {
  fitCategory,
  type FitCategoryLower,
  type IntlAidPolicyLike,
} from "@/lib/fit";

export type SatTargetCollegeInput = {
  id: string;
  slug: string;
  name: string;
  shortName?: string | null;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  testPolicy: "REQUIRED" | "TEST_OPTIONAL" | "TEST_BLIND" | "UNKNOWN";
  intlAidPolicy?: IntlAidPolicyLike | null;
};

export type SatTargetAssessment = {
  collegeId: string;
  currentCategory: FitCategoryLower | null;
  atSat25Category: FitCategoryLower | null;
  atSat75Category: FitCategoryLower | null;
  recommendedTarget: number | null;
  pointsToSat25: number | null;
  pointsToSat75: number | null;
  impactNote: string;
};

const LABEL: Record<FitCategoryLower, string> = {
  reach: "Reach",
  match: "Match",
  safety: "Safety",
};

export function computeSatTargetForCollege({
  college,
  currentSat,
}: {
  college: SatTargetCollegeInput;
  currentSat: number | null;
}): SatTargetAssessment {
  const validCurrent =
    typeof currentSat === "number" &&
    Number.isFinite(currentSat) &&
    currentSat >= 400 &&
    currentSat <= 1600
      ? Math.round(currentSat)
      : null;

  if (college.testPolicy === "TEST_BLIND") {
    const currentCategory = fitCategory({
      admitRate: college.admitRate,
      sat: null,
      sat25: null,
      sat75: null,
    });
    return {
      collegeId: college.id,
      currentCategory,
      atSat25Category: currentCategory,
      atSat75Category: currentCategory,
      recommendedTarget: null,
      pointsToSat25: null,
      pointsToSat75: null,
      impactNote: "Test-blind admissions — SAT scores are not factored in.",
    };
  }

  const currentCategory = fitCategory({
    admitRate: college.admitRate,
    sat: validCurrent,
    sat25: college.sat25,
    sat75: college.sat75,
  });

  if (college.sat25 == null || college.sat75 == null) {
    return {
      collegeId: college.id,
      currentCategory,
      atSat25Category: currentCategory,
      atSat75Category: currentCategory,
      recommendedTarget: null,
      pointsToSat25: null,
      pointsToSat75: null,
      impactNote: "SAT middle 50% range is not verified for this college.",
    };
  }

  const atSat25Category = fitCategory({
    admitRate: college.admitRate,
    sat: college.sat25,
    sat25: college.sat25,
    sat75: college.sat75,
  });

  const above75 = Math.min(1600, college.sat75 + 10);
  const atSat75Category = fitCategory({
    admitRate: college.admitRate,
    sat: above75,
    sat25: college.sat25,
    sat75: college.sat75,
  });

  const pointsToSat25 =
    validCurrent !== null ? Math.max(0, college.sat25 - validCurrent) : null;
  const pointsToSat75 =
    validCurrent !== null ? Math.max(0, college.sat75 - validCurrent) : null;

  const recommendedTarget = college.sat75;

  let impactNote: string;
  if (college.admitRate != null && college.admitRate < 0.15) {
    impactNote = `Under-15% admit rate stays Reach; ${college.sat75} puts you in the top quartile of enrolled scores.`;
  } else if (validCurrent === null) {
    impactNote = `Enter your current score to see the gap; ${college.sat25} places you in the middle 50%.`;
  } else if (validCurrent < college.sat25 && atSat25Category && currentCategory && atSat25Category !== currentCategory) {
    impactNote = `Reaching ${college.sat25} (+${college.sat25 - validCurrent} pts) moves your fit from ${LABEL[currentCategory]} to ${LABEL[atSat25Category]}.`;
  } else if (
    validCurrent <= college.sat75 &&
    college.admitRate != null &&
    college.admitRate > 0.5 &&
    atSat75Category === "safety"
  ) {
    impactNote = `Scoring above ${college.sat75} (+${above75 - validCurrent} pts) shifts this from ${currentCategory ? LABEL[currentCategory] : "Match"} to Safety.`;
  } else if (validCurrent >= college.sat75) {
    impactNote = `Your ${validCurrent} already meets or exceeds the 75th percentile (${college.sat75}).`;
  } else {
    impactNote = `Scoring ${college.sat75} (+${college.sat75 - validCurrent} pts) puts you at the 75th percentile.`;
  }

  return {
    collegeId: college.id,
    currentCategory,
    atSat25Category,
    atSat75Category,
    recommendedTarget,
    pointsToSat25,
    pointsToSat75,
    impactNote,
  };
}

export function computeStudyPace({
  currentSat,
  targetSat,
  weeksUntilTest,
}: {
  currentSat: number;
  targetSat: number;
  weeksUntilTest: number;
}): {
  gapPoints: number;
  weeks: number;
  hoursPerWeek: number;
  questionsPerDay: number;
  summary: string;
  disclaimer: string;
} {
  const weeks = Math.max(1, Math.min(52, Math.round(weeksUntilTest)));
  const gapPoints = Math.max(0, Math.round(targetSat - currentSat));
  const ptsPerWeek = gapPoints / weeks;

  if (gapPoints === 0) {
    return {
      gapPoints: 0,
      weeks,
      hoursPerWeek: 2,
      questionsPerDay: 10,
      summary: "Your current SAT already meets this target — keep timing sharp with light mixed review.",
      disclaimer: "Study pacing is a planning estimate, not a score guarantee.",
    };
  }

  const hoursPerWeek = Math.max(2, Math.min(12, Math.round(2 + ptsPerWeek * 0.25)));
  const questionsPerDay = Math.max(10, Math.min(40, Math.round(10 + ptsPerWeek * 0.6)));

  const summary =
    ptsPerWeek > 35
      ? `Closing +${gapPoints} points in ${weeks} weeks is ambitious — prioritize weak skills and timed sections.`
      : `Steady pace for +${gapPoints} points over ${weeks} weeks (~${hoursPerWeek} hrs/week with spaced mistake review).`;

  return {
    gapPoints,
    weeks,
    hoursPerWeek,
    questionsPerDay,
    summary,
    disclaimer: "Study pacing is a planning estimate, not a score guarantee.",
  };
}
