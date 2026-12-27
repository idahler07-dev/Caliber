import { NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteApplication,
  setApplicationStatus,
  setItemDone,
  startApplication,
} from "@/server/applications";
import { requireApiUserId } from "@/server/session";

const id = z.string().trim().min(1).max(64);
const postSchema = z.object({ collegeId: id });
const patchSchema = z.union([
  z.object({ itemId: id, done: z.boolean() }),
  z.object({
    applicationId: id,
    status: z.enum([
      "PLANNING",
      "IN_PROGRESS",
      "SUBMITTED",
      "ACCEPTED",
      "WAITLISTED",
      "DEFERRED",
      "REJECTED",
    ]),
  }),
]);
const deleteSchema = z.object({ applicationId: id });

export async function POST(request: Request) {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const res = await startApplication(uid, parsed.data.collegeId);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 404 });
  return NextResponse.json(res);
}

export async function PATCH(request: Request) {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  if ("itemId" in parsed.data) {
    const ok = await setItemDone(uid, parsed.data.itemId, parsed.data.done);
    return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
  }
  const res = await setApplicationStatus(uid, parsed.data.applicationId, parsed.data.status);
  if (res === "not_found") {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  if (res === "invalid_transition") {
    return NextResponse.json({ ok: false, error: "invalid_transition" }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const uid = await requireApiUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const ok = await deleteApplication(uid, parsed.data.applicationId);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
