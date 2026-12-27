import { NextResponse } from "next/server";
import { z } from "zod";
import { createVersion, getVersion, restoreVersion } from "@/server/essays";
import { requireApiUserId } from "@/server/session";

const postSchema = z.object({ label: z.string().trim().min(1).max(60) });
const restoreSchema = z.object({ versionId: z.string().trim().min(1).max(64) });
type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await createVersion(userId, id, parsed.data.label);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.error === "not_found" ? 404 : 403 });
  return NextResponse.json(res, { status: 201 });
}

/** GET ?versionId= returns one version's text (for preview). */
export async function GET(request: Request, ctx: Ctx) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const versionId = new URL(request.url).searchParams.get("versionId") ?? "";
  const v = versionId ? await getVersion(userId, id, versionId) : null;
  if (!v) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ version: v });
}

/** PUT restores a version (the current text is snapshotted first). */
export async function PUT(request: Request, ctx: Ctx) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = restoreSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await restoreVersion(userId, id, parsed.data.versionId);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 404 });
  return NextResponse.json(res);
}
