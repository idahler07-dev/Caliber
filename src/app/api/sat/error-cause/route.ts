import { NextResponse } from "next/server";
import { z } from "zod";
import { tagError } from "@/server/sat";
import { requireApiUserId } from "@/server/session";

const schema = z.object({
  attemptId: z.string().trim().min(1).max(64),
  cause: z.enum(["concept", "careless", "time", "guess"]),
});

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const ok = await tagError(userId, parsed.data.attemptId, parsed.data.cause);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
