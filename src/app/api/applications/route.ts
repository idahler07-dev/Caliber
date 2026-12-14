import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  deleteApplication,
  setApplicationStatus,
  setItemDone,
  startApplication,
} from "@/server/applications";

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

async function userId() {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function POST(request: Request) {
  const uid = await userId();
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
  const uid = await userId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const ok =
    "itemId" in parsed.data
      ? await setItemDone(uid, parsed.data.itemId, parsed.data.done)
      : await setApplicationStatus(uid, parsed.data.applicationId, parsed.data.status);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}

export async function DELETE(request: Request) {
  const uid = await userId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const ok = await deleteApplication(uid, parsed.data.applicationId);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
