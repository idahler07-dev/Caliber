import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { reportQuestion } from "@/server/sat";

const schema = z.object({ questionId: z.string().trim().min(1).max(64) });

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const rl = await checkAndIncrementRateLimit({ key: `sat-report:${session.user.id}`, limit: 20, windowMs: 3_600_000 });
  if (!rl.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const ok = await reportQuestion(parsed.data.questionId);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
