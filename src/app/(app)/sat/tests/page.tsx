import Link from "next/link";
import { Tile } from "@/components/ui/bento";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { ArrowRight, ListChecks } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/layout";
import { StartTest } from "@/components/sat/test-runner";
import { limitsFor } from "@/server/plans";
import { getTier } from "@/server/plans";
import { listTests } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";
import { formatInTimeZone } from "date-fns-tz";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT practice tests" };

const SECTION = { RW: "Reading and Writing", MATH: "Math" } as const;

export default async function TestsPage() {
  const user = await requireCurrentUser("/sat/tests");
  const [tests, tier] = await Promise.all([listTests(user.id), getTier(user.id)]);
  const limit = limitsFor(tier).practiceTests;
  const open = tests.find((t) => t.status === "IN_PROGRESS");
  const reason = !open && tests.filter((t) => t.status !== "DIAGNOSTIC").length >= limit ? "The free plan includes one practice test, and you have used it." : null;
  const tz = user.timeZone || "UTC";
  return (
    <div className="space-y-6 pb-14">
      <PageHeader kicker="Prepare · SAT" title="Practice tests" lede="Adaptive, like the real test: your first module decides how hard the second one is." />

      {open ? (
        /* The one dark tile: a test you started, with the one main action */
        <section aria-label="Test in progress" className="flex min-w-0 flex-col gap-5 rounded-[20px] bg-ink p-6 text-white max-sm:p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-medium text-white/70">Test in progress</h2>
            <span className="text-[13px] text-white/60 tabular-nums">Started {formatInTimeZone(open.startedAt, tz, "MMM d")}</span>
          </div>
          <div className="text-[26px] leading-8 font-medium tracking-[-.025em] max-sm:text-[22px] max-sm:leading-7">
            {SECTION[open.section as keyof typeof SECTION] ?? "SAT"} practice test
          </div>
          <div>
            <Button asChild size="lg" className="bg-white text-ink shadow-none hover:bg-white/90 max-sm:w-full">
              <Link href={`/sat/tests/${open.id}`}>
                Continue the test
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      ) : (
        <StartTest disabledReason={reason} />
      )}

      <Tile title="Your tests" icon={ListChecks}>
        {tests.length === 0 ? (
          <EmptyState art="tests" artSize="sm" title="No tests yet" line="Your scores land here after each test, with every question to look back on." className="py-6" />
        ) : (
          <ul className="-mt-1 flex flex-col divide-y" data-testid="test-list">
            {tests.map((t) => {
              const done = t.status === "DONE" || t.status === "DIAGNOSTIC";
              return (
                <li key={t.id}>
                  <Link
                    href={`/sat/tests/${t.id}`}
                    className="group -mx-2 flex items-center gap-4 rounded-xl px-2 py-3 no-underline outline-2 outline-offset-2 outline-transparent transition-colors duration-100 hover:bg-subtle focus-visible:outline-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{SECTION[t.section as keyof typeof SECTION] ?? t.section}{t.status === "DIAGNOSTIC" ? " · free check" : ""}</span>
                      <span className="block text-[13px] text-muted-foreground tabular-nums">{formatInTimeZone(t.startedAt, tz, "MMM d, yyyy")}</span>
                    </span>
                    {done ? (
                      <span className="flex items-baseline gap-1 tabular-nums">
                        <span className="text-[17px] font-medium tracking-[-.01em] text-ink">{t.range ? `${t.range.low}\u2013${t.range.high}` : t.scoreEstimate}</span>
                        <span className="text-[13px] text-muted-foreground">of 800</span>
                      </span>
                    ) : (
                      <Badge variant="warn">In progress</Badge>
                    )}
                    <span className="sr-only">{done ? "Open results" : "Continue"}</span>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Tile>
    </div>
  );
}
