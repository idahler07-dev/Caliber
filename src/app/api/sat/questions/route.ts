import { NextResponse } from "next/server";
import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { SKILL_SLUGS } from "@/lib/sat/skills";
import { countPracticeMatches, nextQuestions, practiceQuota } from "@/server/sat";
import { requireApiUserId } from "@/server/session";

export async function GET(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const skills = (url.searchParams.get("skills") ?? url.searchParams.get("skill") ?? "").split(",").filter(Boolean);
  if (skills.some((s) => !SKILL_SLUGS.includes(s))) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const srcRaw = url.searchParams.get("source");
  const source: BankSource = srcRaw === "cb" || srcRaw === "caliber" ? srcRaw : "all";
  const difficulty = [...new Set((url.searchParams.get("difficulty") ?? "").split(",").map(Number).filter((d) => d === 1 || d === 2 || d === 3))];
  const stRaw = url.searchParams.get("status");
  const status: BankStatus = stRaw === "unseen" || stRaw === "missed" ? stRaw : "all";
  const bbRaw = url.searchParams.get("excludeBluebook");
  const excludeBluebook = bbRaw === "1" || bbRaw === "true";
  if (url.searchParams.get("matches") === "1") {
    const { matches, bySkill } = await countPracticeMatches(userId, skills, { source, difficulty, status, excludeBluebook });
    return NextResponse.json(url.searchParams.get("bySkill") === "1" ? { matches, bySkill } : { matches });
  }
  const n = Math.min(100, Math.max(1, Math.floor(Number(url.searchParams.get("count") ?? 20)) || 20));
  const quota = await practiceQuota(userId);
  if (quota.left <= 0) return NextResponse.json({ error: "daily_limit", quota }, { status: 402 });
  const questions = await nextQuestions(userId, skills.length ? skills : null, Math.min(n, quota.left), { source, difficulty, status, excludeBluebook });
  return NextResponse.json({ questions, quota });
}
