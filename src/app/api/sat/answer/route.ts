import { NextResponse } from "next/server";
import { z } from "zod";
import { submitAnswer } from "@/server/sat";
import { requireApiUserId } from "@/server/session";

const schema = z.object({
  questionId: z.string().trim().min(1).max(64),
  chosen: z.string().trim().min(1).max(40),
  timeMs: z.number().int().min(0).max(1_800_000).optional(),
  usedHint: z.boolean().optional(),
  mode: z.enum(["PRACTICE", "REVIEW"]).optional(),
});

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await submitAnswer(userId, parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.error === "daily_limit" ? 402 : res.error === "not_found" ? 404 : 400 });
  }
  return NextResponse.json(res);
}
