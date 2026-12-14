import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  deleteEssayForUser,
  getEssayForUser,
  updateEssayForUser,
} from "@/server/essays";

const patchSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  prompt: z.string().trim().min(4).max(1600).optional(),
  wordLimit: z.number().int().min(10).max(5000).nullable().optional(),
  status: z
    .enum(["NOT_STARTED", "DRAFTING", "REVIEWING", "FINAL"])
    .optional(),
  content: z.string().max(120000).optional(),
  dueAt: z.string().datetime().nullable().optional(),
});

async function getUserId() {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const essay = await getEssayForUser(userId, id);
  if (!essay) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json(essay);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }

  const updated = await updateEssayForUser(userId, id, {
    ...parsed.data,
    dueAt:
      parsed.data.dueAt === undefined
        ? undefined
        : parsed.data.dueAt
          ? new Date(parsed.data.dueAt)
          : null,
  });

  if (!updated) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json({
    id: updated.id,
    title: updated.title,
    prompt: updated.prompt,
    wordLimit: updated.wordLimit,
    status: updated.status,
    wordCount: updated.wordCount,
    updatedAt: updated.updatedAt.toISOString(),
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const ok = await deleteEssayForUser(userId, id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
