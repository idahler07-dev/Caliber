import { NextResponse } from "next/server";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { feedbackQuota, requestFeedback } from "@/server/essays";
import { requireApiUserId } from "@/server/session";

type Ctx = { params: Promise<{ id: string }> };

export async function GET() {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ quota: await feedbackQuota(userId) });
}

export async function POST(_req: Request, ctx: Ctx) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const limited = await checkAndIncrementRateLimit({ key: `essay-feedback:${userId}`, limit: 20, windowMs: 60 * 60 * 1000 });
  if (!limited.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const res = await requestFeedback(userId, id);
  if (!res.ok) {
    if (res.error === "quota") return NextResponse.json({ error: "quota", quota: res.quota }, { status: 402 });
    return NextResponse.json({ error: res.error }, { status: 404 });
  }
  return NextResponse.json(res, { status: 201 });
}
