import { NextResponse } from "next/server";
import { z } from "zod";
import { diagnosticSecret, readResultToken } from "@/lib/sat/diagnostic-token";
import { claimDiagnostic } from "@/server/sat-diagnostic";
import { requireApiUserId } from "@/server/session";

const schema = z.object({ resultToken: z.string().min(10).max(6000) });

/** Saves a free-check result into the signed-in student's SAT progress. */
export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const r = readResultToken(parsed.data.resultToken, diagnosticSecret());
  if (!r) return NextResponse.json({ error: "expired" }, { status: 400 });
  const res = await claimDiagnostic(userId, r.ids, r.answers);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 404 });
  return NextResponse.json(res);
}
