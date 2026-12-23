import type { GradeScale } from "@/generated/prisma/client";

const A_LEVEL_GRADE_POINTS: Record<string, number> = {
  "A*": 4.0,
  A: 3.9,
  B: 3.4,
  C: 2.9,
  D: 2.3,
  E: 1.8,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function parseALevels(raw: string): number | null {
  const cleaned = raw.trim().toUpperCase().replace(/[\s,/]+/g, "");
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

  if (typeof raw === "number" && !Number.isFinite(raw)) return null;
  const rawString = typeof raw === "number" ? String(raw) : raw.trim();
  if (!rawString) return null;

  if (scale === "A_LEVELS") {
    return parseALevels(rawString);
  }

  if (!/^\d+(?:\.\d+)?$/.test(rawString)) {
    return null;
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
      return round2((num / 45) * 4.0);
    }
    default:
      return null;
  }
}
