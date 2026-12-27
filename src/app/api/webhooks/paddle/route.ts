import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { subscriptionFromEvent, verifyPaddleSignature, type PaddleEvent } from "@/lib/paddle";

export const dynamic = "force-dynamic";

/** Paddle Billing webhook. Refuses everything unless PADDLE_WEBHOOK_SECRET is configured and the signature matches. */
export async function POST(request: Request) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const raw = await request.text();
  if (raw.length > 200_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
  if (!verifyPaddleSignature(raw, request.headers.get("paddle-signature"), secret)) {
    return NextResponse.json({ error: "bad_signature" }, { status: 401 });
  }
  let ev: PaddleEvent;
  try {
    ev = JSON.parse(raw) as PaddleEvent;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const update = subscriptionFromEvent(ev);
  if (!update) return NextResponse.json({ ok: true, ignored: true });
  const now = new Date();
  const isPlusSubscriptionEvent = (ev.event_type ?? "").startsWith("subscription.") && update.tier === "PLUS";

  const applied = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`paddle-sub:${update.userId}`}::text))`;
    const user = await tx.user.findFirst({ where: { id: update.userId, deletedAt: null }, select: { id: true } });
    if (!user) return false;
    const existing = await tx.subscription.findUnique({
      where: { userId: update.userId },
      select: { tier: true, status: true, currentPeriodEnd: true },
    });
    if (
      isPlusSubscriptionEvent &&
      existing &&
      existing.tier === "SEASON_PASS" &&
      existing.status === "ACTIVE" &&
      (!existing.currentPeriodEnd || existing.currentPeriodEnd > now)
    ) {
      return false;
    }
    const { userId, ...data } = update;
    await tx.subscription.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
    return true;
  });

  if (!applied) return NextResponse.json({ ok: true, ignored: true });
  return NextResponse.json({ ok: true });
}
