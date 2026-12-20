import { CalAvatar, CalChat } from "@/components/cal-chat";
import { CAL_MAX_MESSAGE_CHARS } from "@/lib/cal-rules";

export const metadata = { title: "Cal" };

export default async function CalPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  // ?q= prefills the box (e.g. "Ask Cal about this question" on an SAT question). Never sent on its own.
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, CAL_MAX_MESSAGE_CHARS) ?? "";
  return (
    // Full height: the log scrolls, the composer stays put. 52px header on laptop; phone bars above/below.
    <div className="flex h-[calc(100dvh-16px-56px-3rem)] min-h-[420px] flex-col gap-4 max-md:h-[calc(100dvh-56px-56px-3rem)]">
      <div className="flex items-center gap-3">
        <CalAvatar size={36} />
        <div className="flex min-w-0 flex-col">
          <h1 className="flex items-center gap-2 t-h1 text-ink">
            Cal
            <span className="rounded-full border border-line px-2 py-0.5 text-[12px] font-medium tracking-normal text-ink-2">Beta</span>
          </h1>
          <p className="text-[13px] text-muted-foreground">Counselor and SAT tutor</p>
        </div>
      </div>
      <CalChat initialText={q} />
    </div>
  );
}
