import { z } from "zod";

export const scoreSchema = z
  .object({
    ebrw: z.number().int().min(200).max(800),
    math: z.number().int().min(200).max(800),
    takenAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .refine((v) => v.ebrw % 10 === 0 && v.math % 10 === 0, { message: "Section scores end in 0" });

export function totalScore(ebrw: number, math: number): number {
  return ebrw + math;
}

/** Highest official total, which is what score-choice colleges look at first. */
export function bestTotal(scores: { score: number }[]): number | null {
  return scores.length ? Math.max(...scores.map((s) => s.score)) : null;
}
