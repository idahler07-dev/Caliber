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
  const user = await prisma.user.findFirst({ where: { id: update.userId, deletedAt: null }, select: { id: true } });
  if (!user) return NextResponse.json({ ok: true, ignored: true });
  const { userId, ...data } = update;
  await prisma.subscription.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
  return NextResponse.json({ ok: true });
}
