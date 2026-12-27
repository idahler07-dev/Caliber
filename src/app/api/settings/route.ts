import { NextResponse } from "next/server";
import { requireApiUserId } from "@/server/session";
import { updateUserSettings, userSettingsSchema } from "@/server/settings";

export async function PATCH(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = userSettingsSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const user = await updateUserSettings(userId, parsed.data);
  return NextResponse.json({ ok: true, user });
}
