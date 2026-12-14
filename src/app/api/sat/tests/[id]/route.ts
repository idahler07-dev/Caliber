import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { answerTest, getTest, submitModule } from "@/server/sat";

type Ctx = { params: Promise<{ id: string }> };
const schema = z.union([
  z.object({ action: z.literal("answer"), questionId: z.string().trim().min(1).max(64), chosen: z.enum(["A", "B", "C", "D"]) }),
  z.object({ action: z.literal("submitModule") }),
]);

export async function GET(_req: Request, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const t = await getTest(session.user.id, id);
  if (!t) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ test: t });
}

export async function POST(request: Request, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res =
    parsed.data.action === "answer"
      ? await answerTest(session.user.id, id, parsed.data.questionId, parsed.data.chosen)
      : await submitModule(session.user.id, id);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.error === "not_found" ? 404 : 400 });
  return NextResponse.json(res);
}
