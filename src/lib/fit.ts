export type FitCategoryLower = "reach" | "match" | "safety";

export type FitParts = {
  academic: number | null;
  affordability: number | null;
  major: number | null;
  preferences: number | null;
};

export const FIT_WEIGHTS: Record<keyof FitParts, number> = {
  academic: 0.35,
  affordability: 0.25,
  major: 0.2,
  preferences: 0.2,
};

export const FIT_DISCLAIMER =
  "Fit is how well a college matches you, not your chance of getting in.";

export type IntlAidPolicyLike =
  | "NEED_BLIND"
  | "NEED_AWARE"
  | "LIMITED"
  | "NONE"
  | "UNKNOWN";

export type FitCategoryInput = {
  admitRate: number | null;
  openAdmission?: boolean | null;
  sat: number | null;
  sat25: number | null;
  sat75: number | null;
  gpaNormalized4?: number | null;
  gpaAvg?: number | null;
  isInternational?: boolean;
  needsSubstantialAid?: boolean;
  intlAidPolicy?: IntlAidPolicyLike | null;
};

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, n));
}

function finiteOrNull(n: number | null | undefined): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

export function normalizeAdmitRate(rate: number | null | undefined): number | null {
  const n = finiteOrNull(rate);
  if (n === null || n < 0) return null;
  const frac = n > 1 ? n / 100 : n;
  return frac > 1 ? 1 : frac;
}

export function fitScore(parts: FitParts): {
  score: number | null;
  parts: Record<keyof FitParts, number | "n/a">;
  signalsCompared: number;
} {
  const keys: (keyof FitParts)[] = [
    "academic",
    "affordability",
    "major",
    "preferences",
  ];

  const outParts = {} as Record<keyof FitParts, number | "n/a">;
  let weightedSum = 0;
  let activeWeight = 0;
  let signalsCompared = 0;

  for (const key of keys) {
    const raw = parts[key];
    if (typeof raw === "number" && Number.isFinite(raw)) {
      const clamped = clampScore(raw);
      outParts[key] = clamped;
      weightedSum += clamped * FIT_WEIGHTS[key];
      activeWeight += FIT_WEIGHTS[key];
      signalsCompared += 1;
    } else {
      outParts[key] = "n/a";
    }
  }

  if (signalsCompared < 3 || activeWeight <= 0) {
    return {
      score: null,
      parts: outParts,
      signalsCompared,
    };
  }

  return {
    score: clampScore(weightedSum / activeWeight),
    parts: outParts,
    signalsCompared,
  };
}

function bumpHarder(category: FitCategoryLower): FitCategoryLower {
  if (category === "safety") return "match";
  if (category === "match") return "reach";
  return "reach";
}

export function fitCategory(input: FitCategoryInput): FitCategoryLower | null {
  const {
    openAdmission = null,
    isInternational = false,
    needsSubstantialAid = false,
    intlAidPolicy = null,
  } = input;

  if (openAdmission === true) {
    return "safety";
  }

  const admitRate = normalizeAdmitRate(input.admitRate);
  const sat = finiteOrNull(input.sat);
  const rawSat25 = finiteOrNull(input.sat25);
  const rawSat75 = finiteOrNull(input.sat75);
  const sat25 =
    rawSat25 !== null && rawSat75 !== null
      ? Math.min(rawSat25, rawSat75)
      : rawSat25;
  const sat75 =
    rawSat25 !== null && rawSat75 !== null
      ? Math.max(rawSat25, rawSat75)
      : rawSat75;
  const gpaNormalized4 = finiteOrNull(input.gpaNormalized4);
  const gpaAvg = finiteOrNull(input.gpaAvg);

  let base: FitCategoryLower | null = null;

  if (admitRate != null && admitRate < 0.15) {
    base = "reach";
  } else if (sat != null && sat25 != null && sat75 != null) {
    if (sat < sat25) {
      base = "reach";
    } else if (sat <= sat75) {
      base = "match";
    } else {
      // Plan v2 §8.5: closes the 15-50% admit-rate gap (never auto-Safety <= 50% admit rate).
      base = admitRate != null && admitRate > 0.5 ? "safety" : "match";
    }
  } else if (gpaNormalized4 != null && gpaAvg != null) {
    // Test-blind / missing SAT fallback using normalized 4.0 GPA + admit rate.
    if (gpaNormalized4 < gpaAvg - 0.15) {
      base = "reach";
    } else if (
      gpaNormalized4 >= gpaAvg + 0.1 &&
      admitRate != null &&
      admitRate > 0.5
    ) {
      base = "safety";
    } else {
      base = "match";
    }
  } else if (admitRate != null) {
    if (admitRate < 0.3) base = "reach";
    else if (admitRate <= 0.7) base = "match";
    else base = "safety";
  }

  if (base === null) return null;

  const aidPenaltyPolicy =
    intlAidPolicy === "NEED_AWARE" ||
    intlAidPolicy === "LIMITED" ||
    intlAidPolicy === "NONE";

  if (isInternational && needsSubstantialAid && aidPenaltyPolicy) {
    return bumpHarder(base);
  }

  return base;
}
