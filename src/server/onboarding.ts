import { z } from "zod";
import {
  BudgetBand,
  SatStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { syncApplicationDeadlinesForUser } from "@/server/deadlines";

function isValidIanaTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const onboardingPatchSchema = z.object({
  preferredName: z.string().trim().min(1).max(80).optional(),
  ageConfirmed: z.boolean().optional(),
  gradeLevel: z.string().trim().min(1).max(40).optional(),
  graduationYear: z.number().int().min(2025).max(2035).optional(),
  country: z.string().trim().min(1).max(80).optional(),
  budgetBand: z.nativeEnum(BudgetBand).optional(),
  intendedMajor: z.string().trim().min(1).max(80).optional(),
  satStatus: z.nativeEnum(SatStatus).optional(),
  satTestDate: z.iso.date().nullable().optional(),
  satTakenScore: z
    .number()
    .int()
    .min(400)
    .max(1600)
    .refine((v) => v % 10 === 0, { message: "SAT scores end in 0" })
    .nullable()
    .optional(),
  timeZone: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .refine(isValidIanaTimeZone, "Invalid time zone")
    .optional(),
  onboardingStep: z.number().int().min(0).max(7).optional(),
});

export const onboardingCompleteSchema = onboardingPatchSchema.extend({
  ageConfirmed: z.literal(true, {
    error: "You must be 13 or older to use Caliber.",
  }),
});

export type OnboardingPatchInput = z.infer<typeof onboardingPatchSchema>;
export type OnboardingCompleteInput = z.infer<typeof onboardingCompleteSchema>;

export async function saveOnboardingProgress(
  userId: string,
  input: OnboardingPatchInput,
) {
  const profile = await prisma.$transaction(async (tx) => {
    if (input.preferredName || input.ageConfirmed === true || input.timeZone) {
      await tx.user.update({
        where: { id: userId },
        data: {
          ...(input.preferredName ? { name: input.preferredName } : {}),
          ...(input.ageConfirmed === true ? { ageConfirmedAt: new Date() } : {}),
          ...(input.timeZone ? { timeZone: input.timeZone } : {}),
        },
      });
    }

    const saved = await tx.studentProfile.upsert({
      where: { userId },
      update: {
        ...(input.preferredName !== undefined && {
          preferredName: input.preferredName,
        }),
        ...(input.gradeLevel !== undefined && { gradeLevel: input.gradeLevel }),
        ...(input.graduationYear !== undefined && {
          graduationYear: input.graduationYear,
        }),
        ...(input.country !== undefined && { country: input.country }),
        ...(input.budgetBand !== undefined && { budgetBand: input.budgetBand }),
        ...(input.intendedMajor !== undefined && {
          intendedMajor: input.intendedMajor,
        }),
        satTestDate: input.satTestDate ? new Date(input.satTestDate) : input.satTestDate,
        ...(input.satStatus !== undefined && { satStatus: input.satStatus }),
        ...(input.satTakenScore !== undefined && {
          satTakenScore: input.satTakenScore,
        }),
        ...(input.onboardingStep !== undefined && {
          onboardingStep: input.onboardingStep,
        }),
      },
      create: {
        userId,
        preferredName: input.preferredName,
        gradeLevel: input.gradeLevel,
        graduationYear: input.graduationYear,
        country: input.country,
        budgetBand: input.budgetBand,
        intendedMajor: input.intendedMajor,
        satStatus: input.satStatus,
        satTestDate: input.satTestDate ? new Date(input.satTestDate) : input.satTestDate,
        satTakenScore: input.satTakenScore,
        onboardingStep: input.onboardingStep ?? 0,
      },
    });

    if (input.intendedMajor) {
      await tx.preference.upsert({
        where: { userId },
        update: {
          majors:
            input.intendedMajor === "Not sure yet"
              ? []
              : [input.intendedMajor],
        },
        create: {
          userId,
          majors:
            input.intendedMajor === "Not sure yet"
              ? []
              : [input.intendedMajor],
        },
      });
    }

    return saved;
  });

  if (input.timeZone) {
    await syncApplicationDeadlinesForUser(userId);
  }
  return profile;
}

export async function completeOnboarding(
  userId: string,
  input: OnboardingCompleteInput,
) {
  const now = new Date();
  const profile = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        ...(input.preferredName ? { name: input.preferredName } : {}),
        ...(input.timeZone ? { timeZone: input.timeZone } : {}),
        ageConfirmedAt: now,
        onboardedAt: now,
      },
    });

    const saved = await tx.studentProfile.upsert({
      where: { userId },
      update: {
        preferredName: input.preferredName,
        gradeLevel: input.gradeLevel,
        graduationYear: input.graduationYear,
        country: input.country,
        budgetBand: input.budgetBand,
        intendedMajor: input.intendedMajor,
        satStatus: input.satStatus,
        satTestDate: input.satTestDate ? new Date(input.satTestDate) : input.satTestDate,
        ...(input.satTakenScore !== undefined && {
          satTakenScore: input.satTakenScore,
        }),
        onboardingStep: 7,
      },
      create: {
        userId,
        preferredName: input.preferredName,
        gradeLevel: input.gradeLevel,
        graduationYear: input.graduationYear,
        country: input.country,
        budgetBand: input.budgetBand,
        intendedMajor: input.intendedMajor,
        satStatus: input.satStatus,
        satTestDate: input.satTestDate ? new Date(input.satTestDate) : input.satTestDate,
        satTakenScore: input.satTakenScore ?? null,
        onboardingStep: 7,
      },
    });

    if (input.intendedMajor) {
      await tx.preference.upsert({
        where: { userId },
        update: {
          majors:
            input.intendedMajor === "Not sure yet"
              ? []
              : [input.intendedMajor],
        },
        create: {
          userId,
          majors:
            input.intendedMajor === "Not sure yet"
              ? []
              : [input.intendedMajor],
        },
      });
    }

    return saved;
  });

  if (input.timeZone) {
    await syncApplicationDeadlinesForUser(userId);
  }
  return profile;
}
