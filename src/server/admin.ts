import { z } from "zod";
import {
  ApplicationPlatform,
  ApplicationRoundType,
  CampusSetting,
  CollegeControl,
  CollegeSize,
  DeadlineTimeRule,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import {
  SCORECARD_FIELDS,
  mapScorecardSchool,
  type ScorecardMappedCollege,
} from "@/lib/admissions/scorecard";
import { evaluateCollegeFreshness } from "@/lib/admissions/stale-facts";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

function isValidIanaTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function requireAdminApi() {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false as const, status: 401 as const };
  }
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, role: true, deletedAt: true },
  });
  if (!user || user.deletedAt || user.role !== "ADMIN") {
    return { ok: false as const, status: 403 as const };
  }
  return { ok: true as const, user };
}

export async function listCollegesForAdmin() {
  const rows = await prisma.college.findMany({
    orderBy: { name: "asc" },
    include: {
      aid: true,
      requirements: true,
      rounds: { orderBy: { deadlineAt: "asc" } },
      dataSources: { orderBy: { checkedAt: "desc" } },
      _count: { select: { listEntries: true, applications: true } },
    },
  });

  const now = new Date();
  return rows.map((c) => ({
    ...c,
    freshness: evaluateCollegeFreshness(c.dataSources, now),
  }));
}

export const collegeUpsertSchema = z.object({
  id: z.string().trim().min(1).max(64).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(160),
  shortName: z.string().trim().max(40).nullable().optional(),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(16),
  region: z.string().trim().min(1).max(40),
  control: z.nativeEnum(CollegeControl),
  setting: z.nativeEnum(CampusSetting),
  size: z.nativeEnum(CollegeSize),
  undergradCount: z.number().int().min(0).max(200_000).nullable().optional(),
  admitRate: z.number().min(0).max(1).nullable().optional(),
  sat25: z.number().int().min(400).max(1600).nullable().optional(),
  sat75: z.number().int().min(400).max(1600).nullable().optional(),
  gpaAvg: z.number().min(0).max(4).nullable().optional(),
  costOfAttendance: z.number().int().min(0).max(200_000).nullable().optional(),
  tuition: z.number().int().min(0).max(200_000).nullable().optional(),
  intlPercent: z.number().min(0).max(1).nullable().optional(),
  retentionRate: z.number().min(0).max(1).nullable().optional(),
  graduationRate: z.number().min(0).max(1).nullable().optional(),
  testPolicy: z.nativeEnum(TestPolicy),
  popularMajors: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  websiteUrl: z.string().trim().url().nullable().optional(),
  isSample: z.boolean().optional(),
  aid: z
    .object({
      intlAidPolicy: z.nativeEnum(IntlAidPolicy),
      meetsFullNeedIntl: z.boolean(),
      meritAidIntl: z.boolean(),
      isfaaAccepted: z.boolean(),
      cssProfileRequired: z.boolean(),
      cssFeeWaiverAvailable: z.boolean(),
      intlRecipientsCount: z.number().int().min(0).max(50_000).nullable().optional(),
      avgIntlAwardUsd: z.number().int().min(0).max(200_000).nullable().optional(),
      aidDeadlineNote: z.string().trim().max(240).nullable().optional(),
      netPriceCalcUrl: z.string().trim().url().nullable().optional(),
    })
    .optional(),
  requirements: z
    .object({
      platform: z.nativeEnum(ApplicationPlatform),
      supplementCount: z.number().int().min(0).max(20),
      recCount: z.number().int().min(0).max(10),
      interviewPolicy: z.string().trim().max(240).nullable().optional(),
      englishMinIelts: z.number().min(0).max(9).nullable().optional(),
      englishMinToefl: z.number().int().min(0).max(120).nullable().optional(),
      englishMinDet: z.number().int().min(10).max(160).nullable().optional(),
      englishWaiverAvailable: z.boolean(),
      appFeeUsd: z.number().int().min(0).max(500).nullable().optional(),
      feeWaiverAvailable: z.boolean(),
      notes: z.string().trim().max(500).nullable().optional(),
    })
    .optional(),
  source: z
    .object({
      category: z.string().trim().min(1).max(40).default("admissions"),
      sourceName: z.string().trim().min(1).max(120),
      sourceUrl: z.string().trim().url().nullable().optional(),
      notes: z.string().trim().max(240).nullable().optional(),
    })
    .optional(),
});

export type CollegeUpsertInput = z.infer<typeof collegeUpsertSchema>;

export async function upsertCollegeAdmin(input: CollegeUpsertInput) {
  return prisma.$transaction(async (tx) => {
    const coreData = {
      slug: input.slug,
      name: input.name,
      shortName: input.shortName ?? null,
      city: input.city,
      state: input.state,
      region: input.region,
      control: input.control,
      setting: input.setting,
      size: input.size,
      undergradCount: input.undergradCount ?? null,
      admitRate: input.admitRate ?? null,
      sat25: input.sat25 ?? null,
      sat75: input.sat75 ?? null,
      gpaAvg: input.gpaAvg ?? null,
      costOfAttendance: input.costOfAttendance ?? null,
      tuition: input.tuition ?? null,
      intlPercent: input.intlPercent ?? null,
      retentionRate: input.retentionRate ?? null,
      graduationRate: input.graduationRate ?? null,
      testPolicy: input.testPolicy,
      popularMajors: input.popularMajors ?? [],
      websiteUrl: input.websiteUrl ?? null,
      ...(input.isSample !== undefined && { isSample: input.isSample }),
    };

    const college = input.id
      ? await tx.college.update({ where: { id: input.id }, data: coreData })
      : await tx.college.upsert({
          where: { slug: input.slug },
          update: coreData,
          create: { ...coreData, isSample: input.isSample ?? false },
        });

    if (input.aid) {
      const aidData = {
        intlAidPolicy: input.aid.intlAidPolicy,
        meetsFullNeedIntl: input.aid.meetsFullNeedIntl,
        meritAidIntl: input.aid.meritAidIntl,
        isfaaAccepted: input.aid.isfaaAccepted,
        cssProfileRequired: input.aid.cssProfileRequired,
        cssFeeWaiverAvailable: input.aid.cssFeeWaiverAvailable,
        intlRecipientsCount: input.aid.intlRecipientsCount ?? null,
        avgIntlAwardUsd: input.aid.avgIntlAwardUsd ?? null,
        aidDeadlineNote: input.aid.aidDeadlineNote ?? null,
        netPriceCalcUrl: input.aid.netPriceCalcUrl ?? null,
      };
      await tx.collegeAid.upsert({
        where: { collegeId: college.id },
        update: aidData,
        create: { collegeId: college.id, ...aidData },
      });
    }

    if (input.requirements) {
      const reqData = {
        platform: input.requirements.platform,
        commonAppRequired: input.requirements.platform === "COMMON_APP",
        supplementCount: input.requirements.supplementCount,
        recCount: input.requirements.recCount,
        interviewPolicy: input.requirements.interviewPolicy ?? null,
        englishMinIelts: input.requirements.englishMinIelts ?? null,
        englishMinToefl: input.requirements.englishMinToefl ?? null,
        englishMinDet: input.requirements.englishMinDet ?? null,
        englishWaiverAvailable: input.requirements.englishWaiverAvailable,
        appFeeUsd: input.requirements.appFeeUsd ?? null,
        feeWaiverAvailable: input.requirements.feeWaiverAvailable,
        notes: input.requirements.notes ?? null,
      };
      await tx.collegeRequirement.upsert({
        where: { collegeId: college.id },
        update: reqData,
        create: { collegeId: college.id, ...reqData },
      });
    }

    if (input.source) {
      await tx.dataSource.create({
        data: {
          collegeId: college.id,
          category: input.source.category,
          sourceName: input.source.sourceName,
          sourceUrl: input.source.sourceUrl ?? null,
          checkedAt: new Date(),
          notes: input.source.notes ?? null,
        },
      });
    }

    return college;
  });
}

export async function deleteCollegeAdmin(collegeId: string) {
  const deleted = await prisma.college.deleteMany({ where: { id: collegeId } });
  return deleted.count > 0;
}

export const roundUpsertSchema = z.object({
  id: z.string().trim().min(1).max(64).optional(),
  collegeId: z.string().trim().min(1).max(64),
  name: z.string().trim().min(1).max(80),
  roundType: z.nativeEnum(ApplicationRoundType),
  deadlineIso: z.string().datetime(),
  timeRule: z.nativeEnum(DeadlineTimeRule),
  collegeTimeZone: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .refine(isValidIanaTimeZone, "Invalid time zone"),
  isBinding: z.boolean().default(false),
  isRestrictive: z.boolean().default(false),
  notes: z.string().trim().max(240).nullable().optional(),
});

export async function upsertCollegeRoundAdmin(
  input: z.infer<typeof roundUpsertSchema>,
) {
  const data = {
    collegeId: input.collegeId,
    name: input.name,
    roundType: input.roundType,
    deadlineAt: new Date(input.deadlineIso),
    timeRule: input.timeRule,
    collegeTimeZone: input.collegeTimeZone,
    isBinding: input.isBinding,
    isRestrictive: input.isRestrictive,
    notes: input.notes ?? null,
  };

  if (input.id) {
    return prisma.collegeRound.update({ where: { id: input.id }, data });
  }
  return prisma.collegeRound.create({ data });
}

export async function deleteCollegeRoundAdmin(roundId: string) {
  const deleted = await prisma.collegeRound.deleteMany({
    where: { id: roundId },
  });
  return deleted.count > 0;
}

export const dataSourceCreateSchema = z.object({
  collegeId: z.string().trim().min(1).max(64),
  category: z.string().trim().min(1).max(40),
  sourceName: z.string().trim().min(1).max(120),
  sourceUrl: z.string().trim().url().nullable().optional(),
  checkedAtIso: z.string().datetime().optional(),
  notes: z.string().trim().max(240).nullable().optional(),
});

export async function addDataSourceAdmin(
  input: z.infer<typeof dataSourceCreateSchema>,
) {
  return prisma.dataSource.create({
    data: {
      collegeId: input.collegeId,
      category: input.category,
      sourceName: input.sourceName,
      sourceUrl: input.sourceUrl ?? null,
      checkedAt: input.checkedAtIso ? new Date(input.checkedAtIso) : new Date(),
      notes: input.notes ?? null,
    },
  });
}

export async function deleteDataSourceAdmin(id: string) {
  const deleted = await prisma.dataSource.deleteMany({ where: { id } });
  return deleted.count > 0;
}

export const cdsH6ApplySchema = z.object({
  mode: z.literal("apply"),
  collegeId: z.string().trim().min(1).max(64),
  intlAidPolicy: z.nativeEnum(IntlAidPolicy),
  meetsFullNeedIntl: z.boolean(),
  meritAidIntl: z.boolean(),
  isfaaAccepted: z.boolean(),
  cssProfileRequired: z.boolean(),
  cssFeeWaiverAvailable: z.boolean(),
  intlRecipientsCount: z.number().int().min(0).max(50_000).nullable(),
  avgIntlAwardUsd: z.number().int().min(0).max(200_000).nullable(),
  sourceName: z.string().trim().min(1).max(120).optional(),
  sourceUrl: z.string().trim().url().nullable().optional(),
  notes: z.string().trim().max(240).nullable().optional(),
});

export async function applyCdsH6ToCollege(
  input: z.infer<typeof cdsH6ApplySchema>,
) {
  return prisma.$transaction(async (tx) => {
    const aid = await tx.collegeAid.upsert({
      where: { collegeId: input.collegeId },
      update: {
        intlAidPolicy: input.intlAidPolicy,
        meetsFullNeedIntl: input.meetsFullNeedIntl,
        meritAidIntl: input.meritAidIntl,
        isfaaAccepted: input.isfaaAccepted,
        cssProfileRequired: input.cssProfileRequired,
        cssFeeWaiverAvailable: input.cssFeeWaiverAvailable,
        intlRecipientsCount: input.intlRecipientsCount,
        avgIntlAwardUsd: input.avgIntlAwardUsd,
      },
      create: {
        collegeId: input.collegeId,
        intlAidPolicy: input.intlAidPolicy,
        meetsFullNeedIntl: input.meetsFullNeedIntl,
        meritAidIntl: input.meritAidIntl,
        isfaaAccepted: input.isfaaAccepted,
        cssProfileRequired: input.cssProfileRequired,
        cssFeeWaiverAvailable: input.cssFeeWaiverAvailable,
        intlRecipientsCount: input.intlRecipientsCount,
        avgIntlAwardUsd: input.avgIntlAwardUsd,
      },
    });

    const source = await tx.dataSource.create({
      data: {
        collegeId: input.collegeId,
        category: "aid",
        sourceName: input.sourceName || "Common Data Set Section H6",
        sourceUrl: input.sourceUrl ?? null,
        checkedAt: new Date(),
        notes: input.notes ?? null,
      },
    });

    return { aid, source };
  });
}

export const scorecardMappedSchema = z.object({
  scorecardId: z.number().int().nullable(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(160),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(16),
  region: z.string().trim().min(1).max(40),
  control: z.nativeEnum(CollegeControl),
  setting: z.nativeEnum(CampusSetting),
  size: z.nativeEnum(CollegeSize),
  undergradCount: z.number().int().min(0).max(200_000).nullable(),
  admitRate: z.number().min(0).max(1).nullable(),
  sat25: z.number().int().min(400).max(1600).nullable(),
  sat75: z.number().int().min(400).max(1600).nullable(),
  costOfAttendance: z.number().int().min(0).max(200_000).nullable(),
  tuition: z.number().int().min(0).max(200_000).nullable(),
  intlPercent: z.number().min(0).max(1).nullable(),
  retentionRate: z.number().min(0).max(1).nullable(),
  graduationRate: z.number().min(0).max(1).nullable(),
  testPolicy: z.nativeEnum(TestPolicy),
  websiteUrl: z.string().trim().url().nullable(),
});

/**
 * Upserts Scorecard-sourced factual fields without overwriting manually
 * verified aid policies, requirements, or application rounds.
 */
export async function importScorecardCollege(
  mapped: ScorecardMappedCollege,
  options?: { sourceUrl?: string | null },
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.college.findUnique({
      where: { slug: mapped.slug },
      select: { id: true, testPolicy: true },
    });

    const coreUpdate = {
      name: mapped.name,
      city: mapped.city,
      state: mapped.state,
      region: mapped.region,
      control: mapped.control,
      setting: mapped.setting,
      size: mapped.size,
      undergradCount: mapped.undergradCount,
      admitRate: mapped.admitRate,
      sat25: mapped.sat25,
      sat75: mapped.sat75,
      costOfAttendance: mapped.costOfAttendance,
      tuition: mapped.tuition,
      intlPercent: mapped.intlPercent,
      retentionRate: mapped.retentionRate,
      graduationRate: mapped.graduationRate,
      websiteUrl: mapped.websiteUrl,
      isSample: false,
      ...(existing?.testPolicy === "UNKNOWN" || !existing
        ? { testPolicy: mapped.testPolicy }
        : {}),
    };

    const college = await tx.college.upsert({
      where: { slug: mapped.slug },
      update: coreUpdate,
      create: {
        slug: mapped.slug,
        ...coreUpdate,
      },
    });

    const source = await tx.dataSource.create({
      data: {
        collegeId: college.id,
        category: "admissions",
        sourceName: "US College Scorecard",
        sourceUrl:
          options?.sourceUrl ??
          (mapped.scorecardId
            ? `https://collegescorecard.ed.gov/school/?${mapped.scorecardId}`
            : "https://collegescorecard.ed.gov/"),
        checkedAt: new Date(),
        notes: mapped.scorecardId
          ? `Scorecard unit ID ${mapped.scorecardId}`
          : "Imported via Scorecard JSON",
      },
    });

    return { college, source, created: !existing };
  });
}

export async function searchScorecardApi(query: string) {
  const apiKey = process.env.COLLEGE_SCORECARD_API_KEY || "DEMO_KEY";
  const url = new URL("https://api.data.gov/ed/collegescorecard/v1/schools.json");
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("school.name", query);
  url.searchParams.set("fields", SCORECARD_FIELDS.join(","));
  url.searchParams.set("per_page", "10");

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`College Scorecard API error (${res.status})`);
  }

  const json = (await res.json()) as {
    results?: Array<Record<string, unknown>>;
  };
  return (json.results ?? [])
    .map(mapScorecardSchool)
    .filter((item): item is ScorecardMappedCollege => item !== null);
}
