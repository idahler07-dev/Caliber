import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createEssay, listEssays } from "@/server/essays";

const postSchema = z.union([
  z.object({ catalogKey: z.string().trim().min(1).max(40) }),
  z.object({
    title: z.string().trim().min(1).max(120),
    prompt: z.string().trim().min(1).max(2000),
    wordLimit: z.number().int().min(1).max(5000).nullish(),
    collegeId: z.string().trim().min(1).max(64).nullish(),
    dueAt: z.string().datetime().nullish(),
    platform: z.enum(["COMMON_APP", "COALITION", "UC"]).nullish(),
  }),
]);

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ essays: await listEssays(session.user.id) });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await createEssay(session.user.id, parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.error === "limit_reached" ? 403 : 404 });
  }
  return NextResponse.json(res, { status: res.created ? 201 : 200 });
}
