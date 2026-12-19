import type { GradeScale } from "@/generated/prisma/client";

const A_LEVEL_GRADE_POINTS: Record<string, number> = {
  "A*": 4.0,
  A: 3.9,
  B: 3.4,
  C: 2.9,
  D: 2.3,
  E: 1.8,
};

/*
 * IB Diploma total (out of 45) to an unweighted US 4.0 estimate.
 *
 * The IB publishes no GPA table (ibo.org, "IB grade conversion for
 * universities in the USA"), and a straight 39/45 x 4 = 3.47 understates
 * IB results badly. Instead this follows the reading US admissions offices
 * commonly use: subject grade 7 = A (4.0), 6 = A- (3.7), 5 = B (3.0), and the
 * published IB totals of admitted students at the most selective colleges
 * (about 40 to 43 for students whose GPAs sit at 3.9 to 4.0). Totals between
 * the anchors are read in a straight line. 24 is the diploma's pass mark.
 */
const IB_ANCHORS: [total: number, gpa: number][] = [
  [0, 0],
  [24, 2.5],
  [28, 3.0],
  [32, 3.4],
  [35, 3.65],
  [38, 3.85],
  [40, 3.95],
  [42, 4.0],
  [45, 4.0],
];

export function ibTotalToGpa(total: number): number {
  for (let i = 1; i < IB_ANCHORS.length; i++) {
    const [t1, g1] = IB_ANCHORS[i];
    if (total <= t1) {
      const [t0, g0] = IB_ANCHORS[i - 1];
      return round2(g0 + ((total - t0) / (t1 - t0)) * (g1 - g0));
    }
  }
  return 4.0;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function parseALevels(raw: string): number | null {
  const cleaned = raw.trim().toUpperCase().replace(/[\s,/+-]+/g, "");
  if (!cleaned) return null;

  const tokens = cleaned.match(/A\*|[ABCDE]/g);
  if (!tokens || tokens.join("") !== cleaned) {
    return null;
  }

  const total = tokens.reduce(
    (sum, token) => sum + (A_LEVEL_GRADE_POINTS[token] ?? 0),
    0,
  );
  return round2(total / tokens.length);
}

export function normalizeGpaTo4(
  scale: GradeScale | null | undefined,
  raw: string | number | null | undefined,
): number | null {
  if (!scale || raw === null || raw === undefined) return null;
  if (scale === "OTHER") return null;

  const rawString = typeof raw === "number" ? String(raw) : raw.trim();
  if (!rawString) return null;

  if (scale === "A_LEVELS") {
    return parseALevels(rawString);
  }

  const num = Number(rawString);
  if (!Number.isFinite(num) || num < 0) {
    return null;
  }

  switch (scale) {
    case "GPA_4": {
      if (num > 4.3) return null;
      return round2(Math.min(4.0, num));
    }
    case "GPA_5": {
      if (num > 5.0) return null;
      return round2((num / 5.0) * 4.0);
    }
    case "PERCENT_100": {
      if (num > 100) return null;
      return round2((num / 100) * 4.0);
    }
    case "IB_45": {
      if (num > 45) return null;
      return ibTotalToGpa(num);
    }
    default:
      return null;
  }
}
