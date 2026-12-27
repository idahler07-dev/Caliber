import { NextResponse } from "next/server";
import { z } from "zod";
import { CAL_MAX_MESSAGE_CHARS, suggestedPrompts } from "@/lib/cal-rules";
import { calDailyStatus, chat, getConversation, latestConversation } from "@/server/cal/cal";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { requireApiUserId } from "@/server/session";

const postSchema = z.object({
  message: z.string().trim().min(1).max(CAL_MAX_MESSAGE_CHARS),
  conversationId: z.string().trim().min(1).max(64).nullish(),
  contextPath: z.string().trim().max(120).regex(/^\/[A-Za-z0-9/_\-.]*$/).nullish(),
});

export async function GET(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const id = url.searchParams.get("conversationId");
  // new=1: the Cal page opening on its start screen needs no old chat
  const convo = id ? await getConversation(userId, id) : url.searchParams.get("new") ? null : await latestConversation(userId);
  return NextResponse.json({
    conversation: convo ? { id: convo.id, messages: convo.messagesJson } : null,
    status: await calDailyStatus(userId),
    suggestions: suggestedPrompts(url.searchParams.get("path")),
  });
}

export async function POST(request: Request) {
  const userId = await requireApiUserId();
  if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "validation_error" }, { status: 400 });
  // Burst limit on top of the daily cap.
  const burst = await checkAndIncrementRateLimit({ key: `cal-burst:${userId}`, limit: 10, windowMs: 60_000 });
  if (!burst.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const res = await chat(userId, parsed.data, request.signal);
  if (!res.ok) {
    const status = res.error === "cap" ? 402 : res.error === "aborted" ? 499 : 400;
    return NextResponse.json({ error: res.error }, { status });
  }
  return NextResponse.json(res);
}
