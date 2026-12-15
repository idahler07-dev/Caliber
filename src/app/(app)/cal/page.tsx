import { CalHero } from "@/components/ui/cal";
import { PageHeader } from "@/components/ui/layout";
import { CalChat } from "@/components/cal-chat";
import { CAL_MAX_MESSAGE_CHARS } from "@/lib/cal-rules";

export const metadata = { title: "Cal" };

export default async function CalPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  // ?q= prefills the box (e.g. "Ask Cal about this question" on an SAT question). Never sent on its own.
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.slice(0, CAL_MAX_MESSAGE_CHARS) ?? "";
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Assistant"
        title="Cal"
        lede="Your admissions counselor and SAT tutor. Cal never writes your essays."
        aside={<CalHero className="size-24" title="Cal" />}
      />
      <CalChat initialText={q} />
    </div>
  );
}
