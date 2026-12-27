import { NextResponse } from "next/server";
import { z } from "zod";
import { extractClientIp } from "@/lib/client-ip";
import { cleanAnswers, diagnosticSecret, makeResultToken, readQuestionToken } from "@/lib/sat/diagnostic-token";
import { gradeDiagnostic } from "@/server/sat-diagnostic";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";

const schema = z.object({ token: z.string().min(10).max(6000), answers: z.record(z.string(), z.string().max(12)) });

/** Grades the free check. Returns score ranges and domains only, never the answer key. */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const secret = diagnosticSecret();
  const ids = readQuestionToken(parsed.data.token, secret);
  if (!ids) return NextResponse.json({ error: "expired" }, { status: 400 });
  const ip = extractClientIp(request.headers);
  if (ip) {
    const rl = await checkAndIncrementRateLimit({ key: `diag:grade:${ip}`, limit: 12, windowMs: 3_600_000 });
    if (!rl.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  const answers = cleanAnswers(ids, parsed.data.answers);
  const result = await gradeDiagnostic(ids, answers);
  return NextResponse.json({ result, resultToken: makeResultToken(ids, answers, secret) });
}
