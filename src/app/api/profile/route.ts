import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  academicsSchema,
  entrySchema,
  editEntrySchema,
  moveEntrySchema,
  editEntry,
  moveEntry,
  addActivity,
  addHonor,
  budgetSchema,
  updateBudget,
  deleteActivity,
  deleteHonor,
  preferencesSchema,
  updateAcademicsAndTests,
  updatePreferences,
} from "@/server/profile";

const patchBodySchema = z.discriminatedUnion("section", [
  academicsSchema,
  preferencesSchema,
  editEntrySchema,
  moveEntrySchema,
  budgetSchema,
]);

const deleteBodySchema = z.object({
  kind: z.enum(["activity", "honor"]),
  id: z.string().trim().min(1).max(64),
});

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = patchBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.section === "entry" || parsed.data.section === "move") {
    const ok =
      parsed.data.section === "entry"
        ? await editEntry(session.user.id, parsed.data)
        : await moveEntry(session.user.id, parsed.data);
    return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
  }
  if (parsed.data.section === "budget") {
    await updateBudget(session.user.id, parsed.data.budgetUsd);
    return NextResponse.json({ ok: true, budgetUsd: parsed.data.budgetUsd });
  }

  if (parsed.data.section === "academics") {
    const profile = await updateAcademicsAndTests(session.user.id, parsed.data);
    return NextResponse.json({
      ok: true,
      gpaNormalized4: profile.gpaNormalized4,
    });
  }

  await updatePreferences(session.user.id, parsed.data);
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = entrySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.kind === "activity") {
    const res = await addActivity(session.user.id, parsed.data);
    if (!res.ok) {
      return NextResponse.json({ error: res.error, limit: res.limit }, { status: 400 });
    }
    return NextResponse.json({ ok: true, id: res.activity.id });
  }

  const res = await addHonor(session.user.id, parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error, limit: res.limit }, { status: 400 });
  }
  return NextResponse.json({ ok: true, id: res.honor.id });
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = deleteBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }

  const ok =
    parsed.data.kind === "activity"
      ? await deleteActivity(session.user.id, parsed.data.id)
      : await deleteHonor(session.user.id, parsed.data.id);

  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
