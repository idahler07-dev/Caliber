import { NextResponse } from "next/server";
import { z } from "zod";
import { extractCdsSectionH6 } from "@/lib/admissions/cds-h6";
import {
  applyCdsH6ToCollege,
  cdsH6ApplySchema,
  requireAdminApi,
} from "@/server/admin";

const bodySchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("preview"),
    text: z.string().min(1).max(100_000),
  }),
  cdsH6ApplySchema,
]);

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (parsed.data.mode === "preview") {
    const extract = extractCdsSectionH6(parsed.data.text);
    return NextResponse.json({ ok: true, extract });
  }

  const saved = await applyCdsH6ToCollege(parsed.data);
  return NextResponse.json({ ok: true, ...saved });
}
