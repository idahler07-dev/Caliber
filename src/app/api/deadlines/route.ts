import { NextResponse } from "next/server";
import { z } from "zod";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { safeTimeZone } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import {
  createCustomDeadline,
  deleteCustomDeadline,
  editCustomDeadline,
  setDeadlineCompleted,
} from "@/server/deadlines";
import { requireApiUserId } from "@/server/session";

const fields = z.object({
  collegeId: z.string().min(1).max(128).nullish(),
  title: z.string().trim().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/).default("23:59"),
});
const createSchema = fields.extend({ completed: z.boolean().optional() });
const id = z.string().trim().min(1).max(64);
const patchSchema = z.union([
  fields.extend({ id }),
  z.object({ id, completed: z.boolean() }),
]);
const deleteSchema = z.object({ id });

async function userTz(userId: string) {
  const u = await prisma.user.findUnique({
    where: { id: userId },
    select: { timeZone: true },
  });
  return safeTimeZone(u?.timeZone);
}

async function customInput(userId: string, data: z.infer<typeof fields>) {
  const sourceTimeZone = await userTz(userId);
  const local = `${data.date} ${data.time}`;
  const dueAt = fromZonedTime(local + ":00", sourceTimeZone);
  // Reject invalid dates and missing wall times during a daylight saving jump.
  if (Number.isNaN(dueAt.getTime()) ||
      formatInTimeZone(dueAt, sourceTimeZone, "yyyy-MM-dd HH:mm") !== local) return null;
  if (data.collegeId && !(await prisma.college.findUnique({
    where: { id: data.collegeId }, select: { id: true },
  }))) return null;
  return { title: data.title, dueAt, sourceTimeZone, collegeId: data.collegeId };
}

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const input = await customInput(userId, parsed.data);
  if (!input) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  const deadline = await createCustomDeadline(userId, {
    ...input,
    completed: parsed.data.completed,
  });
  return NextResponse.json({ ok: true, id: deadline.id });
}

export async function PATCH(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  if ("title" in parsed.data) {
    const input = await customInput(userId, parsed.data);
    if (!input) return NextResponse.json({ error: "validation_error" }, { status: 400 });
    const ok = await editCustomDeadline(userId, parsed.data.id, input);
    return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
  }
  const ok = await setDeadlineCompleted(
    userId,
    parsed.data.id,
    parsed.data.completed,
  );
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}

export async function DELETE(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const parsed = deleteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  const ok = await deleteCustomDeadline(userId, parsed.data.id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
