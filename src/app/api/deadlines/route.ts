import { NextResponse } from "next/server";
import { z } from "zod";
import { fromZonedTime } from "date-fns-tz";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  createCustomDeadline,
  deleteCustomDeadline,
  setDeadlineCompleted,
} from "@/server/deadlines";

const createSchema = z.object({
  title: z.string().trim().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/).default("23:59"),
});
const patchSchema = z.object({
  id: z.string().trim().min(1).max(64),
  completed: z.boolean(),
});
const deleteSchema = z.object({ id: z.string().trim().min(1).max(64) });

async function userTz(userId: string) {
  const u = await prisma.user.findUnique({
    where: { id: userId },
    select: { timeZone: true },
  });
  return u?.timeZone || "UTC";
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const tz = await userTz(session.user.id);
  const dueAt = fromZonedTime(`${parsed.data.date} ${parsed.data.time}:00`, tz);
  if (Number.isNaN(dueAt.getTime())) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const deadline = await createCustomDeadline(session.user.id, {
    title: parsed.data.title,
    dueAt,
    sourceTimeZone: tz,
  });
  return NextResponse.json({ ok: true, id: deadline.id });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const ok = await setDeadlineCompleted(
    session.user.id,
    parsed.data.id,
    parsed.data.completed,
  );
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const ok = await deleteCustomDeadline(session.user.id, parsed.data.id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
