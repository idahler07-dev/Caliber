import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireApiUserId } from "@/server/session";

/* "Notify me" for paid plans while checkout is closed. Stores the request; nothing is charged. */
const schema = z.object({ tier: z.enum(["PLUS", "SEASON_PASS"]), on: z.boolean() });

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const { tier, on } = parsed.data;
  if (on) {
    await prisma.planWaitlist.upsert({
      where: { userId_tier: { userId, tier } },
      create: { userId, tier },
      update: {},
    });
  } else {
    await prisma.planWaitlist.deleteMany({ where: { userId, tier } });
  }
  return NextResponse.json({ ok: true, on });
}
