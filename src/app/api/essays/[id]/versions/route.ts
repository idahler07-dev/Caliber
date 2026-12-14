import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  restoreEssayVersionForUser,
  saveEssayVersionForUser,
} from "@/server/essays";

const postSchema = z.union([
  z.object({
    action: z.literal("restore"),
    versionId: z.string().trim().min(1).max(64),
  }),
  z.object({
    action: z.literal("save").optional(),
    label: z.string().trim().max(80).optional(),
  }),
]);

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const parsed = postSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }

  if ("versionId" in parsed.data) {
    const res = await restoreEssayVersionForUser(
      userId,
      id,
      parsed.data.versionId,
    );
    if (!res) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json({
      essay: {
        id: res.essay.id,
        content: res.essay.content,
        wordCount: res.essay.wordCount,
        status: res.essay.status,
        updatedAt: res.essay.updatedAt.toISOString(),
      },
      versions: res.versions.map((v) => ({
        id: v.id,
        label: v.label,
        content: v.content,
        wordCount: v.wordCount,
        createdAt: v.createdAt.toISOString(),
      })),
    });
  }

  const version = await saveEssayVersionForUser(
    userId,
    id,
    parsed.data.label,
  );
  if (!version) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  return NextResponse.json(
    {
      version: {
        id: version.id,
        label: version.label,
        content: version.content,
        wordCount: version.wordCount,
        createdAt: version.createdAt.toISOString(),
      },
    },
    { status: 201 },
  );
}
