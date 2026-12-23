import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SubjectPicker } from "@/components/sat/subject-picker";
import { officialBankEnabled } from "@/lib/sat/official";
import { bankProgress, bankSummary, reviewCounts } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT Question Bank" };

export default async function SatBankPage() {
  const user = await requireCurrentUser("/sat/bank");
  const [summary, done, review] = await Promise.all([bankSummary(), bankProgress(user.id), reviewCounts(user.id)]);
  return (
    <div className="mx-auto max-w-[940px] pt-3 pb-16 md:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h1 className="text-[28px] leading-9 font-semibold tracking-tight md:text-[32px] md:leading-10">Question bank</h1>
        <Link href="/sat/progress" className="flex min-h-11 items-center gap-1 text-sm font-medium text-ink-2 no-underline hover:underline">
          Progress <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <SubjectPicker bank="caliber" summary={summary} progress={done} />
      <nav aria-label="More ways to practice" className="mt-6 flex flex-wrap gap-x-6">
        {[
          ["/sat/tests", "Practice tests"],
          ["/sat/review", review.due ? `Review mistakes (${review.due} due)` : "Review mistakes"],
          ["/sat/vocab", "Vocabulary"],
          ...(officialBankEnabled() ? [["/sat/official", "Question codes"]] : []),
        ].map(([href, label]) => (
          <Link key={href} href={href} className="flex min-h-11 items-center gap-1 text-sm font-medium text-ink-2 no-underline hover:underline">
            {label}<ChevronRight size={15} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
