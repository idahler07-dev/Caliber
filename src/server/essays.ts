import { enUS } from "date-fns/locale";
import { formatInTimeZone } from "date-fns-tz";
import type { Prisma } from "@/generated/prisma/client";
import type {
  ApplicationPlatform,
  EssayStatus,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { routeAiModel, type AiAllowanceResult } from "@/lib/ai/cost-guard";
import {
  formatDeadline,
  resolveRoundDeadline,
} from "@/lib/deadlines";
import {
  COLLEGE_SUPPLEMENT_PRESETS,
  groupSimilarEssays,
  PLATFORM_ESSAY_PRESETS,
  type SimilarEssayGroup,
} from "@/lib/essays/prompts";
import {
  countWords,
  stripHtmlToText,
} from "@/lib/essays/word-count";
import type { StructuredEssayFeedback } from "@/lib/essays/feedback";
import { runEssayFeedbackModel } from "@/server/ai-client";
import {
  getEssayFeedbackAllowance,
  recordAiTokens,
  releaseAiQuota,
  reserveAiQuota,
} from "@/server/ai-usage";

export type EssaySummaryItem = {
  id: string;
  collegeId: string | null;
  collegeName: string | null;
  collegeShortName: string | null;
  collegeSlug: string | null;
  platform: ApplicationPlatform;
  title: string;
  prompt: string;
  wordLimit: number | null;
  wordCount: number;
  status: EssayStatus;
  dueAt: string | null;
  dueDisplay: string | null;
  versionCount: number;
  feedbackCount: number;
  updatedAt: string;
};

export type EssayCollegeGroup = {
  collegeId: string;
  collegeName: string;
  collegeShortName: string | null;
  collegeSlug: string;
  platform: ApplicationPlatform;
  essays: EssaySummaryItem[];
};

export type EssayListCollegeOption = {
  id: string;
  name: string;
  shortName: string | null;
  slug: string;
  platform: ApplicationPlatform;
  supplementCount: number;
};

export type EssayWorkspaceData = {
  platformEssays: EssaySummaryItem[];
  collegeGroups: EssayCollegeGroup[];
  reuseGroups: SimilarEssayGroup[];
  listColleges: EssayListCollegeOption[];
  feedbackAllowance: AiAllowanceResult;
  userTimeZone: string;
  totalCount: number;
};

function formatCustomDueDate(date: Date, userTimeZone: string): string {
  return formatInTimeZone(date, userTimeZone || "UTC", "MMM d, yyyy", {
    locale: enUS,
  });
}

export async function listEssaysForUser(
  userId: string,
): Promise<EssayWorkspaceData> {
  const [user, essays, listEntries, feedbackAllowance] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { timeZone: true },
    }),
    prisma.essay.findMany({
      where: { userId },
      orderBy: [{ updatedAt: "desc" }, { createdAt: "asc" }],
      include: {
        college: {
          select: {
            id: true,
            name: true,
            shortName: true,
            slug: true,
          },
        },
        _count: {
          select: {
            versions: true,
            feedbacks: true,
          },
        },
      },
    }),
    prisma.listEntry.findMany({
      where: { userId },
      orderBy: { position: "asc" },
      include: {
        round: true,
        college: {
          select: {
            id: true,
            name: true,
            shortName: true,
            slug: true,
            requirements: {
              select: {
                platform: true,
                supplementCount: true,
              },
            },
          },
        },
      },
    }),
    getEssayFeedbackAllowance(userId),
  ]);

  const userTimeZone = user?.timeZone || "UTC";
  const roundByCollege = new Map(
    listEntries.map((entry) => [entry.collegeId, entry.round] as const),
  );
  const positionByCollege = new Map(
    listEntries.map((entry, idx) => [entry.collegeId, idx] as const),
  );

  const mapped: EssaySummaryItem[] = essays.map((essay) => {
    let effectiveDueAt: Date | null = essay.dueAt;
    let dueDisplay: string | null = null;

    if (essay.dueAt) {
      dueDisplay = formatCustomDueDate(essay.dueAt, userTimeZone);
    } else if (essay.collegeId) {
      const round = roundByCollege.get(essay.collegeId);
      if (round) {
        const resolved = resolveRoundDeadline(
          round.deadlineAt,
          round.timeRule,
          round.collegeTimeZone,
          userTimeZone,
        );
        effectiveDueAt = resolved.at;
        dueDisplay =
          round.timeRule === "APPLICANT_LOCAL"
            ? resolved.display
            : formatDeadline(
                resolved.at,
                resolved.effectiveTimeZone,
                userTimeZone,
              );
      }
    }

    return {
      id: essay.id,
      collegeId: essay.collegeId,
      collegeName: essay.college?.name ?? null,
      collegeShortName: essay.college?.shortName ?? null,
      collegeSlug: essay.college?.slug ?? null,
      platform: essay.platform,
      title: essay.title,
      prompt: essay.prompt,
      wordLimit: essay.wordLimit,
      wordCount: essay.wordCount,
      status: essay.status,
      dueAt: effectiveDueAt ? effectiveDueAt.toISOString() : null,
      dueDisplay,
      versionCount: essay._count.versions,
      feedbackCount: essay._count.feedbacks,
      updatedAt: essay.updatedAt.toISOString(),
    };
  });

  const platformEssays = mapped.filter((e) => !e.collegeId);
  const collegeEssays = mapped.filter((e) => Boolean(e.collegeId));

  const groupMap = new Map<string, EssayCollegeGroup>();
  for (const item of collegeEssays) {
    if (!item.collegeId || !item.collegeName || !item.collegeSlug) continue;
    const existing = groupMap.get(item.collegeId);
    if (existing) {
      existing.essays.push(item);
    } else {
      groupMap.set(item.collegeId, {
        collegeId: item.collegeId,
        collegeName: item.collegeName,
        collegeShortName: item.collegeShortName,
        collegeSlug: item.collegeSlug,
        platform: item.platform,
        essays: [item],
      });
    }
  }

  const collegeGroups = Array.from(groupMap.values()).sort((a, b) => {
    const posA = positionByCollege.get(a.collegeId) ?? Number.MAX_SAFE_INTEGER;
    const posB = positionByCollege.get(b.collegeId) ?? Number.MAX_SAFE_INTEGER;
    if (posA !== posB) return posA - posB;
    return a.collegeName.localeCompare(b.collegeName);
  });

  const reuseGroups = groupSimilarEssays(
    collegeEssays.map((e) => ({
      id: e.id,
      title: e.title,
      prompt: e.prompt,
      collegeId: e.collegeId,
      collegeName: e.collegeName,
      wordLimit: e.wordLimit,
    })),
  );

  const listColleges: EssayListCollegeOption[] = listEntries.map((entry) => ({
    id: entry.college.id,
    name: entry.college.name,
    shortName: entry.college.shortName,
    slug: entry.college.slug,
    platform: entry.college.requirements?.platform ?? "COMMON_APP",
    supplementCount: entry.college.requirements?.supplementCount ?? 0,
  }));

  return {
    platformEssays,
    collegeGroups,
    reuseGroups,
    listColleges,
    feedbackAllowance,
    userTimeZone,
    totalCount: essays.length,
  };
}

export type EssayDetailData = {
  id: string;
  collegeId: string | null;
  college: {
    id: string;
    name: string;
    shortName: string | null;
    slug: string;
  } | null;
  platform: ApplicationPlatform;
  title: string;
  prompt: string;
  wordLimit: number | null;
  status: EssayStatus;
  content: string;
  wordCount: number;
  dueAt: string | null;
  dueDisplay: string | null;
  updatedAt: string;
  versions: Array<{
    id: string;
    label: string;
    content: string;
    wordCount: number;
    createdAt: string;
  }>;
  feedbacks: Array<{
    id: string;
    model: string;
    summary: string;
    commentsJson: StructuredEssayFeedback;
    createdAt: string;
  }>;
  feedbackAllowance: AiAllowanceResult;
  userTimeZone: string;
};

export async function getEssayForUser(
  userId: string,
  essayId: string,
): Promise<EssayDetailData | null> {
  const [user, essay, feedbackAllowance] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { timeZone: true },
    }),
    prisma.essay.findFirst({
      where: { id: essayId, userId },
      include: {
        college: {
          select: {
            id: true,
            name: true,
            shortName: true,
            slug: true,
          },
        },
        versions: {
          orderBy: { createdAt: "desc" },
          take: 30,
        },
        feedbacks: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    }),
    getEssayFeedbackAllowance(userId),
  ]);

  if (!essay) return null;

  const userTimeZone = user?.timeZone || "UTC";
  let effectiveDueAt = essay.dueAt;
  let dueDisplay = essay.dueAt
    ? formatCustomDueDate(essay.dueAt, userTimeZone)
    : null;

  if (!essay.dueAt && essay.collegeId) {
    const entry = await prisma.listEntry.findUnique({
      where: {
        userId_collegeId: { userId, collegeId: essay.collegeId },
      },
      include: { round: true },
    });
    if (entry?.round) {
      const resolved = resolveRoundDeadline(
        entry.round.deadlineAt,
        entry.round.timeRule,
        entry.round.collegeTimeZone,
        userTimeZone,
      );
      effectiveDueAt = resolved.at;
      dueDisplay =
        entry.round.timeRule === "APPLICANT_LOCAL"
          ? resolved.display
          : formatDeadline(
              resolved.at,
              resolved.effectiveTimeZone,
              userTimeZone,
            );
    }
  }

  return {
    id: essay.id,
    collegeId: essay.collegeId,
    college: essay.college,
    platform: essay.platform,
    title: essay.title,
    prompt: essay.prompt,
    wordLimit: essay.wordLimit,
    status: essay.status,
    content: essay.content,
    wordCount: essay.wordCount,
    dueAt: effectiveDueAt ? effectiveDueAt.toISOString() : null,
    dueDisplay,
    updatedAt: essay.updatedAt.toISOString(),
    versions: essay.versions.map((v) => ({
      id: v.id,
      label: v.label,
      content: v.content,
      wordCount: v.wordCount,
      createdAt: v.createdAt.toISOString(),
    })),
    feedbacks: essay.feedbacks.map((f) => ({
      id: f.id,
      model: f.model,
      summary: f.summary,
      commentsJson: f.commentsJson as unknown as StructuredEssayFeedback,
      createdAt: f.createdAt.toISOString(),
    })),
    feedbackAllowance,
    userTimeZone,
  };
}

export async function createEssayForUser(
  userId: string,
  input: {
    collegeId?: string | null;
    platform?: ApplicationPlatform;
    title: string;
    prompt: string;
    wordLimit?: number | null;
    status?: EssayStatus;
    content?: string;
    dueAt?: Date | null;
    initialVersionLabel?: string;
  },
) {
  let resolvedPlatform: ApplicationPlatform = input.platform ?? "COMMON_APP";
  let resolvedCollegeId: string | null = null;

  if (input.collegeId) {
    const college = await prisma.college.findUnique({
      where: { id: input.collegeId },
      select: {
        id: true,
        requirements: { select: { platform: true } },
      },
    });
    if (!college) {
      return { ok: false as const, error: "college_not_found" as const };
    }
    resolvedCollegeId = college.id;
    if (!input.platform && college.requirements?.platform) {
      resolvedPlatform = college.requirements.platform;
    }
  }

  const content = input.content ?? "";
  const wordCount = countWords(content);
  const status: EssayStatus =
    input.status ?? (wordCount > 0 ? "DRAFTING" : "NOT_STARTED");

  const created = await prisma.essay.create({
    data: {
      userId,
      collegeId: resolvedCollegeId,
      platform: resolvedPlatform,
      title: input.title.trim(),
      prompt: input.prompt.trim(),
      wordLimit:
        typeof input.wordLimit === "number" && input.wordLimit > 0
          ? Math.round(input.wordLimit)
          : null,
      status,
      content,
      wordCount,
      dueAt: input.dueAt ?? null,
      versions: input.initialVersionLabel
        ? {
            create: {
              label: input.initialVersionLabel.trim().slice(0, 80),
              content,
              wordCount,
            },
          }
        : undefined,
    },
  });

  return { ok: true as const, essay: created };
}

export async function syncEssaysFromListForUser(userId: string) {
  const [user, listEntries, existingEssays] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { timeZone: true },
    }),
    prisma.listEntry.findMany({
      where: { userId },
      orderBy: { position: "asc" },
      include: {
        round: true,
        college: {
          select: {
            id: true,
            name: true,
            requirements: {
              select: {
                platform: true,
                supplementCount: true,
              },
            },
          },
        },
      },
    }),
    prisma.essay.findMany({
      where: { userId },
      select: { id: true, collegeId: true, platform: true },
    }),
  ]);

  const userTimeZone = user?.timeZone || "UTC";
  const hasPlatformEssay = (platform: ApplicationPlatform) =>
    existingEssays.some((e) => !e.collegeId && e.platform === platform);
  const collegesWithEssays = new Set(
    existingEssays
      .map((e) => e.collegeId)
      .filter((id): id is string => Boolean(id)),
  );

  const toCreate: Prisma.EssayCreateManyInput[] = [];

  const needsCommonApp =
    listEntries.length === 0 ||
    listEntries.some(
      (e) =>
        (e.college.requirements?.platform ?? "COMMON_APP") === "COMMON_APP",
    );

  if (needsCommonApp && !hasPlatformEssay("COMMON_APP")) {
    const preset = PLATFORM_ESSAY_PRESETS[0];
    toCreate.push({
      userId,
      collegeId: null,
      platform: "COMMON_APP",
      title: preset.title,
      prompt: preset.prompt,
      wordLimit: preset.wordLimit,
      status: "NOT_STARTED",
      content: "",
      wordCount: 0,
    });
  }

  const needsUc = listEntries.some(
    (e) => e.college.requirements?.platform === "UC",
  );
  if (needsUc && !hasPlatformEssay("UC")) {
    const ucPreset =
      PLATFORM_ESSAY_PRESETS.find((p) => p.platform === "UC") ??
      PLATFORM_ESSAY_PRESETS[0];
    toCreate.push({
      userId,
      collegeId: null,
      platform: "UC",
      title: ucPreset.title,
      prompt: ucPreset.prompt,
      wordLimit: ucPreset.wordLimit,
      status: "NOT_STARTED",
      content: "",
      wordCount: 0,
    });
  }

  for (const entry of listEntries) {
    if (collegesWithEssays.has(entry.collegeId)) continue;
    const req = entry.college.requirements;
    const platform = req?.platform ?? "COMMON_APP";
    const supplementGoal = Math.min(Math.max(req?.supplementCount ?? 1, 1), 3);
    const resolvedDue = entry.round
      ? resolveRoundDeadline(
          entry.round.deadlineAt,
          entry.round.timeRule,
          entry.round.collegeTimeZone,
          userTimeZone,
        ).at
      : null;

    for (let i = 0; i < supplementGoal; i += 1) {
      const preset =
        COLLEGE_SUPPLEMENT_PRESETS[i % COLLEGE_SUPPLEMENT_PRESETS.length];
      toCreate.push({
        userId,
        collegeId: entry.collegeId,
        platform,
        title: `${entry.college.name} · ${preset.title}`,
        prompt: preset.promptTemplate(entry.college.name),
        wordLimit: preset.wordLimit,
        status: "NOT_STARTED",
        content: "",
        wordCount: 0,
        dueAt: resolvedDue,
      });
    }
  }

  if (toCreate.length === 0) {
    return { createdCount: 0 };
  }

  const res = await prisma.essay.createMany({ data: toCreate });
  return { createdCount: res.count };
}

export async function updateEssayForUser(
  userId: string,
  essayId: string,
  patch: {
    title?: string;
    prompt?: string;
    wordLimit?: number | null;
    status?: EssayStatus;
    content?: string;
    dueAt?: Date | null;
  },
) {
  const existing = await prisma.essay.findFirst({
    where: { id: essayId, userId },
  });
  if (!existing) return null;

  const nextContent =
    patch.content !== undefined ? patch.content : existing.content;
  const nextWordCount =
    patch.content !== undefined ? countWords(nextContent) : existing.wordCount;

  let nextStatus = patch.status ?? existing.status;
  if (
    patch.status === undefined &&
    patch.content !== undefined &&
    existing.status === "NOT_STARTED" &&
    nextWordCount > 0
  ) {
    nextStatus = "DRAFTING";
  }

  return prisma.essay.update({
    where: { id: existing.id },
    data: {
      title: patch.title !== undefined ? patch.title.trim() : undefined,
      prompt: patch.prompt !== undefined ? patch.prompt.trim() : undefined,
      wordLimit:
        patch.wordLimit !== undefined
          ? patch.wordLimit && patch.wordLimit > 0
            ? Math.round(patch.wordLimit)
            : null
          : undefined,
      status: nextStatus,
      content: patch.content !== undefined ? nextContent : undefined,
      wordCount: patch.content !== undefined ? nextWordCount : undefined,
      dueAt: patch.dueAt !== undefined ? patch.dueAt : undefined,
    },
  });
}

export async function deleteEssayForUser(userId: string, essayId: string) {
  const res = await prisma.essay.deleteMany({
    where: { id: essayId, userId },
  });
  return res.count > 0;
}

export async function saveEssayVersionForUser(
  userId: string,
  essayId: string,
  label?: string,
) {
  return prisma.$transaction(async (tx) => {
    const essay = await tx.essay.findFirst({
      where: { id: essayId, userId },
    });
    if (!essay) return null;

    const existingCount = await tx.essayVersion.count({
      where: { essayId: essay.id },
    });
    const cleanLabel =
      label?.trim().slice(0, 80) || `Draft v${existingCount + 1}`;
    const wordCount = countWords(essay.content);

    return tx.essayVersion.create({
      data: {
        essayId: essay.id,
        label: cleanLabel,
        content: essay.content,
        wordCount,
      },
    });
  });
}

export async function restoreEssayVersionForUser(
  userId: string,
  essayId: string,
  versionId: string,
) {
  return prisma.$transaction(async (tx) => {
    const essay = await tx.essay.findFirst({
      where: { id: essayId, userId },
    });
    if (!essay) return null;

    const version = await tx.essayVersion.findFirst({
      where: { id: versionId, essayId: essay.id },
    });
    if (!version) return null;

    const currentPlain = stripHtmlToText(essay.content);
    if (currentPlain && essay.content !== version.content) {
      await tx.essayVersion.create({
        data: {
          essayId: essay.id,
          label: "Before restore",
          content: essay.content,
          wordCount: countWords(essay.content),
        },
      });
    }

    const restoredWords = countWords(version.content);
    const updatedEssay = await tx.essay.update({
      where: { id: essay.id },
      data: {
        content: version.content,
        wordCount: restoredWords,
        status:
          essay.status === "NOT_STARTED" && restoredWords > 0
            ? "DRAFTING"
            : essay.status,
      },
    });

    const versions = await tx.essayVersion.findMany({
      where: { essayId: essay.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return { essay: updatedEssay, versions };
  });
}

export type EssayFeedbackRequestResult =
  | {
      ok: true;
      feedback: {
        id: string;
        model: string;
        summary: string;
        commentsJson: StructuredEssayFeedback;
        createdAt: string;
      };
      essayStatus: EssayStatus;
      allowance: AiAllowanceResult;
    }
  | {
      ok: false;
      status: 400 | 404 | 429 | 500;
      error: string;
      message?: string;
      allowance?: AiAllowanceResult;
    };

export async function requestEssayFeedbackForUser(
  userId: string,
  essayId: string,
): Promise<EssayFeedbackRequestResult> {
  const essay = await prisma.essay.findFirst({
    where: { id: essayId, userId },
  });
  if (!essay) {
    return {
      ok: false,
      status: 404,
      error: "not_found",
      message: "Essay not found.",
    };
  }

  const plainText = stripHtmlToText(essay.content);
  const words = countWords(plainText);
  if (words < 30) {
    return {
      ok: false,
      status: 400,
      error: "draft_too_short",
      message:
        "Write at least 30 words so Cal has real sentences to review.",
    };
  }

  const route = routeAiModel("essay_feedback", {
    sonnet: process.env.ANTHROPIC_SONNET_MODEL,
  });

  const reserved = await reserveAiQuota(userId, "essay_feedback", route.model);
  if (!reserved.ok) {
    return {
      ok: false,
      status: 429,
      error: reserved.allowance.reason ?? "essay_monthly_limit",
      message: reserved.allowance.calmMessage,
      allowance: reserved.allowance,
    };
  }

  try {
    const modelResult = await runEssayFeedbackModel({
      title: essay.title,
      prompt: essay.prompt,
      contentHtml: essay.content,
      contentPlainText: plainText,
      wordCount: words,
      wordLimit: essay.wordLimit,
    });

    await recordAiTokens(
      userId,
      reserved.bucketKey,
      reserved.monthKey,
      route.model,
      {
        inputTokens: modelResult.inputTokens,
        outputTokens: modelResult.outputTokens,
        costMicroUsd: modelResult.costMicroUsd,
      },
    );

    const nextStatus: EssayStatus =
      essay.status === "NOT_STARTED" || essay.status === "DRAFTING"
        ? "REVIEWING"
        : essay.status;

    const createdFeedback = await prisma.$transaction(async (tx) => {
      const fb = await tx.essayFeedback.create({
        data: {
          essayId: essay.id,
          model: modelResult.model,
          summary: modelResult.feedback.summary,
          commentsJson:
            modelResult.feedback as unknown as Prisma.InputJsonValue,
        },
      });
      if (nextStatus !== essay.status) {
        await tx.essay.update({
          where: { id: essay.id },
          data: { status: nextStatus },
        });
      }
      return fb;
    });

    const freshAllowance = await getEssayFeedbackAllowance(userId);
    return {
      ok: true,
      feedback: {
        id: createdFeedback.id,
        model: createdFeedback.model,
        summary: createdFeedback.summary,
        commentsJson:
          createdFeedback.commentsJson as unknown as StructuredEssayFeedback,
        createdAt: createdFeedback.createdAt.toISOString(),
      },
      essayStatus: nextStatus,
      allowance: freshAllowance,
    };
  } catch {
    await releaseAiQuota(userId, reserved.bucketKey, route.model);
    return {
      ok: false,
      status: 500,
      error: "feedback_failed",
      message:
        "Could not generate essay feedback right now. Your draft is saved and your check count was not used.",
    };
  }
}
