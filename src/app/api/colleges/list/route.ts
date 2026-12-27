import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addCollegeToList,
  removeCollegeFromList,
  reorderList,
  setEntryRound,
} from "@/server/college-list";
import { requireApiUserId } from "@/server/session";

const collegeIdSchema = z.object({
  collegeId: z.string().trim().min(1).max(64),
});

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = collegeIdSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const result = await addCollegeToList(userId, parsed.data.collegeId);
  if (!result.ok) {
    if (result.error === "not_found") {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    if (result.error === "free_limit_reached") {
      return NextResponse.json(
        { error: "free_limit_reached", limit: result.limit },
        { status: 403 },
      );
    }
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    alreadyOnList: result.alreadyOnList,
    entry: result.entry,
  });
}

export async function DELETE(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const queryId = url.searchParams.get("collegeId");
  const body = queryId ? { collegeId: queryId } : await request.json().catch(() => null);
  const parsed = collegeIdSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const result = await removeCollegeFromList(
    userId,
    parsed.data.collegeId,
  );
  return NextResponse.json(result);
}

const patchSchema = z.union([
  z.object({ order: z.array(z.string().trim().min(1).max(64)).max(200) }),
  z.object({
    collegeId: z.string().trim().min(1).max(64),
    roundId: z.string().trim().min(1).max(64).nullable(),
  }),
]);

export async function PATCH(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const json = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation_error" }, { status: 400 });
  }
  if ("order" in parsed.data) {
    const res = await reorderList(userId, parsed.data.order);
    return NextResponse.json(res);
  }
  const res = await setEntryRound(
    userId,
    parsed.data.collegeId,
    parsed.data.roundId,
  );
  if (!res.ok) {
    const status = res.error === "round_passed" ? 409 : 404;
    return NextResponse.json({ error: res.error }, { status });
  }
  return NextResponse.json(res);
}
