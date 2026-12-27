import { prisma } from "@/lib/db";
import { practicePrompt } from "@/lib/sat/practice-prompt";
import { CalChat } from "@/components/cal-chat";
import { CAL_MAX_MESSAGE_CHARS, suggestedPrompts } from "@/lib/cal-rules";
import { calDailyStatus } from "@/server/cal/cal";
import { getCurrentUser } from "@/server/session";

export const metadata = { title: "Cal" };

export default async function CalPage({ searchParams }: { searchParams: Promise<{ q?: string | string[]; c?: string | string[]; attempt?: string }> }) {
  // ?q= prefills the box (e.g. "Ask Cal about this question" on an SAT question). Never sent on its own.
  const sp = await searchParams;
  const raw = sp.q;
  let q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, CAL_MAX_MESSAGE_CHARS) ?? "";
  let context = q.startsWith("Help me with this SAT ") ? "SAT question" : undefined;
  const user = await getCurrentUser().catch(() => null);
  if (user && typeof sp.attempt === "string" && !sp.c) {
    const attempt = await prisma.satAttempt.findFirst({
      where: { id: sp.attempt, userId: user.id, mode: { in: ["PRACTICE", "REVIEW"] } },
      select: { chosen: true, question: { select: { stem: true, passage: true, choicesJson: true, answer: true } } },
    });
    if (attempt) {
      q = practicePrompt(attempt.question, attempt.chosen);
      context = "SAT question";
    }
  }
  const starters = suggestedPrompts("/cal");
  const [hasList, status] = user
    ? await Promise.all([
        prisma.listEntry.findFirst({ where: { userId: user.id }, select: { id: true } }),
        calDailyStatus(user.id).catch(() => null),
      ])
    : [null, null];
  if (user && !hasList) {
    starters[1] = "Which colleges fit me?";
  }
  const firstName = (user?.profile?.preferredName ?? user?.name ?? "").trim().split(/\s+/)[0] || undefined;
  return (
    // Fills the page: the conversation scrolls, the ask box stays at the bottom.
    // Laptop: panel height less its 56px bar; the main's bottom padding is taken back. Phone: between the top bar and the tabs.
    <div className="flex h-[calc(100dvh-56px-56px-env(safe-area-inset-bottom))] relative isolate min-h-0 flex-col max-md:-mb-6 md:-mb-16 md:h-[calc(100dvh-16px-56px-2px)] md:pb-5">
      <h1 className="sr-only">Cal</h1>
      <CalChat
        initialText={q}
        firstName={firstName}
        starters={starters}
        initialContext={context}
        openChat={Boolean(sp.c)}
        initialStatus={status}
      />
    </div>
  );
}
