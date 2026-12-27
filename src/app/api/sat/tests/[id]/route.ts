import { NextResponse } from "next/server";
import { z } from "zod";
import { answerTest, getTest, submitModule } from "@/server/sat";
import { requireApiUserId } from "@/server/session";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.union([
  z.object({ action: z.literal("answer"), questionId: z.string().trim().min(1).max(64), chosen: z.string().trim().max(6) }),
  z.object({ action: z.literal("submitModule"), expectedModule: z.number().int().min(1).max(2).optional() }),
]);

export async function GET(_req: Request, ctx: Ctx) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const t = await getTest(userId, id);
  if (!t) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ test: t });
}

export async function POST(request: Request, ctx: Ctx) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res =
    parsed.data.action === "answer"
      ? await answerTest(userId, id, parsed.data.questionId, parsed.data.chosen)
      : await submitModule(userId, id, parsed.data.expectedModule);
  if (!res.ok) {
    const status =
      res.error === "not_found"
        ? 404
        : res.error === "not_enough_questions" || res.error === "module_mismatch"
          ? 409
          : 400;
    return NextResponse.json({ error: res.error }, { status });
  }
  return NextResponse.json(res);
}
