import { z } from "zod";

/** True only for real YYYY-MM-DD calendar dates (rejects 2026-02-31, 2026-13-01, etc.). */
export function isRealYmd(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export const scoreSchema = z
  .object({
    ebrw: z.number().int().min(200).max(800),
    math: z.number().int().min(200).max(800),
    takenAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine(isRealYmd, { message: "Enter a valid calendar date" }),
  })
  .refine((v) => v.ebrw % 10 === 0 && v.math % 10 === 0, { message: "Section scores end in 0" });

export function totalScore(ebrw: number, math: number): number {
  return ebrw + math;
}

/** Highest official total, which is what score-choice colleges look at first. */
export function bestTotal(scores: { score: number }[]): number | null {
  return scores.length ? Math.max(...scores.map((s) => s.score)) : null;
}
