import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  cbFilter,
  PLAYABLE_WHERE,
  PUBLIC_Q,
  toPublic,
  practiceQuota,
  reviewCounts,
  reviewQueue,
} from "@/server/sat";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const [queue, counts] = await Promise.all([
    reviewQueue(session.user.id),
    reviewCounts(session.user.id),
  ]);
  return NextResponse.json({ queue, counts });
}

// Local bookmarks supplement due reviews. They never grant free review credit.
export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const input = z
    .object({ marks: z.array(z.string().min(1).max(64)).max(500) })
    .safeParse(await request.json().catch(() => null));
  if (!input.success)
    return NextResponse.json({ error: "invalid_marks" }, { status: 400 });
  const marks = new Set(input.data.marks);
  const now = new Date();
  const active = { active: true, ...PLAYABLE_WHERE, ...cbFilter() };
  const [due, upcoming, saved, quota] = await Promise.all([
    prisma.satReviewItem.findMany({
      where: { userId, doneAt: null, dueAt: { lte: now }, question: active },
      select: { question: { select: PUBLIC_Q }, createdAt: true },
      orderBy: { dueAt: "asc" },
    }),
    prisma.satReviewItem.count({
      where: { userId, doneAt: null, dueAt: { gt: now }, question: active },
    }),
    marks.size
      ? prisma.satQuestion.findMany({
          where: { ...active, id: { in: [...marks] } },
          select: PUBLIC_Q,
        })
      : [],
    marks.size ? practiceQuota(userId) : null,
  ]);
  const dueIds = new Set(due.map(({ question }) => question.id));
  const misses = due.length
    ? await prisma.satAttempt.findMany({
        where: { userId, correct: false, questionId: { in: [...dueIds] } },
        select: { questionId: true, errorCause: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        distinct: ["questionId"],
      })
    : [];
  const latest = new Map(misses.map((miss) => [miss.questionId, miss]));
  const rows = due.map(({ question, createdAt }) => {
    const miss = latest.get(question.id);
    return {
      question: toPublic(question),
      marked: marks.has(question.id),
      cause: miss?.errorCause ?? null,
      days: Math.floor(
        (now.getTime() - (miss?.createdAt ?? createdAt).getTime()) / 86400000,
      ),
    };
  });
  const marked = saved.filter((q) => !dueIds.has(q.id)).map(toPublic);
  return NextResponse.json({
    rows,
    upcoming,
    marked,
    limited: quota?.left === 0,
  });
}
