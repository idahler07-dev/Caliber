import { NextResponse } from "next/server";
import { z } from "zod";
import {
  collegeUpsertSchema,
  deleteCollegeAdmin,
  listCollegesForAdmin,
  requireAdminApi,
  upsertCollegeAdmin,
} from "@/server/admin";

const deleteSchema = z.object({
  collegeId: z.string().trim().min(1).max(64),
});

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }
  const colleges = await listCollegesForAdmin();
  return NextResponse.json({ ok: true, colleges });
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }
  const parsed = collegeUpsertSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const college = await upsertCollegeAdmin(parsed.data);
  return NextResponse.json({ ok: true, college });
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
  const ok = await deleteCollegeAdmin(parsed.data.collegeId);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
