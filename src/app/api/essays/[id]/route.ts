import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { deleteEssay, getEssay, saveEssay } from "@/server/essays";
import { ESSAY_MAX_CHARS } from "@/lib/essays/text";

const patchSchema = z
  .object({
    content: z.string().max(ESSAY_MAX_CHARS).optional(),
    status: z.enum(["NOT_STARTED", "DRAFTING", "REVIEWING", "FINAL"]).optional(),
    title: z.string().trim().min(1).max(120).optional(),
    wordLimit: z.number().int().min(1).max(5000).nullable().optional(),
    dueAt: z.string().datetime().nullable().optional(),
  })
  .strict();

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const essay = await getEssay(session.user.id, id);
  if (!essay) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ essay });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await saveEssay(session.user.id, id, parsed.data);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.error === "not_found" ? 404 : 400 });
  return NextResponse.json(res);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const ok = await deleteEssay(session.user.id, id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
