import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { CAL_MAX_MESSAGE_CHARS, suggestedPrompts } from "@/lib/cal-rules";
import { calDailyStatus, chat, getConversation, latestConversation } from "@/server/cal/cal";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";

const postSchema = z.object({
  message: z.string().trim().min(1).max(CAL_MAX_MESSAGE_CHARS),
  conversationId: z.string().trim().min(1).max(64).nullish(),
  contextPath: z.string().trim().max(120).regex(/^\/[A-Za-z0-9/_\-.]*$/).nullish(),
});

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const id = url.searchParams.get("conversationId");
  // new=1: the Cal page opening on its start screen needs no old chat
  const convo = id ? await getConversation(session.user.id, id) : url.searchParams.get("new") ? null : await latestConversation(session.user.id);
  return NextResponse.json({
    conversation: convo ? { id: convo.id, messages: convo.messagesJson } : null,
    status: await calDailyStatus(session.user.id),
    suggestions: suggestedPrompts(url.searchParams.get("path")),
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  // Burst limit on top of the daily cap.
  const burst = await checkAndIncrementRateLimit({ key: `cal-burst:${session.user.id}`, limit: 10, windowMs: 60_000 });
  if (!burst.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const res = await chat(session.user.id, parsed.data);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.error === "cap" ? 402 : 400 });
  }
  return NextResponse.json(res);
}
