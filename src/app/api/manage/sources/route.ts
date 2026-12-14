import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addDataSourceAdmin,
  dataSourceCreateSchema,
  deleteDataSourceAdmin,
  requireAdminApi,
} from "@/server/admin";

const deleteSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) {
    return NextResponse.json(
      { error: guard.status === 401 ? "unauthorized" : "forbidden" },
      { status: guard.status },
    );
  }
  const parsed = dataSourceCreateSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const source = await addDataSourceAdmin(parsed.data);
  return NextResponse.json({ ok: true, source });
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
  const ok = await deleteDataSourceAdmin(parsed.data.id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
