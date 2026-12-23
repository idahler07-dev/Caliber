import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { cancelDeletion, exportUserData, purgeDate, requestDeletion } from "@/server/account";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { prisma } from "@/lib/db";

const schema = z.object({ action: z.enum(["export", "delete", "undo-delete"]), confirmEmail: z.string().optional() });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const u = await prisma.user.findUnique({ where: { id: session.user.id }, select: { deletionRequestedAt: true } });
  return NextResponse.json({
    deletionRequestedAt: u?.deletionRequestedAt ?? null,
    purgeAt: u?.deletionRequestedAt ? purgeDate(u.deletionRequestedAt) : null,
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const uid = session.user.id;
  const rl = await checkAndIncrementRateLimit({ key: `account:${uid}`, limit: 20, windowMs: 3_600_000 });
  if (!rl.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  if (parsed.data.action === "export") {
    const out = await exportUserData(uid);
    return new NextResponse(JSON.stringify(out, null, 2), {
      headers: {
        "content-type": "application/json",
        "content-disposition": 'attachment; filename="caliber-data.json"',
        "cache-control": "no-store",
      },
    });
  }
  if (parsed.data.action === "delete") {
    // Typing your email guards against an accidental click.
    const expectedEmail = session.user.email?.trim().toLowerCase();
    if (!expectedEmail || parsed.data.confirmEmail?.trim().toLowerCase() !== expectedEmail) {
      return NextResponse.json({ error: "confirm_mismatch" }, { status: 400 });
    }
    await requestDeletion(uid);
    const u = await prisma.user.findUnique({ where: { id: uid }, select: { deletionRequestedAt: true } });
    if (!u?.deletionRequestedAt) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, purgeAt: purgeDate(u.deletionRequestedAt) });
  }
  await cancelDeletion(uid);
  return NextResponse.json({ ok: true });
}
