import { NextResponse } from "next/server";
import { safeNextPath } from "@/lib/safe-redirect";
import {
  completeOnboarding,
  onboardingCompleteSchema,
  onboardingPatchSchema,
  saveOnboardingProgress,
} from "@/server/onboarding";
import { requireApiUserId } from "@/server/session";

export async function PATCH(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = onboardingPatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const profile = await saveOnboardingProgress(userId, parsed.data);
  return NextResponse.json({ ok: true, profile });
}

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = onboardingCompleteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "age_or_validation_error", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const rawNext =
    json && typeof json === "object" && "next" in json && typeof (json as { next?: unknown }).next === "string"
      ? (json as { next: string }).next
      : null;
  const redirectTo = safeNextPath(rawNext, "/home");

  const profile = await completeOnboarding(userId, parsed.data);
  return NextResponse.json({ ok: true, profile, redirectTo });
}
