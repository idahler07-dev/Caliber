import Link from "next/link";
import { Card } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { StartTest } from "@/components/sat/test-runner";
import { limitsFor } from "@/server/plans";
import { getTier } from "@/server/plans";
import { listTests } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";
import { formatInTimeZone } from "date-fns-tz";
import { formatRange } from "@/lib/sat/engine";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT practice tests" };

export default async function TestsPage() {
  const user = await requireCurrentUser("/sat/tests");
  const [tests, tier] = await Promise.all([listTests(user.id), getTier(user.id)]);
  const limit = limitsFor(tier).practiceTests;
  const open = tests.find((t) => t.status === "IN_PROGRESS");
  const reason = !open && tests.filter((t) => t.status !== "DIAGNOSTIC").length >= limit ? "The free plan includes one practice test, and you have used it. See plans for more." : null;
  const tz = user.timeZone || "UTC";
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Practice tests" lede="Short adaptive tests: your first module decides how hard the second one is." />
      {open ? (
        <Card><p className="text-sm">You have a test in progress.</p><Link className="font-medium underline" href={`/sat/tests/${open.id}`}>Continue</Link></Card>
      ) : (
        <StartTest disabledReason={reason} />
      )}
      <section aria-labelledby="past" className="space-y-3">
        <h2 id="past" className="text-body font-semibold tracking-[-.01em] text-ink">Your tests</h2>
        {tests.length === 0 ? <p className="text-sm text-muted-foreground">No tests yet.</p> : (
          <ul className="space-y-2" data-testid="test-list">
            {tests.map((t) => (
              <li key={t.id}><Card className="flex-row items-center justify-between py-3">
                <span className="text-sm">{t.section === "MATH" ? "Math" : "Reading and Writing"}{t.status === "DIAGNOSTIC" ? " · free check" : ""} · {formatInTimeZone(t.startedAt, tz, "MMM d")}</span>
                <Link className="text-sm font-medium tabular-nums underline" href={`/sat/tests/${t.id}`}>
                  {t.status === "IN_PROGRESS" ? "Continue" : t.range ? `Estimate ${formatRange(t.range)}` : "See results"}
                </Link>
              </Card></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
