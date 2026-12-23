import { z } from "zod";
import {
  BudgetBand,
  CampusSetting,
  CollegeSize,
  EnglishTestType,
  GradeScale,
  SatStatus,
  StudyWindow,
} from "@/generated/prisma/client";
import { normalizeGpaTo4 } from "@/lib/admissions/gpa";
import { evaluateCollegeFit } from "@/lib/admissions/suggestions";
import { bandForUsd } from "@/lib/budget";
import { prisma } from "@/lib/db";

import { isRealYmd } from "@/lib/scores";

export const MAX_ACTIVITIES = 10;
export const MAX_HONORS = 5;

const optionalDateString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealYmd, { message: "Enter a valid calendar date" })
  .nullable()
  .optional();

const optionalSatScore = z
  .number()
  .int()
  .min(400)
  .max(1600)
  .refine((v) => v % 10 === 0, { message: "SAT scores end in 0" })
  .nullable()
  .optional();

export const academicsSchema = z.object({
  section: z.literal("academics"),
  schoolName: z.string().trim().max(120).nullable().optional(),
  curriculum: z.string().trim().max(80).nullable().optional(),
  gpaScale: z.nativeEnum(GradeScale).nullable().optional(),
  gpaRaw: z.string().trim().max(40).nullable().optional(),
  gpaNormalized4Manual: z.number().min(0).max(4).nullable().optional(),
  intendedMajor: z.string().trim().min(1).max(80).nullable().optional(),
  budgetBand: z.nativeEnum(BudgetBand).nullable().optional(),
  budgetUsd: z.number().int().min(0).max(1_000_000).nullable().optional(),
  satStatus: z.nativeEnum(SatStatus).nullable().optional(),
  satTakenScore: optionalSatScore,
  satTargetScore: optionalSatScore,
  satTestDate: optionalDateString,
  studyWindow: z.nativeEnum(StudyWindow).nullable().optional(),
  englishTestType: z.nativeEnum(EnglishTestType).optional(),
  englishTestScore: z.string().trim().max(40).nullable().optional(),
  englishTestDate: optionalDateString,
  englishWaiverNote: z.string().trim().max(240).nullable().optional(),
});

export const budgetSchema = z.object({
  section: z.literal("budget"),
  budgetUsd: z.number().int().min(0).max(1_000_000).nullable(),
});

/** Save the family budget (Money & Aid and Profile share it) and refresh college fit. */
export async function updateBudget(userId: string, budgetUsd: number | null) {
  await prisma.studentProfile.upsert({
    where: { userId },
    update: { budgetUsd, budgetBand: bandForUsd(budgetUsd) },
    create: { userId, budgetUsd, budgetBand: bandForUsd(budgetUsd) },
  });
  await refreshUserListFit(userId);
}

export const preferencesSchema = z.object({
  section: z.literal("preferences"),
  preferredSize: z.nativeEnum(CollegeSize).nullable().optional(),
  preferredSetting: z.nativeEnum(CampusSetting).nullable().optional(),
  preferredRegions: z.array(z.string().trim().min(1).max(40)).max(6).optional(),
  needAid: z.boolean().optional(),
  testOptionalOnly: z.boolean().optional(),
  earlyInterest: z.boolean().optional(),
});

export const activityCreateSchema = z.object({
  kind: z.literal("activity"),
  title: z.string().trim().min(1).max(80),
  type: z.string().trim().max(60).nullable().optional(),
  // Common App limits: position 50, organization 100, description 150 (issue #56)
  role: z.string().trim().max(50).nullable().optional(),
  organization: z.string().trim().max(100).nullable().optional(),
  description: z.string().trim().max(150).nullable().optional(),
  hoursPerWeek: z.number().int().min(1).max(80).nullable().optional(),
  weeksPerYear: z.number().int().min(1).max(52).nullable().optional(),
});

export const honorCreateSchema = z.object({
  kind: z.literal("honor"),
  title: z.string().trim().min(1).max(100),
  level: z.string().trim().max(40).nullable().optional(),
  gradeLevel: z.string().trim().max(40).nullable().optional(),
});

export type AcademicsInput = z.infer<typeof academicsSchema>;
export type PreferencesInput = z.infer<typeof preferencesSchema>;
export type ActivityCreateInput = z.infer<typeof activityCreateSchema>;
export type HonorCreateInput = z.infer<typeof honorCreateSchema>;

function toUtcDate(ymd: string | null | undefined): Date | null | undefined {
  if (ymd === undefined) return undefined;
  if (ymd === null || ymd === "") return null;
  return new Date(`${ymd}T00:00:00.000Z`);
}

/**
 * Recomputes cached fit scores/categories/reasons for every college on the
 * student's list whenever Stage 2 academics, scores, budget, or preferences change.
 */
export async function refreshUserListFit(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      preference: true,
      listEntries: {
        include: { college: { include: { aid: true } } },
      },
    },
  });
  if (!user || user.listEntries.length === 0) return;

  const studentFit = {
    satScore: user.profile?.satTakenScore ?? null,
    gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
    intendedMajor: user.profile?.intendedMajor ?? null,
    budgetBand: user.profile?.budgetBand ?? null,
    budgetUsd: user.profile?.budgetUsd ?? null,
    country: user.profile?.country ?? null,
    preferredSize: user.preference?.preferredSize ?? null,
    preferredSetting: user.preference?.preferredSetting ?? null,
    preferredRegions: user.preference?.preferredRegions ?? [],
  };

  await prisma.$transaction(
    user.listEntries.map((entry) => {
      const c = entry.college;
      const fit = evaluateCollegeFit(studentFit, {
        id: c.id,
        slug: c.slug,
        name: c.name,
        shortName: c.shortName,
        city: c.city,
        state: c.state,
        region: c.region,
        control: c.control,
        setting: c.setting,
        size: c.size,
        admitRate: c.admitRate,
        openAdmission: c.openAdmission,
        sat25: c.sat25,
        sat75: c.sat75,
        gpaAvg: c.gpaAvg,
        costOfAttendance: c.costOfAttendance,
        tuitionInState: c.tuitionInState,
        tuitionOutOfState: c.tuition,
        roomBoardOnCampus: c.roomBoardOnCampus,
        booksSupplies: c.booksSupplies,
        testPolicy: c.testPolicy,
        popularMajors: c.popularMajors,
        aid: c.aid
          ? {
              intlAidPolicy: c.aid.intlAidPolicy,
              meetsFullNeedIntl: c.aid.meetsFullNeedIntl,
              meritAidIntl: c.aid.meritAidIntl,
              isfaaAccepted: c.aid.isfaaAccepted,
              avgIntlAwardUsd: c.aid.avgIntlAwardUsd,
            }
          : null,
      });

      return prisma.listEntry.update({
        where: { id: entry.id },
        data: {
          category: fit.category,
          fitScore: fit.fitScore,
          affordabilityRisk: fit.affordabilityRisk,
          signalsCompared: fit.signalsCompared,
          reason: fit.reason,
        },
      });
    }),
  );
}

export async function updateAcademicsAndTests(
  userId: string,
  input: AcademicsInput,
) {
  const existing = await prisma.studentProfile.findUnique({
    where: { userId },
  });

  const nextScale =
    input.gpaScale !== undefined ? input.gpaScale : existing?.gpaScale ?? null;
  const nextRaw =
    input.gpaRaw !== undefined ? input.gpaRaw : existing?.gpaRaw ?? null;

  let nextNormalized4: number | null = normalizeGpaTo4(nextScale, nextRaw);
  if (
    nextScale === "OTHER" &&
    input.gpaNormalized4Manual !== undefined
  ) {
    nextNormalized4 = input.gpaNormalized4Manual;
  } else if (
    nextScale === "OTHER" &&
    input.gpaNormalized4Manual === undefined &&
    existing?.gpaScale === "OTHER"
  ) {
    nextNormalized4 = existing?.gpaNormalized4 ?? null;
  }

  const profileData = {
    ...(input.schoolName !== undefined && {
      schoolName: input.schoolName || null,
    }),
    ...(input.curriculum !== undefined && {
      curriculum: input.curriculum || null,
    }),
    ...(input.gpaScale !== undefined && { gpaScale: input.gpaScale }),
    ...(input.gpaRaw !== undefined && { gpaRaw: input.gpaRaw || null }),
    gpaNormalized4: nextNormalized4,
    ...(input.intendedMajor !== undefined && {
      intendedMajor: input.intendedMajor || null,
    }),
    ...(input.budgetBand !== undefined && {
      budgetBand: input.budgetBand,
      ...(input.budgetUsd === undefined && { budgetUsd: null }),
    }),
    ...(input.budgetUsd !== undefined && { budgetUsd: input.budgetUsd, budgetBand: bandForUsd(input.budgetUsd) }),
    ...(input.satStatus !== undefined && { satStatus: input.satStatus }),
    ...(input.satTakenScore !== undefined && {
      satTakenScore: input.satTakenScore,
    }),
    ...(input.satTargetScore !== undefined && {
      satTargetScore: input.satTargetScore,
    }),
    ...(input.satTestDate !== undefined && {
      satTestDate: toUtcDate(input.satTestDate),
    }),
    ...(input.studyWindow !== undefined && { studyWindow: input.studyWindow }),
    ...(input.englishTestType !== undefined && {
      englishTestType: input.englishTestType,
    }),
    ...(input.englishTestScore !== undefined && {
      englishTestScore: input.englishTestScore || null,
    }),
    ...(input.englishTestDate !== undefined && {
      englishTestDate: toUtcDate(input.englishTestDate),
    }),
    ...(input.englishWaiverNote !== undefined && {
      englishWaiverNote: input.englishWaiverNote || null,
    }),
  };

  const saved = await prisma.$transaction(async (tx) => {
    const profile = await tx.studentProfile.upsert({
      where: { userId },
      update: profileData,
      create: { userId, ...profileData },
    });

    if (input.intendedMajor !== undefined) {
      const majors =
        input.intendedMajor && input.intendedMajor !== "Not sure yet"
          ? [input.intendedMajor]
          : [];
      await tx.preference.upsert({
        where: { userId },
        update: { majors },
        create: { userId, majors },
      });
    }

    return profile;
  });

  await refreshUserListFit(userId);
  return saved;
}

export async function updatePreferences(
  userId: string,
  input: PreferencesInput,
) {
  const data = {
    ...(input.preferredSize !== undefined && {
      preferredSize: input.preferredSize,
    }),
    ...(input.preferredSetting !== undefined && {
      preferredSetting: input.preferredSetting,
    }),
    ...(input.preferredRegions !== undefined && {
      preferredRegions: input.preferredRegions,
    }),
    ...(input.needAid !== undefined && { needAid: input.needAid }),
    ...(input.testOptionalOnly !== undefined && {
      testOptionalOnly: input.testOptionalOnly,
    }),
    ...(input.earlyInterest !== undefined && {
      earlyInterest: input.earlyInterest,
    }),
  };

  const pref = await prisma.preference.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      majors: [],
      preferredRegions: input.preferredRegions ?? [],
      ...data,
    },
  });

  await refreshUserListFit(userId);
  return pref;
}

export async function addActivity(userId: string, input: ActivityCreateInput) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`profile-activity:${userId}`}::text))`;
    const count = await tx.activity.count({ where: { userId } });
    if (count >= MAX_ACTIVITIES) {
      return {
        ok: false as const,
        error: "limit_reached" as const,
        limit: MAX_ACTIVITIES,
      };
    }
    const activity = await tx.activity.create({
      data: {
        userId,
        title: input.title,
        type: input.type || null,
        role: input.role || null,
        organization: input.organization || null,
        description: input.description || null,
        hoursPerWeek: input.hoursPerWeek ?? null,
        weeksPerYear: input.weeksPerYear ?? null,
        position: count,
      },
    });
    return { ok: true as const, activity };
  });
}

export async function deleteActivity(userId: string, id: string) {
  const deleted = await prisma.activity.deleteMany({
    where: { id, userId },
  });
  return deleted.count > 0;
}

export async function addHonor(userId: string, input: HonorCreateInput) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`profile-honor:${userId}`}::text))`;
    const count = await tx.honor.count({ where: { userId } });
    if (count >= MAX_HONORS) {
      return {
        ok: false as const,
        error: "limit_reached" as const,
        limit: MAX_HONORS,
      };
    }
    const honor = await tx.honor.create({
      data: {
        userId,
        title: input.title,
        level: input.level || null,
        gradeLevel: input.gradeLevel || null,
        position: count,
      },
    });
    return { ok: true as const, honor };
  });
}

export async function deleteHonor(userId: string, id: string) {
  const deleted = await prisma.honor.deleteMany({
    where: { id, userId },
  });
  return deleted.count > 0;
}
