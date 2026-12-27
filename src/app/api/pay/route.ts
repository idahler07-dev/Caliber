import { NextResponse } from "next/server";
import { checkoutConfig } from "@/lib/checkout";
import { prisma } from "@/lib/db";
import { makePayToken } from "@/lib/pay-link";
import { resolveActiveTier } from "@/lib/tier";
import { requireApiUserId } from "@/server/session";

/** Creates a 14-day link a student can send to a parent to pay for the Season Pass. */
export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const secret = process.env.AUTH_SECRET;
  if (!secret || !checkoutConfig("SEASON_PASS")) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { deletionRequestedAt: true, subscription: true },
  });
  if (!user || user.deletionRequestedAt) {
    return NextResponse.json({ error: "account_deleting" }, { status: 409 });
  }
  if (resolveActiveTier(user.subscription) !== "FREE") {
    return NextResponse.json({ error: "already_paid" }, { status: 409 });
  }
  const origin = (process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin).replace(/\/+$/, "");
  return NextResponse.json({ url: `${origin}/pay/${makePayToken(userId, secret)}` }, { status: 201 });
}
