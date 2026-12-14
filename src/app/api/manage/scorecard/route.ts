import { NextResponse } from "next/server";
import { z } from "zod";
import { mapScorecardSchool } from "@/lib/admissions/scorecard";
import {
  importScorecardCollege,
  requireAdminApi,
  scorecardMappedSchema,
  searchScorecardApi,
} from "@/server/admin";

const postSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("mapped"),
    college: scorecardMappedSchema,
    sourceUrl: z.string().trim().url().nullable().optional(),
  }),
  z.object({
    mode: z.literal("raw"),
    raw: z.record(z.string(), z.unknown()),
    sourceUrl: z.string().trim().url().nullable().optional(),
  }),
]);

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (q.length < 2) {
    return NextResponse.json(
      { error: "validation_error", message: "Enter at least 2 characters." },
      { status: 400 },
    );
  }

  try {
    const results = await searchScorecardApi(q);
    return NextResponse.json({ ok: true, results });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "College Scorecard API request failed.";
    return NextResponse.json({ error: "upstream_error", message }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }

  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const mapped =
    parsed.data.mode === "mapped"
      ? parsed.data.college
      : mapScorecardSchool(parsed.data.raw);

  if (!mapped) {
    return NextResponse.json(
      {
        error: "invalid_scorecard_payload",
        message: "Required fields school.name, school.city, and school.state are missing.",
      },
      { status: 400 },
    );
  }

  const result = await importScorecardCollege(mapped, {
    sourceUrl: parsed.data.sourceUrl,
  });
  return NextResponse.json({ ok: true, ...result });
}
