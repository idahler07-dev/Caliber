import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requestEssayFeedbackForUser } from "@/server/essays";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await requestEssayFeedbackForUser(userId, id);

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error,
        message: result.message,
        allowance: result.allowance,
      },
      { status: result.status },
    );
  }

  return NextResponse.json(result);
}
