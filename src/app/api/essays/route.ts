import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  createEssayForUser,
  listEssaysForUser,
  syncEssaysFromListForUser,
} from "@/server/essays";

const postSchema = z.union([
  z.object({ action: z.literal("sync_from_list") }),
  z.object({
    collegeId: z.string().trim().min(1).max(64).nullable().optional(),
    platform: z
      .enum(["COMMON_APP", "UC", "COALITION", "DIRECT", "OTHER"])
      .optional(),
    title: z.string().trim().min(2).max(160),
    prompt: z.string().trim().min(4).max(1600),
    wordLimit: z.number().int().min(10).max(5000).nullable().optional(),
    content: z.string().max(120000).optional(),
    dueAt: z.string().datetime().nullable().optional(),
    initialVersionLabel: z.string().trim().min(1).max(80).optional(),
  }),
]);

async function getUserId() {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const data = await listEssaysForUser(userId);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }

  if ("action" in parsed.data && parsed.data.action === "sync_from_list") {
    const res = await syncEssaysFromListForUser(userId);
    return NextResponse.json(res);
  }

  const data = parsed.data;
  if ("action" in data) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }

  const res = await createEssayForUser(userId, {
    collegeId: data.collegeId ?? null,
    platform: data.platform,
    title: data.title,
    prompt: data.prompt,
    wordLimit: data.wordLimit ?? null,
    content: data.content,
    dueAt: data.dueAt ? new Date(data.dueAt) : null,
    initialVersionLabel: data.initialVersionLabel,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 404 });
  }

  return NextResponse.json({ id: res.essay.id, essay: res.essay }, { status: 201 });
}
