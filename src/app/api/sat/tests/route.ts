import { NextResponse } from "next/server";
import { z } from "zod";
import { listTests, startTest } from "@/server/sat";
import { requireApiUserId } from "@/server/session";

const schema = z.object({
  section: z.enum(["RW", "MATH"]),
  length: z.enum(["short", "full"]).optional().default("short"),
});

export async function GET() {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ tests: await listTests(userId) });
}

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await startTest(userId, parsed.data.section, parsed.data.length);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.error === "plan_limit" ? 402 : 409 });
  return NextResponse.json(res, { status: res.resumed ? 200 : 201 });
}
