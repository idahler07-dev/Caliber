import { NextResponse } from "next/server";
import { extractClientIp } from "@/lib/client-ip";
import { diagnosticSecret, makeQuestionToken, readQuestionToken } from "@/lib/sat/diagnostic-token";
import { DIAGNOSTIC_MINUTES, diagnosticQuestion, pickDiagnosticIds } from "@/server/sat-diagnostic";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";

/** Free SAT check, open to signed-out visitors (issue 62). Questions come one at a time, never as a list. */

async function limited(request: Request, kind: string, limit: number) {
  const ip = extractClientIp(request.headers);
  if (!ip) return null;
  const r = await checkAndIncrementRateLimit({ key: `diag:${kind}:${ip}`, limit, windowMs: 3_600_000 });
  return r.allowed ? null : NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { "retry-after": String(r.retryAfterSeconds) } });
}

export async function POST(request: Request) {
  const blocked = await limited(request, "start", 12);
  if (blocked) return blocked;
  const ids = await pickDiagnosticIds();
  if (ids.length === 0) return NextResponse.json({ error: "not_enough_questions" }, { status: 503 });
  return NextResponse.json({ token: makeQuestionToken(ids, diagnosticSecret()), count: ids.length, minutes: DIAGNOSTIC_MINUTES });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = readQuestionToken(url.searchParams.get("t") ?? "", diagnosticSecret());
  if (!ids) return NextResponse.json({ error: "expired" }, { status: 400 });
  const i = Number(url.searchParams.get("i"));
  if (!Number.isInteger(i) || i < 0 || i >= ids.length) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const blocked = await limited(request, "q", 240);
  if (blocked) return blocked;
  const question = await diagnosticQuestion(ids[i]);
  if (!question) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ question, index: i, count: ids.length }, { headers: { "cache-control": "no-store" } });
}
