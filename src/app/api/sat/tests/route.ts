import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { listTests, startTest } from "@/server/sat";

const schema = z.object({
  section: z.enum(["RW", "MATH"]),
  length: z.enum(["short", "full"]).optional().default("short"),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ tests: await listTests(session.user.id) });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const res = await startTest(session.user.id, parsed.data.section, parsed.data.length);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.error === "plan_limit" ? 402 : 409 });
  return NextResponse.json(res, { status: res.resumed ? 200 : 201 });
}
