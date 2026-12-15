import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getHint } from "@/server/sat";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("questionId") ?? "";
  const hint = id ? await getHint(session.user.id, id) : null;
  if (!hint) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ hint });
}
