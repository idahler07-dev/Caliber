import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bestTotal, scoreSchema, totalScore } from "@/lib/scores";
import { refreshUserListFit } from "@/server/profile";

async function syncProfile(userId: string) {
  const official = await prisma.testScore.findMany({ where: { userId, testType: "SAT", isOfficial: true }, select: { score: true } });
  const best = bestTotal(official);
  if (best != null) {
    await prisma.studentProfile.upsert({
      where: { userId },
      create: { userId, satStatus: "TAKEN", satTakenScore: best },
      update: { satStatus: "TAKEN", satTakenScore: best },
    });
  } else {
    await prisma.$transaction([
      prisma.studentProfile.updateMany({
        where: { userId, satStatus: "TAKEN" },
        data: { satStatus: "NOT_YET", satTakenScore: null },
      }),
      prisma.studentProfile.updateMany({
        where: { userId },
        data: { satTakenScore: null },
      }),
    ]);
  }
  await refreshUserListFit(userId);
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const scores = await prisma.testScore.findMany({
    where: { userId: session.user.id, testType: "SAT" }, orderBy: { takenAt: "desc" },
    select: { id: true, score: true, ebrw: true, math: true, takenAt: true, isOfficial: true, source: true },
  });
  return NextResponse.json({ scores });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = scoreSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const uid = session.user.id;
  const d = new Date(`${parsed.data.takenAt}T00:00:00Z`);
  if (
    Number.isNaN(d.getTime()) ||
    d.toISOString().slice(0, 10) !== parsed.data.takenAt ||
    d.getTime() > Date.now() + 86_400_000
  ) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const row = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`scores:${uid}`}::text))`;
    if ((await tx.testScore.count({ where: { userId: uid, testType: "SAT" } })) >= 20) {
      return null;
    }
    return tx.testScore.create({
      data: {
        userId: uid, testType: "SAT", ebrw: parsed.data.ebrw, math: parsed.data.math,
        score: totalScore(parsed.data.ebrw, parsed.data.math), takenAt: d, isOfficial: true, source: "Student entered from score report",
      },
      select: { id: true, score: true },
    });
  });
  if (!row) return NextResponse.json({ error: "limit_reached" }, { status: 403 });
  await syncProfile(uid);
  return NextResponse.json(row, { status: 201 });
}

const del = z.object({ id: z.string().trim().min(1).max(64) });
export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = del.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const r = await prisma.testScore.deleteMany({ where: { id: parsed.data.id, userId: session.user.id, testType: "SAT" } });
  if (r.count) await syncProfile(session.user.id);
  return NextResponse.json({ ok: r.count > 0 }, { status: r.count ? 200 : 404 });
}
