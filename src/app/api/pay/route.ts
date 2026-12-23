import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkoutConfig } from "@/lib/checkout";
import { prisma } from "@/lib/db";
import { makePayToken } from "@/lib/pay-link";
import { resolveActiveTier } from "@/lib/tier";

/** Creates a 14-day link a student can send to a parent to pay for the Season Pass. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const secret = process.env.AUTH_SECRET;
  if (!secret || !checkoutConfig("SEASON_PASS")) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const sub = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  if (resolveActiveTier(sub) !== "FREE") {
    return NextResponse.json({ error: "already_paid" }, { status: 409 });
  }
  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  return NextResponse.json({ url: `${origin}/pay/${makePayToken(session.user.id, secret)}` }, { status: 201 });
}
