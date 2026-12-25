import type { AffordabilityRisk, College, CollegeAid, FitCategory, Preference, StudentProfile } from "@/generated/prisma/client";
import {
  evaluateCollegeFitDetailed,
  type CollegeFitInput,
  type DetailedCollegeFitResult,
  type StudentFitInput,
} from "@/lib/admissions/suggestions";
import { budgetUsdOf } from "@/lib/budget";
import { prisma } from "@/lib/db";
import { normalizeAdmitRate } from "@/lib/fit";

/*
 * The one place Reach / Match / Safety, cost risk and the reason come from. Every surface
 * evaluates live from the student's current profile; the copies on ListEntry are never read.
 * Students cannot set a category by hand.
 */

type Student = { profile: StudentProfile | null; preference: Preference | null } | null;

export type StudentFit = Omit<DetailedCollegeFitResult, "affordabilityRisk" | "category" | "reason"> & {
  /** Null when we can't judge; `prompt` then says what is missing. */
  category: FitCategory | null;
  reason: string | null;
  /** What the category rests on, e.g. "Based on your SAT". */
  basis: string | null;
  prompt: string | null;
  /** Null when the only verdict would be about a budget the student never gave. */
  affordabilityRisk: AffordabilityRisk | null;
};

function studentFitInput(user: Student): StudentFitInput {
  return {
    satScore: user?.profile?.satTakenScore ?? null,
    gpaNormalized4: user?.profile?.gpaNormalized4 ?? null,
    intendedMajor: user?.profile?.intendedMajor ?? null,
    budgetBand: user?.profile?.budgetBand ?? null,
    budgetUsd: user?.profile?.budgetUsd ?? null,
    country: user?.profile?.country ?? null,
    preferredSize: user?.preference?.preferredSize ?? null,
    preferredSetting: user?.preference?.preferredSetting ?? null,
    preferredRegions: user?.preference?.preferredRegions ?? [],
  };
}

/*
 * A category needs something real to rest on: the college's own odds (open or under 15%), or
 * the student's SAT or GPA set against the college's figures. An admit rate alone is not fit.
 */
function judge(student: StudentFitInput, college: College): { basis: string | null; prompt: string | null } {
  const rate = normalizeAdmitRate(college.admitRate);
  const satRange = college.testPolicy !== "TEST_BLIND" && college.sat25 != null && college.sat75 != null;
  const gpaRange = college.gpaAvg != null;
  const basis =
    college.openAdmission === true
      ? "Open admission"
      : rate != null && rate < 0.15
        ? "Based on its admit rate"
        : satRange && student.satScore != null
          ? "Based on your SAT"
          : gpaRange && student.gpaNormalized4 != null
            ? "Based on your GPA"
            : null;
  if (basis) return { basis, prompt: null };
  const prompt =
    satRange && gpaRange ? "Add your SAT or GPA" : satRange ? "Add your SAT score" : gpaRange ? "Add your GPA" : "Not enough data to judge";
  return { basis, prompt };
}

export function collegeFit(user: Student, college: College & { aid: CollegeAid | null }): StudentFit {
  const { tuition, aid, ...rest } = college;
  const input: CollegeFitInput = { ...rest, tuitionOutOfState: tuition, aid };
  const student = studentFitInput(user);
  const fit = evaluateCollegeFitDetailed(student, input);
  const { basis, prompt } = judge(student, college);
  const noBudget = budgetUsdOf(user?.profile) == null;
  return {
    ...fit,
    basis,
    prompt,
    ...(prompt && { category: null, reason: null, whatWouldChange: [prompt] }),
    affordabilityRisk: noBudget && fit.affordabilityRisk === "BUDGET_STRETCH" ? null : fit.affordabilityRisk,
  };
}

/** Live fit for every college on a student's list, by college id. */
export async function listFits(userId: string): Promise<Map<string, StudentFit>> {
  const [user, entries] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { profile: true, preference: true } }),
    prisma.listEntry.findMany({ where: { userId }, include: { college: { include: { aid: true } } } }),
  ]);
  return new Map(entries.map((e) => [e.collegeId, collegeFit(user, e.college)]));
}
