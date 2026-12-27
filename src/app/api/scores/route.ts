import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { bestTotal, scoreSchema, totalScore } from "@/lib/scores";
import { requireApiUserId } from "@/server/session";

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

async function syncProfileTx(tx: TxClient, userId: string) {
  const official = await tx.testScore.findMany({ where: { userId, testType: "SAT", isOfficial: true }, select: { score: true } });
  const best = bestTotal(official);
  if (best != null) {
    await tx.studentProfile.upsert({
      where: { userId },
      create: { userId, satStatus: "TAKEN", satTakenScore: best },
      update: { satStatus: "TAKEN", satTakenScore: best },
    });
  } else {
    await tx.studentProfile.updateMany({
      where: { userId, satStatus: "TAKEN" },
      data: { satStatus: "NOT_YET", satTakenScore: null },
    });
    await tx.studentProfile.updateMany({
      where: { userId },
      data: { satTakenScore: null },
    });
  }
}

export async function GET() {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const scores = await prisma.testScore.findMany({
    where: { userId: uid, testType: "SAT" }, orderBy: { takenAt: "desc" },
    select: { id: true, score: true, ebrw: true, math: true, takenAt: true, isOfficial: true, source: true },
  });
  return NextResponse.json({ scores });
}

export async function POST(request: Request) {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = scoreSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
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
    const created = await tx.testScore.create({
      data: {
        userId: uid, testType: "SAT", ebrw: parsed.data.ebrw, math: parsed.data.math,
        score: totalScore(parsed.data.ebrw, parsed.data.math), takenAt: d, isOfficial: true, source: "Student entered from score report",
      },
      select: { id: true, score: true },
    });
    await syncProfileTx(tx, uid);
    return created;
  });
  if (!row) return NextResponse.json({ error: "limit_reached" }, { status: 403 });
  return NextResponse.json(row, { status: 201 });
}

const del = z.object({ id: z.string().trim().min(1).max(64) });
export async function DELETE(request: Request) {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = del.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const removed = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`scores:${uid}`}::text))`;
    const r = await tx.testScore.deleteMany({ where: { id: parsed.data.id, userId: uid, testType: "SAT" } });
    if (r.count > 0) await syncProfileTx(tx, uid);
    return r.count;
  });
  return NextResponse.json({ ok: removed > 0 }, { status: removed ? 200 : 404 });
}
