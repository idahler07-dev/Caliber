import { NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteCollegeRoundAdmin,
  requireAdminApi,
  roundUpsertSchema,
  upsertCollegeRoundAdmin,
} from "@/server/admin";

const deleteSchema = z.object({
  roundId: z.string().trim().min(1).max(64),
});

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }
  const parsed = roundUpsertSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const round = await upsertCollegeRoundAdmin(parsed.data);
  return NextResponse.json({ ok: true, round });
}

export async function DELETE(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }
  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const ok = await deleteCollegeRoundAdmin(parsed.data.roundId);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
