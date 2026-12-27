import { NextResponse } from "next/server";
import { getHint } from "@/server/sat";
import { requireApiUserId } from "@/server/session";

export async function GET(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("questionId") ?? "";
  const hint = id ? await getHint(userId, id) : null;
  if (!hint) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ hint });
}
