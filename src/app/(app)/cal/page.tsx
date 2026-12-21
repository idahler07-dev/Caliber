import { CalChat } from "@/components/cal-chat";
import { CAL_MAX_MESSAGE_CHARS, suggestedPrompts } from "@/lib/cal-rules";
import { getCurrentUser } from "@/server/session";

export const metadata = { title: "Cal" };

export default async function CalPage({ searchParams }: { searchParams: Promise<{ q?: string | string[]; c?: string | string[] }> }) {
  // ?q= prefills the box (e.g. "Ask Cal about this question" on an SAT question). Never sent on its own.
  const sp = await searchParams;
  const raw = sp.q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, CAL_MAX_MESSAGE_CHARS) ?? "";
  const user = await getCurrentUser().catch(() => null);
  const firstName = (user?.profile?.preferredName ?? user?.name ?? "").trim().split(/\s+/)[0] || undefined;
  return (
    // Fills the page: the conversation scrolls, the ask box stays at the bottom.
    // Laptop: panel height less its 56px bar; the main's bottom padding is taken back. Phone: between the top bar and the tabs.
    <div className="flex h-[calc(100dvh-56px-56px-env(safe-area-inset-bottom))] relative isolate min-h-0 flex-col max-md:-mb-6 md:-mb-16 md:h-[calc(100dvh-16px-56px-2px)] md:pb-5">
      <h1 className="sr-only">Cal</h1>
      <CalChat initialText={q} firstName={firstName} starters={suggestedPrompts("/cal")} openChat={Boolean(sp.c)} />
    </div>
  );
}
