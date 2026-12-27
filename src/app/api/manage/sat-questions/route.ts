import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/server/admin";
import { isValidSprAnswer } from "@/lib/sat/engine";
import { SKILL_SLUGS } from "@/lib/sat/skills";
import { importQuestions } from "@/server/sat";
import { prisma } from "@/lib/db";

const item = z.object({
  ref: z.string().trim().min(1).max(60),
  skill: z.enum(SKILL_SLUGS as [string, ...string[]]),
  difficulty: z.number().int().min(1).max(3),
  passage: z.string().max(4000).nullish(),
  stem: z.string().trim().min(1).max(2000),
  choices: z.array(z.string().trim().min(1).max(500)).max(4),
  answer: z.string().trim().min(1).max(40),
  hint: z.string().trim().min(1).max(500),
  explanation: z.string().trim().min(1).max(2000),
}).superRefine((val, ctx) => {
  if (val.choices.length === 0) {
    if (!val.answer.trim() || !isValidSprAnswer(val.answer)) {
      ctx.addIssue({ code: "custom", path: ["answer"], message: "SPR answer must be a valid number or fraction" });
    }
  } else if (val.choices.length !== 4) {
    ctx.addIssue({ code: "custom", path: ["choices"], message: "MCQ must have 4 choices" });
  } else if (!["A", "B", "C", "D"].includes(val.answer)) {
    ctx.addIssue({ code: "custom", path: ["answer"], message: "MCQ answer must be A, B, C, or D" });
  }
});
const body = z.object({ questions: z.array(item).min(1).max(500) });

async function guard() {
  const g = await requireAdminApi();
  if (g.ok) return null;
  return NextResponse.json({ error: g.status === 401 ? "unauthorized" : "forbidden" }, { status: g.status });
}

/** Bulk import / update by `ref`. Admin only. */
export async function POST(request: Request) {
  const denied = await guard();
  if (denied) return denied;
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const refs = parsed.data.questions.map((q) => q.ref);
  if (new Set(refs).size !== refs.length) return NextResponse.json({ error: "duplicate_ref" }, { status: 400 });
  return NextResponse.json(await importQuestions(parsed.data.questions));
}

/** Questions that students reported, most reported first. */
export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  const rows = await prisma.satQuestion.findMany({
    where: { reported: { gt: 0 } }, orderBy: { reported: "desc" }, take: 50,
    select: { id: true, ref: true, skill: true, stem: true, reported: true, active: true },
  });
  return NextResponse.json({ reported: rows });
}
