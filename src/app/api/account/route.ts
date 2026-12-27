import { NextResponse } from "next/server";
import { z } from "zod";
import { cancelDeletion, exportUserData, purgeDate, requestDeletion } from "@/server/account";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { requireApiUserId } from "@/server/session";
import { prisma } from "@/lib/db";

const schema = z.object({ action: z.enum(["export", "delete", "undo-delete"]), confirmEmail: z.string().optional() });

export async function GET() {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const u = await prisma.user.findUnique({ where: { id: uid }, select: { deletionRequestedAt: true } });
  return NextResponse.json({
    deletionRequestedAt: u?.deletionRequestedAt ?? null,
    purgeAt: u?.deletionRequestedAt ? purgeDate(u.deletionRequestedAt) : null,
  });
}

export async function POST(request: Request) {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const rl = await checkAndIncrementRateLimit({ key: `account:${uid}`, limit: 20, windowMs: 3_600_000 });
  if (!rl.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const dbUser = await prisma.user.findUnique({
    where: { id: uid },
    select: { email: true, deletedAt: true },
  });
  if (!dbUser || dbUser.deletedAt) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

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
    const expectedEmail = dbUser.email?.trim().toLowerCase();
    if (!expectedEmail || parsed.data.confirmEmail?.trim().toLowerCase() !== expectedEmail) {
      return NextResponse.json({ error: "confirm_mismatch" }, { status: 400 });
    }
    const requestedAt = await requestDeletion(uid);
    if (!requestedAt) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, purgeAt: purgeDate(requestedAt) });
  }
  const canceled = await cancelDeletion(uid);
  if (!canceled) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
