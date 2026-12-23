import { NextResponse } from "next/server";
import { safeNextPath } from "@/lib/safe-redirect";
import { getCurrentUser } from "@/server/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawNext = url.searchParams.get("next");
  const safeNext = safeNextPath(rawNext, "/home");

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(
      new URL(`/sign-in?next=${encodeURIComponent(safeNext)}`, url),
    );
  }

  if (!user.ageConfirmedAt || !user.onboardedAt) {
    return NextResponse.redirect(
      new URL(
        safeNext !== "/home"
          ? `/onboarding?next=${encodeURIComponent(safeNext)}`
          : "/onboarding",
        url,
      ),
    );
  }

  return NextResponse.redirect(new URL(safeNext, url));
}
