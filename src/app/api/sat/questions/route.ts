import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { SKILL_SLUGS } from "@/lib/sat/skills";
import { nextQuestions, practiceQuota } from "@/server/sat";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const skill = url.searchParams.get("skill");
  if (skill && !SKILL_SLUGS.includes(skill)) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const n = Math.min(10, Math.max(1, Number(url.searchParams.get("count") ?? 5) || 5));
  const quota = await practiceQuota(session.user.id);
  if (quota.left <= 0) return NextResponse.json({ error: "daily_limit", quota }, { status: 402 });
  const questions = await nextQuestions(session.user.id, skill, Math.min(n, quota.left));
  return NextResponse.json({ questions, quota });
}
