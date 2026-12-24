import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatInTimeZone } from "date-fns-tz";
import { PageHeader } from "@/components/ui/layout";
import { TestStart } from "@/components/sat/test-start";
import { safeTimeZone } from "@/lib/deadlines";
import { SECTION_LABEL, type Section } from "@/lib/sat/skills";
import { getTier, limitsFor } from "@/server/plans";
import { getTest, listTests } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT practice tests" };

export default async function TestsPage() {
  const user = await requireCurrentUser("/sat/tests");
  const [tests, tier] = await Promise.all([listTests(user.id), getTier(user.id)]);
  const practice = tests.filter((t) => t.status !== "DIAGNOSTIC");
  const current = practice.find((t) => t.status === "IN_PROGRESS");
  const open = current ? await getTest(user.id, current.id) : null;
  const history = tests.filter((t) => t.status === "DONE" || t.status === "DIAGNOSTIC");
  const tz = safeTimeZone(user.timeZone, "UTC");
  const latest = practice[0];
  // Free accounts can start the paired Math section within a day of finishing Reading and Writing.
  const breakId =
    latest?.status === "DONE" &&
    latest.section === "RW" &&
    latest.finishedAt &&
    (tier !== "FREE" || Date.now() - latest.finishedAt.getTime() <= 86_400_000)
      ? latest.id
      : null;
  return (
    <div className="space-y-4 pb-6">
      <PageHeader title="Practice tests" />
      <div className="max-w-[712px] space-y-6">
        <TestStart
          locked={practice.length >= limitsFor(tier).practiceTests}
          breakId={breakId}
          open={
            open && open.status === "IN_PROGRESS"
              ? {
                  id: open.id,
                  section: open.section,
                  module: open.module,
                  total: open.questions.length,
                  answered: open.questions.filter((q) => q.chosen != null && q.chosen !== "").length,
                }
              : null
          }
        />
        {history.length > 0 && (
          <section aria-labelledby="past-tests">
            <h2 id="past-tests" className="mb-3 text-xl font-semibold tracking-tight">
              Past tests
            </h2>
            <ul className="divide-y divide-line rounded-[16px] border border-line bg-surface" data-testid="test-list">
              {history.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/sat/tests/${t.id}`}
                    className="flex min-h-16 items-center gap-2 rounded-[16px] px-4 py-2 text-sm text-ink no-underline hover:bg-surface-2 sm:gap-4"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        {SECTION_LABEL[t.section as Section] ?? t.section}
                        {t.status === "DIAGNOSTIC" ? " · free check" : ""}
                      </span>
                      <span className="block text-[13px] text-ink-2 tabular-nums">
                        {formatInTimeZone(t.finishedAt ?? t.startedAt, tz, "MMM d, yyyy")}
                      </span>
                    </span>
                    <span className="text-right tabular-nums">
                      <span className="block font-semibold">
                        {t.range ? `${t.range.low}–${t.range.high}` : (t.scoreEstimate ?? "Results")}
                      </span>
                      {t.scoreEstimate != null && <span className="block text-[13px] text-ink-2">of 800</span>}
                    </span>
                    <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-ink-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
