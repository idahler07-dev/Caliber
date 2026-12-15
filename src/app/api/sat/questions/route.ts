import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { SKILL_SLUGS } from "@/lib/sat/skills";
import { nextQuestions, practiceQuota } from "@/server/sat";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const skill = url.searchParams.get("skill");
  if (skill && !SKILL_SLUGS.includes(skill)) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const srcRaw = url.searchParams.get("source");
  const source: BankSource = srcRaw === "cb" || srcRaw === "caliber" ? srcRaw : "all";
  const diffRaw = Number(url.searchParams.get("difficulty"));
  const difficulty = diffRaw === 1 || diffRaw === 2 || diffRaw === 3 ? diffRaw : null;
  const stRaw = url.searchParams.get("status");
  const status: BankStatus = stRaw === "unseen" || stRaw === "missed" ? stRaw : "all";
  const bbRaw = url.searchParams.get("excludeBluebook");
  const excludeBluebook = bbRaw === "1" || bbRaw === "true";
  const n = Math.min(10, Math.max(1, Number(url.searchParams.get("count") ?? 5) || 5));
  const quota = await practiceQuota(session.user.id);
  if (quota.left <= 0) return NextResponse.json({ error: "daily_limit", quota }, { status: 402 });
  const questions = await nextQuestions(session.user.id, skill, Math.min(n, quota.left), { source, difficulty, status, excludeBluebook });
  return NextResponse.json({ questions, quota });
}
