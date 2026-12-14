import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { reviewCounts, reviewQueue } from "@/server/sat";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const [queue, counts] = await Promise.all([reviewQueue(session.user.id), reviewCounts(session.user.id)]);
  return NextResponse.json({ queue, counts });
}
