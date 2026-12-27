import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { summarizeAid } from "@/lib/aid-outcomes";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { requireApiUserId } from "@/server/session";

const schema = z.object({
  collegeId: z.string().trim().min(1).max(64),
  cohortYear: z.number().int().min(2020).max(2040),
  awardUsd: z.number().int().min(0).max(120_000),
});

/** Aggregate only, and only once enough students have reported. */
export async function GET(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const collegeId = new URL(request.url).searchParams.get("collegeId") ?? "";
  if (!collegeId) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const rows = await prisma.aidOutcome.findMany({ where: { collegeId }, select: { awardUsd: true } });
  return NextResponse.json(summarizeAid(rows.map((r) => r.awardUsd)));
}

/** Opt-in. The stored row has no user id, so it cannot be traced to a student or deleted per student. */
export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  // The limiter key is per user and expires; it is not stored with the report.
  const rl = await checkAndIncrementRateLimit({ key: `aid-outcome:${userId}`, limit: 10, windowMs: 86_400_000 });
  if (!rl.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const c = await prisma.college.findUnique({ where: { id: parsed.data.collegeId }, select: { id: true } });
  if (!c) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await prisma.aidOutcome.create({ data: parsed.data });
  return NextResponse.json({ ok: true }, { status: 201 });
}
